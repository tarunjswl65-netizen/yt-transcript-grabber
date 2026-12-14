const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { getPageHtml, buildSitemapXml, buildRobotsTxt } = require('./pages');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const FETCH_TIMEOUT_MS = 15000;

// In-memory LRU cache to serve repeated videos instantly and save upstream calls
const TRANSCRIPT_CACHE = new Map();
const MAX_CACHE_ENTRIES = 300;
const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

let cachedVisitorData = { value: '', expiresAt: 0 };
let cloudDirectBlockedUntil = 0;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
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

function getCachedTranscript(videoId) {
  const entry = TRANSCRIPT_CACHE.get(videoId);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    TRANSCRIPT_CACHE.delete(videoId);
    return null;
  }
  return entry.data;
}

function setCachedTranscript(videoId, data) {
  if (TRANSCRIPT_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = TRANSCRIPT_CACHE.keys().next().value;
    if (oldestKey) TRANSCRIPT_CACHE.delete(oldestKey);
  }
  TRANSCRIPT_CACHE.set(videoId, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

function parseYouTubeUrl(input) {
  if (!input || typeof input !== 'string' || !input.trim()) {
    return { videoId: null, reason: 'empty' };
  }

  let candidate = input.trim();
  const embeddedUrlMatch = candidate.match(/https?:\/\/[^\s]+/i);
  if (embeddedUrlMatch) {
    candidate = embeddedUrlMatch[0];
  }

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

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const id = segments[0];
    if (id && VIDEO_ID_RE.test(id)) {
      return { videoId: id, reason: null };
    }
    return { videoId: null, reason: 'missing_video_id' };
  }

  const vParam = parsed.searchParams.get('v');
  if (vParam) {
    if (VIDEO_ID_RE.test(vParam)) {
      return { videoId: vParam, reason: null };
    }
    return { videoId: null, reason: 'invalid_video_id' };
  }

  const parts = parsed.pathname.split('/').filter(Boolean);
  if (parts.length >= 2 && ['shorts', 'embed', 'live', 'v', 'e'].includes(parts[0].toLowerCase())) {
    const id = parts[1];
    if (id && VIDEO_ID_RE.test(id)) {
      return { videoId: id, reason: null };
    }
    return { videoId: null, reason: 'invalid_video_id' };
  }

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
    signal: AbortSignal.timeout(options.timeoutMs || FETCH_TIMEOUT_MS),
  });
}

async function getVisitorData() {
  if (cachedVisitorData.value && Date.now() < cachedVisitorData.expiresAt) {
    return cachedVisitorData.value;
  }
  try {
    const res = await fetchWithTimeout('https://www.youtube.com/sw.js_data', {
      timeoutMs: 5000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    });
    if (res.ok) {
      const txt = await res.text();
      const match = txt.match(/Cgt[a-zA-Z0-9_%-]+/);
      if (match) {
        const decoded = decodeURIComponent(match[0]);
        cachedVisitorData = {
          value: decoded,
          expiresAt: Date.now() + 30 * 60 * 1000,
        };
        return decoded;
      }
    }
  } catch {
    // Non-fatal
  }
  return '';
}

async function fetchOEmbed(videoId) {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${videoId}`
    )}&format=json`;
    const res = await fetchWithTimeout(oembedUrl, {
      timeoutMs: 8000,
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

async function callInnertubePlayer(videoId, clientConfig, headersExtra, visitorData) {
  const clientPayload = { ...clientConfig };
  if (visitorData) {
    clientPayload.visitorData = visitorData;
  }
  const headers = {
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US,en;q=0.9',
    Origin: 'https://www.youtube.com',
    ...headersExtra,
  };
  if (visitorData) {
    headers['X-Goog-Visitor-Id'] = visitorData;
  }

  const res = await fetchWithTimeout('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
    timeoutMs: 4500,
    method: 'POST',
    headers,
    body: JSON.stringify({
      videoId,
      context: { client: clientPayload },
    }),
  });

  if (!res.ok) return null;
  return await res.json();
}

function isBotOrLoginBlock(player) {
  const status = player?.playabilityStatus?.status;
  if (status !== 'LOGIN_REQUIRED') return false;
  const msg = [
    player?.playabilityStatus?.reason || '',
    ...(Array.isArray(player?.playabilityStatus?.messages) ? player.playabilityStatus.messages : []),
  ]
    .join(' ')
    .toLowerCase();
  return !msg.includes('private') && !msg.includes('age');
}

async function fetchPlayerData(videoId) {
  const hasCloudFallback = Boolean((process.env.SUPADATA_API_KEY || '').trim());
  if (hasCloudFallback && Date.now() < cloudDirectBlockedUntil) {
    return null;
  }

  const visitorData = await getVisitorData();
  let lastPlayer = null;

  // Strategy 1: Direct IOS Innertube client (does not depend on /watch HTML scraping)
  try {
    const iosPlayer = await callInnertubePlayer(
      videoId,
      {
        clientName: 'IOS',
        clientVersion: '20.10.4',
        deviceMake: 'Apple',
        deviceModel: 'iPhone16,2',
        osName: 'iPhone',
        osVersion: '18.3.2.22D82',
        hl: 'en',
        gl: 'US',
      },
      {
        'User-Agent': 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)',
        'X-YouTube-Client-Name': '5',
        'X-YouTube-Client-Version': '20.10.4',
      },
      visitorData
    );
    if (iosPlayer) {
      lastPlayer = iosPlayer;
      if (iosPlayer?.captions?.playerCaptionsTracklistRenderer?.captionTracks?.length) {
        return iosPlayer;
      }
      // If cloud IP hit YouTube's datacenter bot gate and Supadata fallback is available,
      // short-circuit immediately instead of wasting 15s on ANDROID and /watch on the same blocked IP.
      if (hasCloudFallback && isBotOrLoginBlock(iosPlayer)) {
        cloudDirectBlockedUntil = Date.now() + 15 * 60 * 1000;
        return iosPlayer;
      }
    }
  } catch {
    if (hasCloudFallback) {
      return null;
    }
  }

  // If Supadata fallback is configured and IOS returned OK/no-tracks, skip slow HTML scraping
  if (hasCloudFallback && lastPlayer) {
    return lastPlayer;
  }

  // Strategy 2: Direct ANDROID Innertube client
  try {
    const androidPlayer = await callInnertubePlayer(
      videoId,
      {
        clientName: 'ANDROID',
        clientVersion: '20.10.38',
        androidSdkVersion: 34,
        osName: 'Android',
        osVersion: '14',
        hl: 'en',
        gl: 'US',
      },
      {
        'User-Agent': 'com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip',
        'X-YouTube-Client-Name': '3',
        'X-YouTube-Client-Version': '20.10.38',
      },
      visitorData
    );
    if (androidPlayer) {
      lastPlayer = androidPlayer;
      if (androidPlayer?.captions?.playerCaptionsTracklistRenderer?.captionTracks?.length) {
        return androidPlayer;
      }
    }
  } catch {
    // Continue to watch page fallback
  }

  // Strategy 3: Watch page HTML ytInitialPlayerResponse
  try {
    const watchRes = await fetchWithTimeout(`https://www.youtube.com/watch?v=${videoId}&hl=en`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie:
          'CONSENT=YES+cb; SOCS=CAISNQgDEitib3FfaWRlbnRpdHlmcm9udGVuZHVpc2VydmVyXzIwMjMwODI5LjA3X3AxGgJlbiACGgYIgJnPpwY',
      },
    });
    const html = await watchRes.text();
    const webPlayer = extractJsonObjectAfterMarker(html, [
      'var ytInitialPlayerResponse =',
      'ytInitialPlayerResponse =',
    ]);
    if (webPlayer?.captions?.playerCaptionsTracklistRenderer?.captionTracks?.length) {
      return webPlayer;
    }
    if (webPlayer) {
      lastPlayer = webPlayer;
    }
  } catch {
    // Return lastPlayer below
  }

  return lastPlayer;
}

/**
 * Cloud Datacenter Fallback via Supadata Transcript API (when SUPADATA_API_KEY is configured).
 * Automatically prioritizes English, or falls back to the video's native default language.
 */
async function fetchViaSupadataFallback(videoId, oembed) {
  const apiKey = (process.env.SUPADATA_API_KEY || '').trim();
  if (!apiKey) return null;

  const targetUrl = `https://www.youtube.com/watch?v=${videoId}`;

  async function requestSupadata(langParam) {
    const qs = new URLSearchParams({ url: targetUrl, mode: 'native' });
    if (langParam) qs.set('lang', langParam);
    const res = await fetchWithTimeout(`https://api.supadata.ai/v1/transcript?${qs.toString()}`, {
      headers: {
        'x-api-key': apiKey,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    let body = await res.json();

    // Handle HTTP 202 async job polling if returned for larger/uncached videos
    if (body && body.jobId && !Array.isArray(body.content)) {
      for (let attempt = 0; attempt < 8; attempt++) {
        await new Promise((r) => setTimeout(r, 1500));
        const pollRes = await fetchWithTimeout(
          `https://api.supadata.ai/v1/transcript/${encodeURIComponent(body.jobId)}`,
          {
            timeoutMs: 6000,
            headers: { 'x-api-key': apiKey, Accept: 'application/json' },
          }
        );
        if (!pollRes.ok) break;
        const pollJson = await pollRes.json();
        if (Array.isArray(pollJson?.content)) {
          body = pollJson;
          break;
        }
        if (pollJson?.status === 'failed') break;
      }
    }

    return body;
  }

  try {
    // 1. Try English first
    let data = await requestSupadata('en');

    // If Supadata returned a non-English fallback or empty when lang=en wasn't available, check content
    if (!data || !Array.isArray(data.content) || data.content.length === 0) {
      data = await requestSupadata(null);
    }

    if (!data || !Array.isArray(data.content) || data.content.length === 0) {
      return null;
    }

    const segments = [];
    let maxEndSec = 0;
    for (const item of data.content) {
      const text = decodeHtmlEntities(item.text || '');
      if (!text) continue;
      const start = Number(((item.offset || 0) / 1000).toFixed(2));
      const duration = Number(((item.duration || 0) / 1000).toFixed(2));
      if (start + duration > maxEndSec) maxEndSec = start + duration;
      segments.push({
        start,
        duration,
        timestamp: formatTimestamp(start),
        text,
      });
    }

    if (segments.length === 0) return null;

    const langCode = data.lang || 'en';
    const langDisplayNames =
      typeof Intl !== 'undefined' && Intl.DisplayNames
        ? new Intl.DisplayNames(['en'], { type: 'language' })
        : null;
    let languageLabel = langCode;
    try {
      if (langDisplayNames) {
        languageLabel = langDisplayNames.of(langCode) || langCode;
      }
    } catch {
      languageLabel = langCode;
    }

    return {
      videoId,
      title: oembed?.title || 'YouTube Video',
      channel: oembed?.author_name || 'YouTube Creator',
      durationSeconds: Math.round(maxEndSec),
      durationFormatted: maxEndSec > 0 ? formatTimestamp(maxEndSec) : null,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      thumbnailMaxUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      language: languageLabel,
      languageCode: langCode,
      isAutoGenerated: false,
      segments,
    };
  } catch {
    return null;
  }
}

function pickBestCaptionTrack(captionRenderer) {
  const tracks = captionRenderer?.captionTracks;
  if (!Array.isArray(tracks) || tracks.length === 0) return null;

  const isEnglish = (code) => typeof code === 'string' && /^en(?:-[a-zA-Z0-9]+)*$/i.test(code);

  const exactEnManual = tracks.find((t) => t.languageCode?.toLowerCase() === 'en' && t.kind !== 'asr');
  if (exactEnManual) return exactEnManual;

  const regionalEnManual = tracks.find((t) => isEnglish(t.languageCode) && t.kind !== 'asr');
  if (regionalEnManual) return regionalEnManual;

  const autoEn = tracks.find((t) => isEnglish(t.languageCode));
  if (autoEn) return autoEn;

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
      // Fall through to XML
    }
  }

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
    if (reasonText.includes('bot') || hasOEmbed) {
      return new TranscriptError(
        'YouTube temporarily rate-limited this cloud server IP. Please retry in a moment or configure SUPADATA_API_KEY.',
        503,
        'BOT_CHALLENGE'
      );
    }
    return new TranscriptError(
      'This video is private or requires signing in to YouTube.',
      403,
      'VIDEO_LOGIN_REQUIRED'
    );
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

  const cached = getCachedTranscript(videoId);
  if (cached) {
    return cached;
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
    // Attempt cloud fallback if configured (handles AWS/Render datacenter IP blocks cleanly)
    const fallbackResult = await fetchViaSupadataFallback(videoId, oembed);
    if (fallbackResult) {
      setCachedTranscript(videoId, fallbackResult);
      return fallbackResult;
    }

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

  const trackUserAgent = trackUrl.includes('c=IOS')
    ? 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)'
    : 'com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip';

  let segments = [];
  try {
    const captionRes = await fetchWithTimeout(trackUrl, {
      headers: {
        'User-Agent': trackUserAgent,
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (captionRes.ok) {
      const rawCaption = await captionRes.text();
      segments = parseCaptionPayload(rawCaption);
    }

    if (segments.length === 0) {
      const xmlRes = await fetchWithTimeout(chosenTrack.baseUrl, {
        headers: { 'User-Agent': trackUserAgent },
      });
      if (xmlRes.ok) {
        const rawXml = await xmlRes.text();
        segments = parseCaptionPayload(rawXml);
      }
    }
  } catch {
    // Try cloud fallback before failing
    const fallbackResult = await fetchViaSupadataFallback(videoId, oembed);
    if (fallbackResult) {
      setCachedTranscript(videoId, fallbackResult);
      return fallbackResult;
    }

    throw new TranscriptError(
      'Found captions for this video, but downloading the transcript timed out. Please try again.',
      502,
      'CAPTION_FETCH_FAILED'
    );
  }

  if (segments.length === 0) {
    const fallbackResult = await fetchViaSupadataFallback(videoId, oembed);
    if (fallbackResult) {
      setCachedTranscript(videoId, fallbackResult);
      return fallbackResult;
    }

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

  const result = {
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

  setCachedTranscript(videoId, result);
  return result;
}

function sendJson(res, statusCode, payload, isHead = false) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(isHead ? undefined : JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const isHead = req.method === 'HEAD';
    const isGetOrHead = req.method === 'GET' || isHead;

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

    if (isGetOrHead && reqUrl.pathname === '/api/health') {
      return sendJson(res, 200, { status: 'ok' }, isHead);
    }

    if (isGetOrHead && reqUrl.pathname === '/api/config') {
      return sendJson(
        res,
        200,
        {
          adsenseClientId: process.env.ADSENSE_CLIENT_ID || 'ca-pub-2345255653282380',
          adsenseSlotId: process.env.ADSENSE_SLOT_ID || '',
        },
        isHead
      );
    }

    if (isGetOrHead && reqUrl.pathname === '/ads.txt') {
      const rawPub = (process.env.ADSENSE_CLIENT_ID || 'ca-pub-2345255653282380').trim();
      const pubId = rawPub.replace(/^ca-/, '');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      if (isHead) return res.end();
      if (pubId.startsWith('pub-')) {
        return res.end(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
      }
      return res.end(
        '# Set ADSENSE_CLIENT_ID (e.g. ca-pub-XXXXXXXXXXXXXXXX) in Render Environment Variables to populate ads.txt automatically.\n'
      );
    }

    const protoHeader = (req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const hostHeader = req.headers.host || 'yt-transcript-grabber.onrender.com';
    const proto = protoHeader || (hostHeader.startsWith('localhost') || hostHeader.startsWith('127.0.0.1') ? 'http' : 'https');
    const origin = `${proto}://${hostHeader}`;

    if (isGetOrHead && reqUrl.pathname === '/robots.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(isHead ? undefined : buildRobotsTxt(origin));
    }

    if (isGetOrHead && reqUrl.pathname === '/sitemap.xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      return res.end(isHead ? undefined : buildSitemapXml(origin));
    }

    if (isGetOrHead) {
      const ssrHtml = getPageHtml(reqUrl.pathname, origin);
      if (ssrHtml) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(isHead ? undefined : ssrHtml);
      }
    }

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
          return res.end(isHead ? undefined : 'Not found');
        }
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end(isHead ? undefined : 'Internal server error');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(isHead ? undefined : content);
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
