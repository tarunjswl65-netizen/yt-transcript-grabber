const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const FETCH_TIMEOUT_MS = 15000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const VALID_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
  'www.youtu.be',
]);

const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

class TranscriptError extends Error {
  constructor(message, statusCode = 400, code = 'TRANSCRIPT_ERROR') {
    super(message);
    this.name = 'TranscriptError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Parses YouTube URLs across watch?v=, youtu.be/, /shorts/, /live/, and /embed/ formats.
 * Returns { videoId, errorReason }
 */
function parseYouTubeUrl(input) {
  if (!input || typeof input !== 'string' || !input.trim()) {
    return { videoId: null, reason: 'empty' };
  }

  // Extract first URL-like token if user pasted mobile share text like "Check this out https://youtu.be/..."
  let candidate = input.trim();
  const embeddedUrlMatch = candidate.match(/https?:\/\/[^\s]+/i);
  if (embeddedUrlMatch) {
    candidate = embeddedUrlMatch[0];
  }

  // Support bare 11-character video ID if explicitly pasted
  if (VIDEO_ID_RE.test(candidate)) {
    return { videoId: candidate, reason: null };
  }

  let parsed;
  try {
    const withProtocol = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
    parsed = new URL(withProtocol);
  } catch {
    return { videoId: null, reason: 'invalid_url' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!VALID_YOUTUBE_HOSTS.has(host)) {
    return { videoId: null, reason: 'not_youtube' };
  }

  // 1. Short links: youtu.be/<videoId>
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const id = segments[0];
    if (id && VIDEO_ID_RE.test(id)) {
      return { videoId: id, reason: null };
    }
    return { videoId: null, reason: 'missing_video_id' };
  }

  // 2. Standard watch links: youtube.com/watch?v=<videoId>
  const vParam = parsed.searchParams.get('v');
  if (vParam) {
    if (VIDEO_ID_RE.test(vParam)) {
      return { videoId: vParam, reason: null };
    }
    return { videoId: null, reason: 'invalid_video_id' };
  }

  // 3. Path-based links: /shorts/<id>, /embed/<id>, /live/<id>, /v/<id>
  const parts = parsed.pathname.split('/').filter(Boolean);
  if (parts.length >= 2 && ['shorts', 'embed', 'live', 'v', 'e'].includes(parts[0].toLowerCase())) {
    const id = parts[1];
    if (id && VIDEO_ID_RE.test(id)) {
      return { videoId: id, reason: null };
    }
    return { videoId: null, reason: 'invalid_video_id' };
  }

  // Detect channel or playlist links so we can give a helpful message
  if (
    parts[0] === 'playlist' ||
    parts[0] === 'channel' ||
    parts[0] === 'c' ||
    parts[0] === 'user' ||
    (parts[0] && parts[0].startsWith('@')) ||
    parsed.searchParams.has('list')
  ) {
    return { videoId: null, reason: 'channel_or_playlist' };
  }

  return { videoId: null, reason: 'missing_video_id' };
}

function extractVideoId(input) {
  return parseYouTubeUrl(input).videoId;
}

function decodeHtmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/\s+/g, ' ')
    .trim();
}

function formatTimestamp(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function fetchWithTimeout(url, options = {}) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
}

async function fetchOEmbed(videoId) {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${videoId}`
    )}&format=json`;
    const res = await fetchWithTimeout(oembedUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function extractJsonObjectAfterMarker(html, markers) {
  for (const marker of markers) {
    const idx = html.indexOf(marker);
    if (idx === -1) continue;

    let start = idx + marker.length;
    while (start < html.length && /\s/.test(html[start])) start++;
    if (html[start] !== '{') continue;

    let depth = 0;
    let inStr = false;
    let escaped = false;
    for (let i = start; i < html.length; i++) {
      const ch = html[i];
      if (inStr) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inStr = false;
      } else {
        if (ch === '"') inStr = true;
        else if (ch === '{') depth++;
        else if (ch === '}') {
          depth--;
          if (depth === 0) {
            try {
              return JSON.parse(html.slice(start, i + 1));
            } catch {
              break;
            }
          }
        }
      }
    }
  }
  return null;
}

async function fetchPlayerData(videoId) {
  let androidPlayer = null;
  let webPlayer = null;

  const watchRes = await fetchWithTimeout(`https://www.youtube.com/watch?v=${videoId}&hl=en`, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      // Bypass regional EU cookie consent wall so watch HTML always contains player data
      Cookie: 'CONSENT=YES+cb; SOCS=CAISNQgDEitib3FfaWRlbnRpdHlmcm9udGVuZHVpc2VydmVyXzIwMjMwODI5LjA3X3AxGgJlbiACGgYIgJnPpwY',
    },
  });

  const html = await watchRes.text();
  webPlayer = extractJsonObjectAfterMarker(html, [
    'var ytInitialPlayerResponse =',
    'ytInitialPlayerResponse =',
  ]);

  const apiKeyMatch = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
  if (apiKeyMatch) {
    const apiKey = apiKeyMatch[1];
    try {
      const playerRes = await fetchWithTimeout(
        `https://www.youtube.com/youtubei/v1/player?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          body: JSON.stringify({
            context: {
              client: {
                clientName: 'ANDROID',
                clientVersion: '20.10.38',
                androidSdkVersion: 34,
                hl: 'en',
                gl: 'US',
              },
            },
            videoId,
          }),
        }
      );

      if (playerRes.ok) {
        androidPlayer = await playerRes.json();
        if (androidPlayer?.captions?.playerCaptionsTracklistRenderer?.captionTracks?.length) {
          return androidPlayer;
        }
      }
    } catch {
      // Fall back to webPlayer below
    }
  }

  if (webPlayer?.captions?.playerCaptionsTracklistRenderer?.captionTracks?.length) {
    return webPlayer;
  }

  return webPlayer || androidPlayer;
}

/**
 * Selects English captions first (manual -> auto-generated),
 * or falls back to the video's default language caption track.
 */
function pickBestCaptionTrack(captionRenderer) {
  const tracks = captionRenderer?.captionTracks;
  if (!Array.isArray(tracks) || tracks.length === 0) return null;

  const isEnglish = (code) => typeof code === 'string' && /^en(?:-[a-zA-Z0-9]+)*$/i.test(code);

  // 1. Prefer exact English ("en") manual, then regional English ("en-US", "en-GB") manual
  const exactEnManual = tracks.find((t) => t.languageCode?.toLowerCase() === 'en' && t.kind !== 'asr');
  if (exactEnManual) return exactEnManual;

  const regionalEnManual = tracks.find((t) => isEnglish(t.languageCode) && t.kind !== 'asr');
  if (regionalEnManual) return regionalEnManual;

  // 2. Auto-generated English track
  const autoEn = tracks.find((t) => isEnglish(t.languageCode));
  if (autoEn) return autoEn;

  // 3. Video's designated default language caption track from audioTracks metadata
  const audioTracks = captionRenderer?.audioTracks;
  if (Array.isArray(audioTracks) && audioTracks.length > 0) {
    const defaultAudioIdx =
      typeof captionRenderer.defaultAudioTrackIndex === 'number'
        ? captionRenderer.defaultAudioTrackIndex
        : 0;
    const defaultAudio = audioTracks[defaultAudioIdx] || audioTracks[0];
    const defaultCapIdx =
      typeof defaultAudio?.defaultCaptionTrackIndex === 'number'
        ? defaultAudio.defaultCaptionTrackIndex
        : Array.isArray(defaultAudio?.captionTrackIndices)
          ? defaultAudio.captionTrackIndices[0]
          : undefined;

    if (typeof defaultCapIdx === 'number' && tracks[defaultCapIdx]) {
      return tracks[defaultCapIdx];
    }
  }

  // 4. Fallback to first manual track, or first available track
  const manualAny = tracks.find((t) => t.kind !== 'asr');
  return manualAny || tracks[0];
}

function cleanLanguageLabel(rawLabel) {
  if (!rawLabel || typeof rawLabel !== 'string') return 'Default';
  return rawLabel.replace(/\s*\(auto-generated\)\s*/i, '').trim() || 'Default';
}

function parseCaptionPayload(raw) {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();

  // JSON3 format
  if (trimmed.startsWith('{')) {
    try {
      const data = JSON.parse(trimmed);
      if (Array.isArray(data.events)) {
        const segments = [];
        for (const ev of data.events) {
          if (!Array.isArray(ev.segs)) continue;
          const text = decodeHtmlEntities(ev.segs.map((s) => s.utf8 || '').join(''));
          if (!text) continue;
          const start = (ev.tStartMs || 0) / 1000;
          const duration = (ev.dDurationMs || 0) / 1000;
          segments.push({
            start: Number(start.toFixed(2)),
            duration: Number(duration.toFixed(2)),
            timestamp: formatTimestamp(start),
            text,
          });
        }
        if (segments.length > 0) return segments;
      }
    } catch {
      // Fall through to XML parsing
    }
  }

  // XML timedtext format (<p t="1230" d="3000"> or <text start="1.23" dur="3.0">)
  const segments = [];
  const pRegex = /<p\b([^>]*)>([\s\S]*?)<\/p>/g;
  let match;
  while ((match = pRegex.exec(trimmed)) !== null) {
    const attrs = match[1];
    const inner = match[2].replace(/<[^>]+>/g, '');
    const text = decodeHtmlEntities(inner);
    if (!text) continue;
    const tMatch = attrs.match(/\bt="(\d+)"/);
    const dMatch = attrs.match(/\bd="(\d+)"/);
    const start = tMatch ? parseInt(tMatch[1], 10) / 1000 : 0;
    const duration = dMatch ? parseInt(dMatch[1], 10) / 1000 : 0;
    segments.push({
      start: Number(start.toFixed(2)),
      duration: Number(duration.toFixed(2)),
      timestamp: formatTimestamp(start),
      text,
    });
  }
  if (segments.length > 0) return segments;

  const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/g;
  while ((match = textRegex.exec(trimmed)) !== null) {
    const attrs = match[1];
    const inner = match[2].replace(/<[^>]+>/g, '');
    const text = decodeHtmlEntities(inner);
    if (!text) continue;
    const startMatch = attrs.match(/\bstart="([\d.]+)"/);
    const durMatch = attrs.match(/\bdur="([\d.]+)"/);
    const start = startMatch ? parseFloat(startMatch[1]) : 0;
    const duration = durMatch ? parseFloat(durMatch[1]) : 0;
    segments.push({
      start: Number(start.toFixed(2)),
      duration: Number(duration.toFixed(2)),
      timestamp: formatTimestamp(start),
      text,
    });
  }

  return segments;
}

function classifyPlayabilityError(playability, hasOEmbed) {
  const status = playability?.status;
  const reasonText = [
    playability?.reason || '',
    ...(Array.isArray(playability?.messages) ? playability.messages : []),
    playability?.errorScreen?.playerErrorMessageRenderer?.reason?.simpleText || '',
    playability?.errorScreen?.playerErrorMessageRenderer?.subreason?.simpleText || '',
  ]
    .join(' ')
    .toLowerCase();

  if (status === 'LOGIN_REQUIRED') {
    if (reasonText.includes('private')) {
      return new TranscriptError(
        'This video is private. Transcripts can only be extracted from public YouTube videos.',
        403,
        'VIDEO_PRIVATE'
      );
    }
    if (reasonText.includes('age') || reasonText.includes('inappropriate')) {
      return new TranscriptError(
        'This video is age-restricted on YouTube, so its transcript cannot be accessed without signing in.',
        403,
        'VIDEO_AGE_RESTRICTED'
      );
    }
    if (!hasOEmbed) {
      return new TranscriptError(
        'This video is private or requires signing in to YouTube.',
        403,
        'VIDEO_LOGIN_REQUIRED'
      );
    }
  }

  if (status === 'LIVE_STREAM_OFFLINE') {
    return new TranscriptError(
      'This livestream or premiere is not active yet, so no transcript is available.',
      422,
      'LIVE_OFFLINE'
    );
  }

  if (status === 'UNPLAYABLE') {
    if (reasonText.includes('members-only') || reasonText.includes('join this channel')) {
      return new TranscriptError(
        'This video is restricted to channel members only, so its transcript is unavailable.',
        403,
        'MEMBERS_ONLY'
      );
    }
    if (!hasOEmbed) {
      return new TranscriptError(
        'This video cannot be played publicly or is restricted in this region.',
        404,
        'VIDEO_UNPLAYABLE'
      );
    }
  }

  if (status === 'ERROR' || (!status && !hasOEmbed)) {
    return new TranscriptError(
      'Video not found or unavailable. Please check that the YouTube link is correct and public.',
      404,
      'VIDEO_NOT_FOUND'
    );
  }

  return null;
}

async function getTranscriptData(rawUrl) {
  const { videoId, reason } = parseYouTubeUrl(rawUrl);

  if (!videoId) {
    if (reason === 'empty') {
      throw new TranscriptError('Please paste a YouTube video link first.', 400, 'EMPTY_URL');
    }
    if (reason === 'channel_or_playlist') {
      throw new TranscriptError(
        'That looks like a YouTube channel or playlist link. Please paste a link to a specific video or Short.',
        400,
        'CHANNEL_OR_PLAYLIST'
      );
    }
    throw new TranscriptError(
      'Invalid YouTube URL. Supported links include youtube.com/watch?v=..., youtu.be/..., and youtube.com/shorts/...',
      400,
      'INVALID_URL'
    );
  }

  let oembed;
  let playerData;
  try {
    [oembed, playerData] = await Promise.all([fetchOEmbed(videoId), fetchPlayerData(videoId)]);
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      throw new TranscriptError(
        'Connecting to YouTube timed out. Please try again in a moment.',
        504,
        'UPSTREAM_TIMEOUT'
      );
    }
    throw new TranscriptError(
      'Unable to reach YouTube right now. Please check your internet connection and try again.',
      502,
      'UPSTREAM_ERROR'
    );
  }

  const captionRenderer = playerData?.captions?.playerCaptionsTracklistRenderer;
  const chosenTrack = pickBestCaptionTrack(captionRenderer);

  if (!chosenTrack || !chosenTrack.baseUrl) {
    const playabilityErr = classifyPlayabilityError(playerData?.playabilityStatus, Boolean(oembed));
    if (playabilityErr) {
      throw playabilityErr;
    }

    throw new TranscriptError(
      'Captions are disabled or unavailable for this video. Try another video with subtitles or auto-captions enabled.',
      422,
      'CAPTIONS_DISABLED'
    );
  }

  let trackUrl = chosenTrack.baseUrl;
  if (!trackUrl.includes('fmt=')) {
    trackUrl += (trackUrl.includes('?') ? '&' : '?') + 'fmt=json3';
  }

  let segments = [];
  try {
    const captionRes = await fetchWithTimeout(trackUrl, {
      headers: {
        'User-Agent': 'com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (captionRes.ok) {
      const rawCaption = await captionRes.text();
      segments = parseCaptionPayload(rawCaption);
    }

    if (segments.length === 0) {
      const xmlRes = await fetchWithTimeout(chosenTrack.baseUrl, {
        headers: {
          'User-Agent': 'com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip',
        },
      });
      if (xmlRes.ok) {
        const rawXml = await xmlRes.text();
        segments = parseCaptionPayload(rawXml);
      }
    }
  } catch {
    throw new TranscriptError(
      'Found captions for this video, but downloading the transcript timed out. Please try again.',
      502,
      'CAPTION_FETCH_FAILED'
    );
  }

  if (segments.length === 0) {
    throw new TranscriptError(
      'A caption track was found for this video, but it contained no readable spoken text.',
      422,
      'EMPTY_TRANSCRIPT'
    );
  }

  const rawLanguageName =
    chosenTrack.name?.simpleText ||
    chosenTrack.name?.runs?.map((r) => r.text).join('') ||
    chosenTrack.languageCode ||
    'English';

  const videoDetails = playerData?.videoDetails || {};
  const durationSeconds = Number(videoDetails.lengthSeconds || 0);

  return {
    videoId,
    title: videoDetails.title || oembed?.title || 'YouTube Video',
    channel: videoDetails.author || oembed?.author_name || 'YouTube Creator',
    durationSeconds,
    durationFormatted: durationSeconds > 0 ? formatTimestamp(durationSeconds) : null,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    thumbnailMaxUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    language: cleanLanguageLabel(rawLanguageName),
    languageCode: chosenTrack.languageCode || 'en',
    isAutoGenerated: chosenTrack.kind === 'asr',
    segments,
  };
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && reqUrl.pathname === '/api/transcript') {
      const videoUrl = reqUrl.searchParams.get('url');
      try {
        const data = await getTranscriptData(videoUrl);
        return sendJson(res, 200, data);
      } catch (err) {
        const status = err.statusCode || 500;
        const message =
          err instanceof TranscriptError
            ? err.message
            : 'Something went wrong while extracting the transcript. Please try again.';
        return sendJson(res, status, {
          error: message,
          code: err.code || 'INTERNAL_ERROR',
        });
      }
    }

    if (req.method === 'GET' && reqUrl.pathname === '/api/health') {
      return sendJson(res, 200, { status: 'ok' });
    }

    if (req.method === 'GET' && reqUrl.pathname === '/api/config') {
      return sendJson(res, 200, {
        adsenseClientId: process.env.ADSENSE_CLIENT_ID || 'ca-pub-2345255653282380',
        adsenseSlotId: process.env.ADSENSE_SLOT_ID || '',
      });
    }

    if (req.method === 'GET' && reqUrl.pathname === '/ads.txt') {
      const rawPub = (process.env.ADSENSE_CLIENT_ID || 'ca-pub-2345255653282380').trim();
      const pubId = rawPub.replace(/^ca-/, '');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      if (pubId.startsWith('pub-')) {
        return res.end(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
      }
      return res.end('# Set ADSENSE_CLIENT_ID (e.g. ca-pub-XXXXXXXXXXXXXXXX) in Render Environment Variables to populate ads.txt automatically.\n');
    }

    // Serve static files from /public
    let safePath = path.normalize(decodeURIComponent(reqUrl.pathname)).replace(/^(\.\.[\/\\])+/, '');
    if (safePath === '/' || safePath === '\\') {
      safePath = '/index.html';
    }

    const filePath = path.join(PUBLIC_DIR, safePath);
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        if (err.code === 'ENOENT') {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end('Not found');
        }
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Internal server error');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(content);
    });
  } catch {
    if (!res.headersSent) {
      sendJson(res, 500, {
        error: 'An unexpected server error occurred. Please try again.',
        code: 'SERVER_ERROR',
      });
    }
  }
});

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`YT Transcript Grabber running at http://localhost:${PORT}`);
  });
}

module.exports = { server, getTranscriptData, parseYouTubeUrl, extractVideoId };
