# Artifact build

Bundles `../choose_your_legend_v5.jsx` into one HTML page that runs as a published Claude artifact.
`shim.js` adapts the claude.ai-only pieces:

- `window.storage` → saves in the player's private space in the artifact's database (follows them across devices), with localStorage as a fallback.
- `fetch("https://api.anthropic.com/v1/messages")` → the artifact's built-in Claude access, so no API key is needed.
- Transcript download → the artifact's downloads permission.

The app file itself is unchanged. To rebuild after editing it:

```bash
cd artifact && npm install && npm run build
```

That writes `dist/index.html`, which is what gets published.
