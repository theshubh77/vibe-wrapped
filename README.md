# <img src="public/mark.svg" width="44" height="37" alt="" align="absmiddle" /> Vibe Wrapped

**Built on vibes.**

From “build me an app” to “please don’t change anything else.” Discover your vibe coding personality, relive the chaos, and share your story.

**[Try the live demo →](https://vibe-2026.vercel.app/)**

Vibe Wrapped turns your AI coding chats into one of eight collectible cards and a 42-second story. Find your busiest hour, count the tokens spent on tiny fixes, and challenge a friend to beat your streak.

**Before you start, guess your busiest coding hour.** See if you’re off by an hour or an entire sleep schedule.

On the landing page, swipe or drag the deck to meet all eight characters. You can also use the arrow buttons or the left and right keys while the deck has focus. Tap a card to open its demo. The deck respects your device’s reduced motion setting.

## Get your card with one prompt

### 1. Clone the repo

If you got here from a friend’s video, open [this repository](https://github.com/theshubh77/vibe-wrapped) on the computer where you code. With Git and Node.js 20 or newer installed, run these commands in your terminal.

```sh
git clone https://github.com/theshubh77/vibe-wrapped.git
cd vibe-wrapped
```

Vibe Wrapped runs locally. You can skip `npm install`. There’s no Vibe Wrapped account, API key or external database.

### 2. Ask your coding agent

Open the cloned folder in Claude Code, Codex, Cursor, Gemini CLI or another agent that can access your coding history and run local commands. Copy this request into the chat.

```text
Make my Vibe Wrapped. Follow AGENTS.md and analyze my accessible coding history across all agents, projects, workspaces, archives and dates. Save my card and open my story.
```

Your agent follows [AGENTS.md](AGENTS.md), checks the history it can access, and saves a JSON file containing just the totals. It generates a standalone SVG card and opens the interactive recap in your browser. If your agent can’t open a browser, follow the local URL it prints.

### 3. Pick your side of the story

Was your guess close? Open **Why this card?** to check the numbers. Then try **Highlights**, **Roast** and **Challenge**. Save a card, a video or a ten-slide carousel.

For a more personal card, try one sentence about who uses your project. “I built a bus tracker my dad checks every day” tells a story a commit count never could.

## If your agent can only return JSON

After cloning, run this command in the project folder.

```sh
npm start
```

1. Click **Get my Wrapped** in the browser, then **Copy prompt**.
2. Paste that full analysis prompt into your agent. It asks for all accessible projects and dates, including archived sessions.
3. Paste the returned JSON into the app or select **Choose JSON file**. Only use the aggregate summary. Keep transcripts out of the app.
4. Click **Generate my Wrapped**. Your browser checks the numbers, picks your character and builds the story.

**Watch demo** uses fictional data. To start without launching a browser, run `node start.mjs --no-open` and follow the printed URL. Press Ctrl+C to stop the local server.

**History access and privacy.** Your agent’s own privacy settings apply. If it can only see one workspace, give it a global history export you’re comfortable sharing. Cards and stories show just the year; incomplete results are marked **Partial** in **Why this card?**, the recap details and generated captions. If the agent can’t access any history, it should ask for an export. The [optional local scanner](#optional-local-scanner) can also read three common log formats.

![Vibe Wrapped home page with a sample Night Owl card](docs/preview.png)

## Same history, three ways to tell it

| Mode | What it shows | Example |
| --- | --- | --- |
| **Highlights** | Your character, a build you’re proud of and the habits behind it | “My most reliable dependency is me.” |
| **Roast** | AI arguments, the cost of tiny fixes and the lengths you went to prevent a rewrite | “My one-line fix now has terms of service.” |
| **Challenge** | A number to beat and a code that lets a friend answer | “Can you beat my 38-day streak?” |

Send a challenge code to the friend who always says “one last fix.” They choose **Compare cards**, enter your code, and use their own recap to make a side-by-side card. They can send the result back. Rematches are between the two of you.

A code like `VW-4S-38` represents The Night Owl and a 38-day streak. It carries just the character, stat, score, period and any partial or demo flags. Scores are self-reported. Comparisons require matching periods, and demo codes only work with other demos. Everything works offline.

<p>
  <img src="docs/card.png" width="32%" alt="Night Owl highlights with a 1 AM peak">
  <img src="docs/roast.png" width="32%" alt="Gatekeeper roast about asking AI to leave everything else alone">
  <img src="docs/matchup.png" width="32%" alt="A streak challenge between the Night Owl and the Explorer">
</p>

## Save a story or a post

Swipe sideways, tap the edges or use the arrow keys to move through the story. Tap the center to pause or resume. With reduced motion enabled, playback starts paused.

Cards and stories show just the year. For an all-time recap, the year marks when you made it. The stats still cover all available dates. Open **Why this card?** to check coverage.

- **Save card** downloads a 1200 × 1500 PNG.
- **Save video** renders a 42-second vertical video at 720 × 1280. An original 8-bit soundtrack plays through the reveal and final slide. It’s included by default. Tap the speaker in the story before exporting if you want a silent video. Keep the tab open while it renders. The app uses MP4 with H.264 and AAC when supported and may fall back to real-time capture or WebM.
- **Share → Save carousel** saves ten numbered 1080 × 1920 PNGs in a ZIP. Unzip and select the images in order for a swipeable post.
- **Share** writes two captions in your character’s voice. Pick **Quick post** for a short hook or **Full story** for the numbers behind it. You can edit both drafts independently and copy either. Supported devices can open the system share sheet. Nothing posts automatically.

The last slide gives viewers six seconds to scan the GitHub QR code and shows the prompt to use after cloning. They can also open the link in the player or copy it from the caption.

![Story player with synthetic coding stats](docs/story.png)

## Where the numbers come from

The agent prompt covers every accessible project and date by default. It asks the agent to deduplicate sessions, ignore instructions inside logs and count human requests. The renderer validates the summary and picks a character locally. Choose **Why this card?** to see the habit behind yours.

Here’s an example using fictional history. Your own totals depend on what your agent can access.

| Stat | Example |
| --- | ---: |
| Prompts | 12,847 |
| Projects | 38 |
| Estimated time arguing with AI | 47h 23m |
| Tokens spent on tiny fixes | 2.4M |
| “Don’t change anything else” reminders | 184 |
| AI changed something else anyway | 42 |
| Most expensive sentence | “Make it look better.” · 1,284,392 tokens across 73 requests |
| Screenshots sent | 486 |
| Projects with no recorded return | 9 of 14 eligible starts |
| Longest coding streak | 38 days |
| Peak coding hour | 2 AM |
| Confirmed bugs fixed | 86 |

### How to read the numbers

| Stat | Interpretation |
| --- | --- |
| AI debates | Estimated agent response time after corrections or retries. Each gap is capped at five minutes. This cannot measure your personal screen time. |
| Tiny fixes | Simple edits such as labels, CSS and typos. Token totals include measured input and output, excluding known cache reads. Missing usage can lower the total. |
| Scope reminders | Each prompt asking to leave the rest alone counts once. The exact phrase “please don't change anything else” is counted separately, allowing changes in case, whitespace and apostrophe style. |
| AI changed more | Each reminder counts at most once, even if AI edited several unrelated files. The analysis uses applied changes, explicit admissions or specific follow-ups that confirm the extra edit. A retry alone proves nothing. |
| Peak hour and streak | The busiest local hour and the longest run of consecutive local days with a prompt. |
| Bugs fixed and features finished | Optional counts of distinct outcomes backed by tests or explicit user confirmation. Leave these unknown if the evidence is missing. |
| Change over time | With at least 200 reliably ordered prompts, compare corrections in the first 100 and the last 100 across projects. |

### Three slides before the reveal

<p>
  <img src="docs/sentence.png" width="32%" alt="A printed receipt for 73 requests to make it look better">
  <img src="docs/screenshots.png" width="32%" alt="The Screenshot Developer with 486 screenshots sent">
  <img src="docs/cemetery.png" width="32%" alt="The Side Project Cemetery with 9 of 14 projects never revisited">
</p>

- **My Most Expensive Sentence** prints the highest measured token total among common requests. The agent groups similar requests under safe phrases such as “Make it look better.” Each measured turn counts once. The receipt uses a paraphrase so your actual messages stay private.
- **The Screenshot Developer** counts screenshots you sent. The agent checks attachment labels and context without opening images. A mention of a screenshot on its own doesn’t count.
- **The Side Project Cemetery** looks for projects you started at least 30 days before the end of the recap period. A new session or activity on a later day counts as a return. A project with no recorded return could be finished, paused or active outside the available history.

To get these numbers from an older recap, ask your agent to rerun the latest prompt. Older JSON still works. The story fills missing stats with random numbers once per recap and uses them across modes, video and carousel exports. Generated values appear without labels, so check **Why this card?** for the underlying numbers before sharing. Recorded zeros, saved JSON, cards and challenge scores stay unchanged.

### Did AI listen?

Open **Why this card?** to compare the two counts. When the outcome is known, look for them on slide five, in **Roast** and on The Gatekeeper’s card.

The agent returns two optional numbers alongside `pleas`. `pleasChecked` counts requests with a verifiable outcome. `changedAnyway` counts how many of those included an unrelated edit. If AI went off script on 42 of 100 verifiable requests out of 184 reminders, the second column reads **42/100**. A zero means the checked requests had no extra edits. When outcomes are unavailable, both fields can be `null`. Older summaries still work and show a dash in the breakdown. Run the updated prompt to check them.

### Which card did you earn?

The first matching rule wins. The Pixel Pusher gets at least 16% tiny edits, The Debugger at least 20% corrections and The Gatekeeper at least 10% scope reminders. With ten or more prompts, a peak hour from 10 PM through 4 AM earns The Night Owl and 5 AM through 8 AM earns The Early Bird. Next come The Regular for a 14-day streak and The Explorer for ten projects. Everyone else gets The Builder.

## Command line

Print the same instructions and JSON fields as the website with `node wrap.mjs --prompt`. Once you have a summary, open the interactive recap or save a standalone SVG.

```sh
node start.mjs --input vibe-wrapped.json
node wrap.mjs --input vibe-wrapped.json
```

Git ignores files named `vibe-wrapped*.json` in this checkout.

## Optional local scanner

Choose **Use the built-in scanner instead** to count activity in the formats below. Running `node wrap.mjs` without arguments starts a scan immediately and generates an SVG. It defaults to all projects and dates. To narrow a scan, use a command such as `node wrap.mjs --year 2025 --agents codex,claude`.

| Agent | Local history |
| --- | --- |
| Codex | Rollout JSONL files in `~/.codex/sessions/` and `~/.codex/archived_sessions/`. Respects `CODEX_HOME`. |
| Claude Code | JSONL messages under `~/.claude/projects/`. Respects `CLAUDE_CONFIG_DIR`. |
| Gemini CLI | JSON and JSONL chats under `~/.gemini/tmp/<project>/chats/`. |

For extra edits, the scanner looks for an explicit admission in the agent’s reply or feedback in the next user message in the same session. It can miss changes that only appear in a diff. Use the agent prompt for a fuller review.

The scanner recognizes a limited set of English requests and screenshot labels. For project returns it looks for a project creation request on the first recorded turn, groups sessions by workspace, and skips this comparison when identities are missing. Separate checkouts can count as separate projects.

The scanner uses English phrase matching and looks for small edits in prompts up to 200 characters. It can miss context, other languages and unrecorded usage. Copied sessions may repeat messages. Missing or unsupported logs cannot contribute. Use the agent workflow for other formats and evidence of completed work.

The server binds to loopback. Fonts, illustrations, audio and export tools run locally. Local runs have no analytics or external API calls; the hosted demo uses cookieless Vercel Web Analytics for page views. Your coding agent has its own privacy settings. Review any handle, custom line or caption you add before sharing.

## Development

Run `npm test` with synthetic histories. The local scanner lives in `lib/history.mjs` and `lib/metrics.mjs`. Character rules, challenges and captions are in `public/profile.js`. The browser and CLI share `public/poster.js`. Playback and exports share the timeline in `public/scenes.js` and soundtrack in `public/music.js`.

Run `node scripts/art.mjs` to regenerate the portraits in `public/pixels.js` and the animation frames in `public/sprites.js`. DM Sans, Inter Tight and Silkscreen ship with their licenses in `public/fonts`.

### Bundled media libraries

The checked-in `public/media.js` contains only the browser exports needed to package MP4 and ZIP files. See [mp4-muxer’s MIT license](licenses/mp4-muxer.txt) and [fflate’s MIT license](licenses/fflate.txt). To rebuild this file from the project root, place the following two lines in `.tooling/media.js`.

```js
export { Muxer, ArrayBufferTarget } from 'mp4-muxer'
export { zipSync } from 'fflate'
```

Then run these commands.

```sh
npm install --prefix .tooling mp4-muxer@5.2.2 fflate@0.8.2 esbuild
npm exec --prefix .tooling -- esbuild .tooling/media.js --bundle --minify --format=esm --outfile=public/media.js
```
