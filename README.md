# CampusBridge

CampusBridge is a student community prototype that combines a visual campus feed with professional-style student connections. It is designed to help international students find friends, opportunities, events, and practical support across language and culture.

## Run locally

Requires Node.js 20 or newer. No packages are needed.

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Enable Gemini

The UI can be explored without an API key. To enable Bridge AI answers and post translation, set a Gemini API key in the server environment and restart:

```bash
GEMINI_API_KEY=your_key_here npm start
```

Optionally set `GEMINI_MODEL` to a Gemini model available to your API key. The key stays on the server and is never sent to the browser. The AI endpoint is a hackathon demo endpoint; add authentication, request limits, and production monitoring before public deployment.

## Public demo

The static community demo is published with GitHub Pages at
`https://atheeb11.github.io/campusbridge/`. Feed interactions run in the browser;
Gemini answers and translations need the Node server and are not available on this
static preview.

For the first deployment, the repository owner must enable Pages once in
**Settings → Pages → Build and deployment → Source → GitHub Actions**. The
repository integration cannot create that Pages setting. After enabling it,
rerun the **Deploy CampusBridge to GitHub Pages** workflow from the Actions tab.

## Prototype features

- Student feed with topic filters, search, likes, comments, and post creation
- Suggested student connections and campus events
- Responsive desktop and mobile layouts
- Gemini-powered student advice and post translation, when configured
