const ADSENSE_CLIENT_ID = process.env.ADSENSE_CLIENT_ID || 'ca-pub-2345255653282380';
const GSC_VERIFICATION = 'JtpQHVsiDETebJrr2IZqQwz-rqzec6u3P4R42h51D-8';

const GUIDES = [
  {
    slug: 'youtube-lectures-to-study-notes',
    category: 'Study & Productivity',
    readTime: '6 min read',
    published: '2026-12-05',
    title: 'How to Turn Long YouTube Lectures into Exam-Ready Study Notes',
    summary:
      'A practical workflow for converting 1-to-3 hour university lectures, coding bootcamps, and exam tutorials into structured study notes in a fraction of the time.',
    bodyHtml: `
      <p>Online video lectures have transformed how students prepare for university exams, competitive tests, and professional certifications. Yet watching a two-hour lecture while pausing every twenty seconds to type definitions is exhausting—and often leads to passive copying rather than genuine understanding.</p>
      <p>Starting from a clean plain-text transcript changes the entire study workflow. Instead of fighting the video scrubber, you can read at three times spoken speed, highlight core arguments, and return to the video only when a diagram or live demonstration requires visual context.</p>

      <h2>Step 1: Extract the Timestamped Transcript First</h2>
      <p>Before pressing play on a sixty-minute lecture, paste the video URL into <a href="/">YT Transcript Grabber</a> with <strong>Timestamps</strong> turned on. Having markers like <code>[14:20]</code> beside every spoken sentence creates an instant index back to the exact slide or blackboard derivation.</p>
      <p>Keep two views open side by side: the video player set to 1.25x or 1.5x playback for visual demonstrations, and the downloaded <code>.txt</code> transcript open in your notes editor (Notion, Obsidian, Google Docs, or OneNote).</p>

      <h2>Step 2: Skim for Structural Signposts</h2>
      <p>Experienced lecturers signal transitions verbally long before changing slides. Scan the transcript for signpost phrases such as:</p>
      <ul>
        <li><em>"There are three fundamental reasons why..."</em> — marks an enumerated framework that frequently appears on exams.</li>
        <li><em>"A common misconception here is..."</em> — highlights classic trick-question territory.</li>
        <li><em>"To summarize what we just proved..."</em> — gives you a concise synthesis in the instructor's own words.</li>
        <li><em>"In practice, this breaks down when..."</em> — points to boundary conditions and real-world edge cases.</li>
      </ul>
      <p>Delete conversational warm-ups, housekeeping announcements, and repeated tangents right away. Within five minutes, a 9,000-word spoken transcript usually condenses into 2,000 words of high-density material.</p>

      <h2>Step 3: Apply the Cornell Method Using Timestamp Anchors</h2>
      <p>Raw transcripts are still linear speech, not study notes. To convert spoken paragraphs into durable memory, restructure each major section into three parts:</p>
      <ol>
        <li><strong>Cue Question (Left Column):</strong> Turn the heading into an active question—for example, <em>"Why does TCP use slow start after packet loss? [22:15]"</em>.</li>
        <li><strong>Condensed Explanation (Right Column):</strong> Rewrite the answer in three to five bullet points using your own words rather than copying verbatim speech.</li>
        <li><strong>Bottom Summary:</strong> At the end of the lecture, write a three-sentence synthesis without looking at the transcript, then check the text to verify accuracy.</li>
      </ol>

      <h2>Step 4: Build Active-Recall Flashcards</h2>
      <p>Passive re-reading creates an illusion of familiarity. Once your condensed outline is ready, pull out key definitions, formulas, historical dates, and cause-and-effect pairs into spaced-repetition flashcards (such as Anki). Attach the <code>[MM:SS]</code> timestamp to the back of difficult cards so that if a concept feels fuzzy two weeks later, you can jump directly to that thirty-second explanation on YouTube instead of re-watching the whole hour.</p>

      <h2>When to Toggle Timestamps Off</h2>
      <p>If you are preparing a clean reading packet for offline revision or printing a summary sheet before exam week, flip the <strong>Timestamps</strong> toggle off before copying. YT Transcript Grabber automatically groups spoken fragments into clean prose paragraphs that read like a textbook handout rather than fragmented subtitle lines.</p>
    `,
  },
  {
    slug: 'repurpose-youtube-videos-into-blog-posts',
    category: 'Content Strategy',
    readTime: '7 min read',
    published: '2026-12-06',
    title: 'How Creators Repurpose YouTube Transcripts into SEO Blog Posts & Newsletters',
    summary:
      'Learn how to transform spoken video scripts and tutorials into polished, search-friendly articles without publishing thin or repetitive spoken text.',
    bodyHtml: `
      <p>Every well-researched YouTube video represents hours of outlining, scripting, recording, and editing. Yet once a video leaves a viewer's home feed, valuable insights often stay locked inside audio that search engines and busy readers cannot easily skim. Repurposing videos into written articles and email newsletters extends the lifespan of your best ideas—provided you edit spoken language into genuine written prose.</p>

      <h2>Why Raw Transcripts Should Never Be Published Verbatim</h2>
      <p>Spoken language and written articles follow completely different rhythms. On camera, creators rely on vocal tone, hand gestures, screen recordings, and conversational fillers (<em>"right?", "so basically", "as you can see right here"</em>). Pasting an unedited transcript onto a blog fails readers and search engines alike because:</p>
      <ul>
        <li>Visual references like <em>"click this button over here"</em> make no sense without screenshots or explicit UI labels.</li>
        <li>Spoken tangents bury the main answer three paragraphs deep, increasing bounce rates.</li>
        <li>Unstructured walls of text lack clear <code>H2</code> and <code>H3</code> subheadings that readers scan to find specific solutions.</li>
      </ul>

      <h2>A 5-Step Editorial Workflow from Video to Article</h2>
      <h3>1. Export Clean Prose Paragraphs</h3>
      <p>Use <a href="/">YT Transcript Grabber</a> to fetch your video's caption track, switch <strong>Timestamps</strong> off to merge short caption lines into readable paragraphs, and download the <code>.txt</code> draft into your writing tool.</p>

      <h3>2. Write a Search-Focused Introduction</h3>
      <p>Replace your YouTube hook (which often teases a story or visual reveal) with a crisp 60-to-90 word written opening that confirms what problem the article solves, who it is for, and what outcome the reader will walk away with.</p>

      <h3>3. Map Spoken Transitions into Clear Subheadings</h3>
      <p>Break the transcript every 200 to 300 words with descriptive headings. Instead of vague labels like <em>"Part Two"</em>, write specific, helpful headings such as <em>"Configuring Rate Limits in Node.js"</em> or <em>"3 Mistakes That Ruin Espresso Extraction"</em>.</p>

      <h3>4. Translate Visual Moments into Text &amp; Diagrams</h3>
      <p>Anywhere you said <em>"look at this chart"</em> or demonstrated steps on screen, replace vague pronouns with concrete nouns, code snippets, data tables, or annotated screenshots captured from your video timeline.</p>

      <h3>5. Tighten Sentences by 30 Percent</h3>
      <p>Read each paragraph aloud and cut redundant qualifiers. Spoken sentences frequently chain clauses together with <em>"and then... so basically..."</em>; splitting long chains into crisp 15-to-20 word sentences immediately elevates readability.</p>

      <h2>Turning the Same Transcript into a Weekly Newsletter</h2>
      <p>Newsletters thrive on focus rather than exhaustive detail. Pull one memorable story or counter-intuitive lesson from your transcript, summarize the three core takeaways as bullet points, and link readers to your full YouTube video if they want the live walkthrough. One 12-minute video can effortlessly fuel an SEO tutorial article, a focused newsletter issue, and three short text posts—all anchored in your original expertise.</p>
    `,
  },
  {
    slug: 'youtube-captions-seo-accessibility-guide',
    category: 'YouTube Growth',
    readTime: '6 min read',
    published: '2026-12-07',
    title: 'Why Accurate YouTube Captions Boost Watch Time, Accessibility & Global Reach',
    summary:
      'Discover how reviewing and polishing your video transcripts improves viewer retention, helps non-native speakers, and prevents costly auto-caption errors.',
    bodyHtml: `
      <p>Many creators treat subtitles as an afterthought—assuming YouTube's automatic speech recognition (ASR) handles everything behind the scenes. While automatic captions have improved dramatically, technical jargon, brand names, regional accents, and background music still trip up speech-to-text models on a regular basis.</p>

      <h2>Who Actually Reads Captions on YouTube?</h2>
      <p>Captions serve a far wider audience than most channels realize:</p>
      <ul>
        <li><strong>Deaf and hard-of-hearing viewers:</strong> Over 430 million people worldwide experience disabling hearing loss; accurate captions make your educational and entertainment videos genuinely inclusive.</li>
        <li><strong>Mobile &amp; quiet-environment viewers:</strong> Commuters on public transit, students in libraries, and late-night viewers routinely watch videos on mute or low volume with subtitles turned on.</li>
        <li><strong>Global non-native speakers:</strong> Viewers whose second language is English or Hindi understand fast-paced explanations far more comfortably when they can read along with the audio.</li>
        <li><strong>Technical learners:</strong> Programmers, medical students, and engineers rely on exact spelling of APIs, chemical terms, and proper nouns.</li>
      </ul>

      <h2>How Reviewing Your Transcript Reveals Script Weaknesses</h2>
      <p>Pulling your own published video into <a href="/">YT Transcript Grabber</a> is one of the fastest self-coaching exercises a creator can do. When you read your spoken words stripped of background music and B-roll edits, patterns jump off the page:</p>
      <ol>
        <li><strong>Pacing bottlenecks:</strong> Notice how many timestamps pass before you actually deliver the first actionable tip. If your promise begins at <code>[01:45]</code>, retention likely dropped in the first minute.</li>
        <li><strong>Crutch words:</strong> Search the downloaded <code>.txt</code> file (<code>Ctrl+F</code>) for words like <em>"actually"</em>, <em>"literally"</em>, or <em>"you know"</em> to build awareness before recording your next script.</li>
        <li><strong>ASR mistranscriptions:</strong> Spot places where YouTube misheard your product name, technical command, or guest's name—and upload a corrected caption track in YouTube Studio.</li>
      </ol>

      <h2>Practical Tips for Cleaner Auto-Captions When Recording</h2>
      <p>Even if you rely on automatic captions initially, small recording habits dramatically improve recognition accuracy:</p>
      <ul>
        <li>Keep background music at least <strong>18 to 24 dB quieter</strong> than your spoken voice so speech transients remain crisp.</li>
        <li>Pause briefly (half a second) between major sentences so punctuation and line breaks land naturally.</li>
        <li>Spell out unusual acronyms or show them on screen the first time you introduce them.</li>
      </ul>
      <p>Clear audio paired with verified subtitles signals quality to viewers—keeping people watching longer and making your library accessible to everyone.</p>
    `,
  },
  {
    slug: 'research-interviews-podcasts-with-transcripts',
    category: 'Research & Journalism',
    readTime: '6 min read',
    published: '2026-12-08',
    title: 'Using Video Transcripts for Academic Research, Journalism & Fact-Checking',
    summary:
      'How journalists, analysts, and thesis writers verify primary-source quotes, build timestamped citation logs, and analyze long-form interviews.',
    bodyHtml: `
      <p>Public panels, parliamentary hearings, earnings calls, technical keynotes, and long-form podcast interviews increasingly publish on YouTube before anywhere else. For journalists, market researchers, and graduate students, a three-hour video archive is a rich primary source—but manually scrubbing through hours of audio to verify a single quote is painfully slow.</p>

      <h2>Fast Keyword Discovery Across Long Interviews</h2>
      <p>Extracting a timestamped transcript turns an unsearchable video stream into an instantly searchable document. Once you load a keynote or interview in <a href="/">YT Transcript Grabber</a>:</p>
      <ol>
        <li>Keep <strong>Timestamps</strong> enabled so every spoken line retains its <code>[MM:SS]</code> or <code>[HH:MM:SS]</code> marker.</li>
        <li>Use your browser's find shortcut (<code>Ctrl+F</code> or <code>Cmd+F</code>) or download the <code>.txt</code> file to search across multiple interviews simultaneously in VS Code or Notepad++.</li>
        <li>Click any red timestamp badge right inside the transcript box to open YouTube at that exact second and listen to the speaker's actual tone and context.</li>
      </ol>

      <h2>Always Verify Audio Before Publishing Direct Quotes</h2>
      <p>Responsible journalism and academic citation require one golden rule: <strong>use auto-generated transcripts as an index, never as the final unverified quote</strong>. Automated speech recognition can occasionally drop a word like <em>"not"</em>, misplace a comma, or merge two speakers during cross-talk.</p>
      <p>Once your keyword search locates the relevant passage at <code>[42:18]</code>, click the timestamp link, listen to the 30 seconds before and after the statement, and verify:</p>
      <ul>
        <li>Who is speaking (host, guest, or moderator reading someone else's question).</li>
        <li>Whether the remark was literal, hypothetical, or sarcastic.</li>
        <li>Exact wording of numbers, currencies, dates, and technical units.</li>
      </ul>

      <h2>Organizing Multi-Video Qualitative Research</h2>
      <p>If you are writing a literature review, documentary script, or industry report drawing from ten or twenty interviews, save each downloaded <code>.txt</code> file in a dedicated project folder using a consistent naming pattern such as <code>YYYY-MM-DD-speaker-topic-transcript.txt</code>. Because every downloaded file automatically includes the video title, channel name, and canonical YouTube URL at the top, your citation metadata stays attached to the raw text wherever you quote it later.</p>
    `,
  },
  {
    slug: 'learn-languages-faster-with-youtube-subtitles',
    category: 'Language Learning',
    readTime: '6 min read',
    published: '2026-12-09',
    title: 'A Practical Method for Learning New Languages Using YouTube Transcripts',
    summary:
      'Turn native vlogs, news broadcasts, and stories on YouTube into personalized reading, listening, and pronunciation drills.',
    bodyHtml: `
      <p>Language textbooks teach polite, predictable dialogues—yet the moment learners open a real Spanish news broadcast, Japanese street interview, or French cooking vlog, native speed and everyday idioms can feel overwhelming. YouTube offers an endless library of authentic speech on topics you genuinely enjoy, and combining video playback with a downloadable transcript bridges the gap between classroom reading and real-world listening.</p>

      <h2>How Default-Language Fallback Helps Language Learners</h2>
      <p>While <a href="/">YT Transcript Grabber</a> checks for English captions by default, it automatically falls back to a video's native default caption track whenever no English subtitle exists—whether that is Spanish, Hindi, German, French, Portuguese, Korean, or Japanese. That makes native-only channels aimed at local audiences wonderful immersion material.</p>

      <h2>The 4-Pass Listening &amp; Reading Routine</h2>
      <p>Instead of passively watching an hour of foreign-language video without comprehension, pick a short <strong>3-to-5 minute clip</strong> on a familiar subject and run four focused passes:</p>
      <ol>
        <li><strong>Pass 1 — Blind Listening:</strong> Watch the clip once without looking at the transcript. Focus purely on visual cues, tone, and the 40–60% of words you already recognize.</li>
        <li><strong>Pass 2 — Transcript Study:</strong> Extract the transcript, toggle <strong>Timestamps</strong> off for clean reading paragraphs, and highlight unknown words or recurring sentence patterns. Look up only the 5 to 8 high-frequency words that blocked comprehension of the main idea.</li>
        <li><strong>Pass 3 — Synchronized Read-Along:</strong> Toggle <strong>Timestamps</strong> back on and play the video while tracking each line with your eyes, noticing how native speakers link syllables or drop endings in casual speech.</li>
        <li><strong>Pass 4 — Shadowing Practice:</strong> Pick three or four favourite lines, click their <code>[MM:SS]</code> timestamps to replay each phrase, and repeat aloud immediately after the speaker, matching rhythm and intonation.</li>
      </ol>

      <h2>Choosing the Best Channels for Transcript Immersion</h2>
      <p>Begin with single-speaker formats that feature clear studio microphones—such as science explainers, history channels, book reviews, and daily news summaries—before advancing to multi-person comedy podcasts or noisy street vlogs. Saving your studied <code>.txt</code> transcripts in a folder lets you revisit the exact same clip a month later and experience measurable progress in effortless comprehension.</p>
    `,
  },
  {
    slug: 'youtube-timestamp-chapters-guide',
    category: 'Creator Workflow',
    readTime: '5 min read',
    published: '2026-12-10',
    title: 'How to Create High-Retention YouTube Chapters Using Your Video Transcript',
    summary:
      'Use your published video transcript to generate clean YouTube description chapters that unlock Google Search Key Moments and viewer navigation.',
    bodyHtml: `
      <p>Well-crafted YouTube chapters divide your video progress bar into named segments, letting viewers jump straight to the exact solution they need—and allowing Google Search to surface individual sections of your video as expandable <strong>Key Moments</strong> right in search results. Yet scrubbing back through a 25-minute timeline after upload just to write chapter markers often feels tedious.</p>

      <h2>Generating Chapters in 3 Minutes from Your Transcript</h2>
      <p>Once your video finishes processing captions on YouTube, paste the link into <a href="/">YT Transcript Grabber</a> with <strong>Timestamps</strong> switched on:</p>
      <ol>
        <li>Start your list with <code>00:00</code> (YouTube requires the very first chapter in your description to begin at <code>00:00</code>).</li>
        <li>Scroll down the timestamped transcript and look for topic transitions—places where you introduce a new step, answer a new question, or switch case studies.</li>
        <li>Note the exact <code>[MM:SS]</code> badge next to the first sentence of each new topic, ensuring every chapter lasts at least <strong>10 seconds</strong> and your video has at least <strong>three chapters</strong> in ascending order.</li>
      </ol>

      <h2>Writing Chapter Titles That Help Both Viewers and Search</h2>
      <p>Avoid generic labels like <em>"Step 1"</em>, <em>"Next Tip"</em>, or <em>"Conclusion"</em>. Instead, write concise 3-to-6 word action phrases that make sense even to someone seeing your video in Google Search results:</p>
      <ul>
        <li><code>00:00 Why Laptop Batteries Degrade</code></li>
        <li><code>01:42 Checking Cycle Count on Windows</code></li>
        <li><code>03:55 Setting an 80% Charge Limit</code></li>
        <li><code>06:10 Storage Tips for Long Trips</code></li>
      </ul>

      <h2>Double-Check Formatting Rules</h2>
      <p>Paste your finished timestamp list into your YouTube video description with one chapter per line, removing square brackets so each line begins cleanly with <code>00:00 Title</code>. Within seconds of saving your description, YouTube's scrubber bar automatically splits into interactive segments—giving returning viewers an effortless table of contents.</p>
    `,
  },
  {
    slug: 'fix-missing-youtube-captions-troubleshooting',
    category: 'Troubleshooting',
    readTime: '5 min read',
    published: '2026-12-11',
    title: 'Why Some YouTube Videos Have No Transcript (And How Creators Can Fix It)',
    summary:
      'Understand the technical reasons why certain YouTube videos lack public caption tracks—from upload delays and disabled subtitles to audio issues.',
    bodyHtml: `
      <p>Occasionally you may paste a valid YouTube link into a transcript tool and receive a message saying captions are disabled or unavailable. Because transcript extractors read publicly exposed subtitle tracks rather than re-transcribing gigabytes of raw video audio from scratch, a video must have at least one manual or automatic caption track enabled on YouTube.</p>

      <h2>6 Common Reasons Captions Are Missing</h2>
      <h3>1. Brand-New Uploads Still Processing</h3>
      <p>Right after a creator publishes a video, YouTube's automatic speech recognition pipeline typically needs anywhere from a few minutes (for short clips) up to several hours (for multi-hour 4K uploads) to generate auto-captions. Checking back shortly after upload usually resolves the issue.</p>

      <h3>2. Captions Explicitly Disabled by the Channel</h3>
      <p>Channel owners can disable automatic subtitles in YouTube Studio or unpublish caption tracks on specific videos. When the <strong>CC</strong> button in the YouTube video player is greyed out and unavailable, no public transcript track exists.</p>

      <h3>3. Music-Only Streams, Lo-Fi Radio &amp; Silent Footage</h3>
      <p>24/7 instrumental music streams, ambient rain videos, and silent gameplay recordings contain no spoken dialogue, so YouTube generates no speech transcript.</p>

      <h3>4. Active Live Streams &amp; Upcoming Premieres</h3>
      <p>While a live broadcast is still on air—or before a scheduled Premiere begins—YouTube does not expose a downloadable archived caption file. Once a livestream ends and finishes archiving as a regular VOD, auto-captions normally appear within a few hours.</p>

      <h3>5. Private, Unlisted-Restricted, Age-Gated, or Members-Only Videos</h3>
      <p>Web utilities can only read public metadata and caption tracks. Private videos, channel-member exclusives, and sign-in-gated age-restricted videos block anonymous caption access by design.</p>

      <h3>6. Heavy Background Noise or Overlapping Languages</h3>
      <p>Severe wind noise, loud background music drowning out speech, or rapid switching between unsupported dialects can occasionally cause YouTube's speech recognizer to skip automatic track generation.</p>

      <h2>How Creators Can Fix Missing Subtitles</h2>
      <p>If you own the YouTube channel, open <strong>YouTube Studio &rarr; Subtitles</strong>, select your video, verify that the <strong>Video language</strong> is set accurately under video details, or upload an <code>.srt</code> / <code>.vtt</code> file directly so viewers and transcript readers get instant access.</p>
    `,
  },
  {
    slug: 'podcast-show-notes-from-video-transcripts',
    category: 'Podcasting',
    readTime: '6 min read',
    published: '2026-12-12',
    title: 'Writing Clean Podcast Show Notes & Episode Summaries from Video Transcripts',
    summary:
      'Turn hour-long video podcast episodes on YouTube into structured show notes, memorable guest quotes, and resource lists in minutes.',
    bodyHtml: `
      <p>Publishing a great sixty-minute video podcast on YouTube is only half the job. Potential listeners deciding whether to invest an hour of their commute almost always check the episode description or website show notes first. Vague one-liners like <em>"In episode 42 we chat with Priya about startups!"</em> rarely convince new visitors to click play—whereas rich, well-organized show notes turn casual searchers into loyal subscribers.</p>

      <h2>What Great Podcast Show Notes Include</h2>
      <p>Using your episode's transcript from <a href="/">YT Transcript Grabber</a>, you can assemble a complete show-notes page in fifteen minutes using four building blocks:</p>
      <ol>
        <li><strong>The 3-Sentence Hook Summary:</strong> State who the guest is, what specific problem or story anchors the conversation, and the most surprising insight discussed.</li>
        <li><strong>Timestamped Topic Chapters:</strong> Pull 6 to 10 major discussion shifts from the <code>[MM:SS]</code> markers so listeners can jump straight to segments that match their current challenge.</li>
        <li><strong>3 Verbatim Guest Takeaways:</strong> Scan the transcript for crisp, quotable insights—lightly trimmed of spoken filler words like <em>"um"</em> or repeated starts while preserving the guest's authentic voice.</li>
        <li><strong>Mentioned Books, Tools &amp; Links:</strong> Search your downloaded <code>.txt</code> transcript for keywords like <em>"book"</em>, <em>"article"</em>, <em>"website"</em>, or <em>"tool"</em> so you never forget a resource promised during the recording.</li>
      </ol>

      <h2>Why Episode Pages Help Search Discovery</h2>
      <p>Search engines index written episode pages thoroughly. When you pair concise show notes, guest bios, key lessons, and a clean chapter breakdown on your podcast website, people searching for your guest's name or specific industry questions can discover your show organically months or years after release.</p>
    `,
  },
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderShell({ origin, canonicalPath, title, description, activeNav, contentHtml }) {
  const canonicalUrl = `${origin}${canonicalPath}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="google-site-verification" content="${GSC_VERIFICATION}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta name="google-adsense-account" content="${ADSENSE_CLIENT_ID}" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}" crossorigin="anonymous"></script>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <div class="ambient-glow" aria-hidden="true"></div>

  <div class="app-shell">
    <nav class="site-nav" aria-label="Primary navigation">
      <a href="/" class="nav-brand">
        <span class="brand-icon" aria-hidden="true">
          <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
            <rect width="20" height="14" rx="4" fill="#FF0033" />
            <path d="M8 4L13.5 7L8 10V4Z" fill="#FFFFFF" />
          </svg>
        </span>
        <span>YT Transcript Grabber</span>
      </a>
      <div class="nav-links">
        <a href="/" class="nav-link${activeNav === 'tool' ? ' active' : ''}">Transcript Tool</a>
        <a href="/guides" class="nav-link${activeNav === 'guides' ? ' active' : ''}">Guides</a>
        <a href="/about" class="nav-link${activeNav === 'about' ? ' active' : ''}">About</a>
        <a href="/contact" class="nav-link${activeNav === 'contact' ? ' active' : ''}">Contact</a>
      </div>
    </nav>

    <main class="page-main">
      ${contentHtml}
    </main>

    <footer class="app-footer">
      <p>Built for fast reading, study notes &amp; content research &middot; Works with public captioned YouTube videos</p>
      <nav class="footer-links" aria-label="Legal and site information">
        <a href="/" class="footer-link-btn">Home</a>
        <span aria-hidden="true">&middot;</span>
        <a href="/guides" class="footer-link-btn">Guides</a>
        <span aria-hidden="true">&middot;</span>
        <a href="/about" class="footer-link-btn">About</a>
        <span aria-hidden="true">&middot;</span>
        <a href="/privacy-policy" class="footer-link-btn">Privacy Policy</a>
        <span aria-hidden="true">&middot;</span>
        <a href="/terms" class="footer-link-btn">Terms of Use</a>
        <span aria-hidden="true">&middot;</span>
        <a href="/contact" class="footer-link-btn">Contact</a>
      </nav>
    </footer>
  </div>
</body>
</html>`;
}

function getPageHtml(pathname, origin) {
  const normalized = pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';

  if (normalized === '/guides') {
    const cardsHtml = GUIDES.map(
      (g) => `
      <article class="guide-card">
        <div class="guide-card-meta">
          <span class="meta-pill">${escapeHtml(g.category)}</span>
          <span class="guide-read-time">${escapeHtml(g.readTime)}</span>
        </div>
        <h2 class="guide-card-title"><a href="/guides/${g.slug}">${escapeHtml(g.title)}</a></h2>
        <p class="guide-card-summary">${escapeHtml(g.summary)}</p>
        <a href="/guides/${g.slug}" class="guide-card-cta">Read full guide &rarr;</a>
      </article>`
    ).join('\n');

    return renderShell({
      origin,
      canonicalPath: '/guides',
      title: 'Guides & Tutorials — YT Transcript Grabber',
      description:
        'Practical guides on turning YouTube transcripts into study notes, blog articles, podcast show notes, language drills, and SEO chapters.',
      activeNav: 'guides',
      contentHtml: `
        <header class="page-header">
          <span class="meta-pill sample-pill">Tutorials &amp; Workflows</span>
          <h1>Guides for Students, Researchers &amp; Creators</h1>
          <p>Step-by-step methods for getting more value out of educational lectures, interviews, tutorials, and your own YouTube uploads.</p>
        </header>
        <div class="guides-grid">
          ${cardsHtml}
        </div>
      `,
    });
  }

  if (normalized.startsWith('/guides/')) {
    const slug = normalized.slice('/guides/'.length);
    const guide = GUIDES.find((g) => g.slug === slug);
    if (!guide) return null;

    const related = GUIDES.filter((g) => g.slug !== slug).slice(0, 3);
    const relatedHtml = related
      .map(
        (r) => `
        <a href="/guides/${r.slug}" class="related-guide-link">
          <span class="related-cat">${escapeHtml(r.category)}</span>
          <strong>${escapeHtml(r.title)}</strong>
        </a>`
      )
      .join('\n');

    return renderShell({
      origin,
      canonicalPath: `/guides/${guide.slug}`,
      title: `${guide.title} — YT Transcript Grabber`,
      description: guide.summary,
      activeNav: 'guides',
      contentHtml: `
        <article class="prose-card">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a> <span>/</span> <a href="/guides">Guides</a>
          </nav>
          <div class="guide-card-meta">
            <span class="meta-pill sample-pill">${escapeHtml(guide.category)}</span>
            <span class="guide-read-time">${escapeHtml(guide.readTime)} &middot; Updated ${escapeHtml(guide.published)}</span>
          </div>
          <h1 class="article-title">${escapeHtml(guide.title)}</h1>
          <p class="article-lead">${escapeHtml(guide.summary)}</p>
          <div class="article-body">
            ${guide.bodyHtml}
          </div>
          <div class="article-cta-box">
            <div>
              <strong>Ready to try this workflow?</strong>
              <p>Extract a clean, timestamped transcript from any public YouTube video in seconds.</p>
            </div>
            <a href="/" class="primary-btn cta-link-btn">Open Transcript Grabber</a>
          </div>
        </article>
        <section class="info-section" aria-label="More Guides">
          <h2 class="section-heading">More Practical Guides</h2>
          <div class="related-guides-grid">
            ${relatedHtml}
          </div>
        </section>
      `,
    });
  }

  if (normalized === '/about') {
    return renderShell({
      origin,
      canonicalPath: '/about',
      title: 'About Us — YT Transcript Grabber',
      description:
        'Learn how YT Transcript Grabber helps students, journalists, researchers, and creators read and organize public YouTube captions.',
      activeNav: 'about',
      contentHtml: `
        <article class="prose-card">
          <h1 class="article-title">About YT Transcript Grabber</h1>
          <p class="article-lead">A fast, minimalist web utility built to make spoken knowledge on YouTube easier to read, study, quote, and organize.</p>
          <div class="article-body">
            <h2>Why We Built This Tool</h2>
            <p>Millions of hours of university lectures, coding workshops, historical documentaries, and expert interviews live on YouTube. While video is wonderful for visual demonstrations, reading text is up to three times faster when you need to review key concepts, locate an exact quote, or compile study notes before an exam.</p>
            <p>Many existing subtitle downloaders clutter the screen with confusing pop-ups, broken download buttons, or messy timecode formats. <strong>YT Transcript Grabber</strong> was designed around a single principle: paste a link, get a clean and readable transcript immediately, and export it however you work best.</p>

            <h2>Core Capabilities</h2>
            <ul>
              <li><strong>Universal YouTube URL Support:</strong> Works seamlessly with standard watch links (<code>youtube.com/watch?v=...</code>), short share links (<code>youtu.be/...</code>), and vertical <code>youtube.com/shorts/...</code> videos.</li>
              <li><strong>Smart Language Fallback:</strong> Prioritizes manual or auto-generated English captions first, and automatically falls back to the video's native default language track when no English track is present.</li>
              <li><strong>Instant Timestamp Control:</strong> Switch clickable <code>[MM:SS]</code> markers on for timestamped research notes or off for smooth reading paragraphs.</li>
              <li><strong>One-Click Copy &amp; .txt Export:</strong> Copy straight to your clipboard or download a neatly formatted plain-text file with source attribution headers.</li>
            </ul>

            <h2>Editorial Resources</h2>
            <p>Alongside our free web utility, we publish practical tutorials in our <a href="/guides">Guides library</a> covering academic note-taking, content repurposing, accessibility best practices, and podcast production workflows.</p>

            <h2>Independent Utility Notice</h2>
            <p>YT Transcript Grabber is an independent web application created for personal study, accessibility, and productivity. It is not affiliated with, sponsored by, or endorsed by YouTube or Google LLC.</p>
          </div>
        </article>
      `,
    });
  }

  if (normalized === '/privacy-policy') {
    return renderShell({
      origin,
      canonicalPath: '/privacy-policy',
      title: 'Privacy Policy — YT Transcript Grabber',
      description:
        'Privacy Policy for YT Transcript Grabber, detailing data handling, cookies, and Google AdSense advertising disclosures.',
      activeNav: '',
      contentHtml: `
        <article class="prose-card">
          <h1 class="article-title">Privacy Policy</h1>
          <p class="article-lead">Last updated: December 14, 2026</p>
          <div class="article-body">
            <p>At <strong>YT Transcript Grabber</strong>, we respect your privacy and design our service to operate without requiring personal accounts, sign-ups, or invasive tracking. This Privacy Policy explains what technical information is processed when you visit our website and how third-party services such as Google AdSense operate.</p>

            <h2>1. Information We Process</h2>
            <p>You can use YT Transcript Grabber without creating an account or submitting your name, email address, or phone number. When you paste a public YouTube URL into our tool:</p>
            <ul>
              <li>Our server processes the video identifier solely to retrieve publicly available video metadata (title, channel name, thumbnail) and public caption tracks.</li>
              <li>Public transcripts may be temporarily cached in server memory (for up to 12 hours) to improve response speed and reduce redundant network requests.</li>
              <li>Standard HTTP server logs (such as request timestamps, status codes, and anonymized IP metadata managed by our hosting provider Render) are used strictly for security, abuse prevention, and uptime monitoring.</li>
            </ul>

            <h2>2. Cookies &amp; Google AdSense Advertising</h2>
            <p>We use Google AdSense to display advertisements that help keep this web utility free for all users:</p>
            <ul>
              <li>Third-party vendors, including Google, use cookies (such as the DoubleClick DART cookie) to serve ads based on a user's prior visits to this website or other websites on the internet.</li>
              <li>Google's use of advertising cookies enables it and its partners to serve relevant ads to users based on their visit to our site and/or other sites on the internet.</li>
              <li>Users may opt out of personalized advertising at any time by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or by visiting <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>.</li>
            </ul>

            <h2>3. Third-Party Links</h2>
            <p>Transcripts generated by our tool contain clickable links and timestamps pointing directly to YouTube (<code>youtube.com</code>). Once you click an external link to YouTube or another third-party website, their respective privacy policies and terms govern your visit.</p>

            <h2>4. Data Rights (GDPR &amp; CCPA)</h2>
            <p>Depending on your region, you have the right to control cookie preferences in your browser settings, block third-party cookies, and opt out of personalized advertising. Because we do not maintain personal user accounts or personal databases, we do not sell personal user data to third parties.</p>

            <h2>5. Children's Privacy</h2>
            <p>Our website is a general-audience productivity utility and does not knowingly collect personal information from children under the age of 13.</p>

            <h2>6. Contact Us</h2>
            <p>If you have any questions regarding this Privacy Policy, please reach out through our <a href="/contact">Contact page</a>.</p>
          </div>
        </article>
      `,
    });
  }

  if (normalized === '/terms') {
    return renderShell({
      origin,
      canonicalPath: '/terms',
      title: 'Terms of Use — YT Transcript Grabber',
      description:
        'Terms of Use governing acceptable usage, intellectual property rights, and disclaimers for YT Transcript Grabber.',
      activeNav: '',
      contentHtml: `
        <article class="prose-card">
          <h1 class="article-title">Terms of Use</h1>
          <p class="article-lead">Last updated: December 14, 2026</p>
          <div class="article-body">
            <p>By accessing or using <strong>YT Transcript Grabber</strong>, you agree to comply with these Terms of Use. If you do not agree with any part of these terms, please discontinue use of the website.</p>

            <h2>1. Purpose &amp; Acceptable Use</h2>
            <p>YT Transcript Grabber is provided for personal study, education, accessibility, research, fact-checking, and creator productivity using publicly available YouTube caption tracks. You agree not to:</p>
            <ul>
              <li>Send automated high-volume scraping bots or denial-of-service traffic against our servers or API endpoints.</li>
              <li>Attempt to bypass access controls on private, paid, or members-only videos.</li>
              <li>Republish third-party creators' copyrighted transcripts verbatim as your own work without permission or fair-use transformation.</li>
            </ul>

            <h2>2. Intellectual Property Rights</h2>
            <p>All YouTube video titles, thumbnails, channel names, and spoken transcript contents belong exclusively to their respective creators and copyright holders. YT Transcript Grabber claims no ownership over third-party video transcripts retrieved through the tool.</p>
            <p>The YT Transcript Grabber interface design, source code, branding, and original editorial guides under <a href="/guides">/guides</a> are protected by applicable copyright laws.</p>

            <h2>3. Disclaimer of Warranties</h2>
            <p>This service is provided on an <strong>"as-is" and "as-available"</strong> basis without warranties of any kind. Automated speech-recognition captions generated on videos may contain spelling or transcription inaccuracies; users should always verify critical quotes, medical or legal statements, and technical commands directly against the original video audio.</p>

            <h2>4. Limitation of Liability</h2>
            <p>To the fullest extent permitted by law, YT Transcript Grabber and its maintainers shall not be liable for any indirect, incidental, or consequential damages arising from your use of or inability to access the service.</p>

            <h2>5. Changes to These Terms</h2>
            <p>We may update these Terms of Use periodically to reflect new features or regulatory requirements. Continued use of the website constitutes acceptance of the revised terms.</p>
          </div>
        </article>
      `,
    });
  }

  if (normalized === '/contact') {
    return renderShell({
      origin,
      canonicalPath: '/contact',
      title: 'Contact Us — YT Transcript Grabber',
      description: 'Get in touch with the YT Transcript Grabber maintainer for support, bug reports, or feedback.',
      activeNav: 'contact',
      contentHtml: `
        <article class="prose-card">
          <h1 class="article-title">Contact &amp; Support</h1>
          <p class="article-lead">Have a question, bug report, partnership inquiry, or suggestion to improve YT Transcript Grabber? We would love to hear from you.</p>
          <div class="article-body">
            <h2>Direct Contact Channels</h2>
            <ul>
              <li><strong>Email Support:</strong> <a href="mailto:tarunjswl65@gmail.com">tarunjswl65@gmail.com</a></li>
              <li><strong>GitHub Issue Tracker:</strong> <a href="https://github.com/tarunjswl65-netizen/yt-transcript-grabber/issues" target="_blank" rel="noopener noreferrer">github.com/tarunjswl65-netizen/yt-transcript-grabber/issues</a></li>
            </ul>

            <h2>Reporting a Transcript Issue</h2>
            <p>Before reporting a video that failed to load, please check our <a href="/guides/fix-missing-youtube-captions-troubleshooting">Missing Captions Troubleshooting Guide</a> to confirm that the video is public and has the <strong>CC</strong> subtitles button enabled on YouTube. If captions are visible on YouTube yet fail here, include the public video link in your message so we can investigate promptly.</p>

            <h2>Response Time</h2>
            <p>We review incoming emails and GitHub issues regularly and aim to respond to support and policy inquiries within 24 to 48 business hours.</p>
          </div>
        </article>
      `,
    });
  }

  return null;
}

function getAllSitemapPaths() {
  return [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/guides', priority: '0.9', changefreq: 'weekly' },
    ...GUIDES.map((g) => ({
      path: `/guides/${g.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
    })),
    { path: '/about', priority: '0.6', changefreq: 'monthly' },
    { path: '/privacy-policy', priority: '0.5', changefreq: 'monthly' },
    { path: '/terms', priority: '0.5', changefreq: 'monthly' },
    { path: '/contact', priority: '0.6', changefreq: 'monthly' },
  ];
}

function buildSitemapXml(origin) {
  const today = '2026-12-14';
  const urlsXml = getAllSitemapPaths()
    .map(
      (item) => `  <url>
    <loc>${escapeHtml(origin + item.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

function buildRobotsTxt(origin) {
  return `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`;
}

module.exports = {
  GUIDES,
  getPageHtml,
  buildSitemapXml,
  buildRobotsTxt,
};
