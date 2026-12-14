// Bundles the app into one HTML page for publishing as a Claude artifact.
import { build } from "esbuild";
import { writeFileSync } from "fs";

const out = await build({
  entryPoints: ["entry.jsx"],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  jsx: "automatic",
  loader: { ".jsx": "jsx" },
  define: { "process.env.NODE_ENV": '"production"' },
  nodePaths: ["node_modules"],
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Choose Your Legend</title>
<meta name="claude:search" content="Choose Your Legend is a solo storytelling game where Claude acts as the game master. Pick a game style such as a fantasy dungeon adventure, a royal realm, a Regency society drama or a televised dungeon crawl, make a character, and type what you do while the story unfolds. It tracks your character, inventory, quests and progress, and saves your game.">
<style>html,body{margin:0;padding:0;background:#0b0a12;min-height:100%}#root{min-height:100vh}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;
writeFileSync("dist/index.html", html);
console.log("Wrote dist/index.html", (html.length / 1024).toFixed(0) + " KB");
