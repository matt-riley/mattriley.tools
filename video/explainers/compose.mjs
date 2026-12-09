import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const stories = JSON.parse(readFileSync(join(here, "stories.json"), "utf8"));
const timings = JSON.parse(readFileSync(join(here, "timing.json"), "utf8"));
const [slug, output] = process.argv.slice(2);
if (!Object.hasOwn(stories, slug) || !output) {
  throw new Error("Usage: node video/explainers/compose.mjs <tool slug> <project directory>");
}

const project = resolve(output);
const assets = join(project, "assets");
const timing = timings[slug];
const { steps, accent } = stories[slug];
const colours = { teal: "orange", orange: "violet", violet: "teal" };
const print = {
  agit: "night-shift",
  crap: "risk-block",
  deadwood: "root-study",
  hopt: "root-study",
  mediacreator: "night-shift",
  newbrew: "wayfinding",
  panda: "wayfinding",
  "skill-eval": "risk-block",
};
const supports = {
  agit: "Find the recorded step that touched your file.",
  crap: "Review just the functions changed by your branch.",
  deadwood: "Inspect the file before you act on a finding.",
  hopt: "Choose a beer to read the details.",
  mediacreator: "Use the same prompt and output flags across providers.",
  newbrew: "Browse the latest formula additions.",
  panda: "Use the same session for your next question.",
  "skill-eval": "Run the same examples after each edit.",
};
const installs = {
  agit: "brew install matt-riley/tools/agit",
  crap: "brew install matt-riley/tools/crap",
  deadwood: "brew install matt-riley/tools/deadwood",
  hopt: "brew install matt-riley/tools/hopt",
  mediacreator: "brew install matt-riley/tools/mediacreator",
  newbrew: "brew install matt-riley/tools/newbrew",
  panda: "brew install matt-riley/tools/panda",
  "skill-eval": "brew install matt-riley/tools/skill-eval",
};

const sources = {
  "gsap.min.js": "node_modules/gsap/dist/gsap.min.js",
  "assets/paper.png": "public/prints/paper.png",
  "assets/collage.webp": `public/prints/${print[slug]}.webp`,
  "assets/fraunces.woff2":
    "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2",
  "assets/space.woff2":
    "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  "assets/plex.woff2":
    "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2",
};
mkdirSync(assets, { recursive: true });
for (const [destination, source] of Object.entries(sources)) {
  copyFileSync(join(root, source), join(project, destination));
}
const tokens = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
writeFileSync(
  join(project, "tokens.css"),
  tokens.replace(/(--font-(?:display|sans|mono): "[^"]+"),[^;]+;/g, "$1;"),
);
copyFileSync(join(here, "press.css"), join(project, "press.css"));
copyFileSync(join(here, "narration", `${slug}.mp3`), join(assets, "narration.mp3"));

if (slug === "hopt") {
  copyFileSync(join(here, "hopt-demo.png"), join(assets, "hopt.png"));
}

function escape(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

const plates = `<div class="ink-fields" data-layout-allow-overlap>
  <div class="plate plate-a"></div><div class="plate plate-b"></div>
</div>`;
const grain = '<div class="grain" data-layout-allow-overflow></div>';

function mount(lines, isCommand, secondDemo) {
  const panel = `<div class="terminal">
    <div class="terminal-label">${isCommand ? "Terminal" : slug === "hopt" ? "Keys" : "In the session"}</div>
    <div class="terminal-body">${lines
      .split("\n")
      .map((line, index) => {
        const prefix =
          isCommand && (index === 0 || (!line.startsWith(" ") && line.startsWith(slug)))
            ? '<span class="shell-mark">$</span>'
            : "";
        return `<div class="line">${prefix}${escape(line)}</div>`;
      })
      .join("")}</div>
  </div>`;
  if (slug === "hopt" && secondDemo) {
    return `<div class="tui-demo">${panel}<img src="assets/hopt.png" alt="The Hoptimist terminal interface"></div>`;
  }
  return panel;
}

const scenes = steps.map(([headline, detail], index) => {
  const start = timing.scenes[index];
  const end = timing.scenes[index + 1] ?? timing.duration;
  const attrs = `id="scene-${index}" data-start="${start}" data-duration="${(end - start).toFixed(3)}" data-track-index="1"`;
  if (index === 0) {
    return `<section class="scene clip cover" ${attrs}>
      ${plates}<img class="print" src="assets/collage.webp" alt="" data-layout-allow-overlap>
      <div class="sheet"><div class="folio">${slug}</div>
        <h1>${escape(headline)}</h1><p class="dek">${escape(detail)}</p></div>${grain}
    </section>`;
  }
  if (index === steps.length - 1) {
    return `<section class="scene clip result" ${attrs}>
      ${plates}<div class="sheet"><div class="folio">${slug}</div>
        <h2>${escape(headline)}</h2><div class="slip">${escape(detail)}</div>
        <div class="site">${installs[slug]}</div></div>${grain}
    </section>`;
  }
  return `<section class="scene clip demo ${index === 2 ? "alt" : ""}" ${attrs}>
    <div class="sheet"><div class="folio">${slug}</div><h2>${escape(headline)}</h2>
      ${mount(detail, detail.startsWith(slug), index === 2)}
      ${index === 2 && slug !== "hopt" ? `<div class="guide">${supports[slug]}</div>` : ""}</div>${grain}
  </section>`;
});

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${escape(stories[slug].title)}</title>
<link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="press.css">
<script src="gsap.min.js"></script></head><body>
<main id="explainer" data-composition-id="explainer" data-start="0" data-width="1920" data-height="1080"
  data-duration="${timing.duration}" data-fps="30" style="--spot:var(--ink-${accent});--second:var(--ink-${colours[accent]})">
${scenes.join("\n")}
<audio class="clip" id="maya" src="assets/narration.mp3" data-start="0" data-duration="${timing.audio}" data-track-index="2"></audio>
<audio class="clip" id="press-sound" src="assets/press.wav" data-start="0" data-duration="${timing.duration}" data-track-index="3"></audio>
</main>
<script>
  window.__timelines = window.__timelines || {};
  const timeline = gsap.timeline({ paused: true });
  const register = "power4.out";
  timeline.from("#scene-0 .plate-a", { x: -8, y: 6, duration: .27, ease: register }, 0);
  timeline.from("#scene-0 .plate-b", { x: 7, y: -4, duration: .30, ease: register }, 0);
  const sceneStarts = ${JSON.stringify(timing.scenes)};
  for (const [index, start] of sceneStarts.entries()) {
    const selector = "#scene-" + index;
    if (index === 1 || index === 2) {
      timeline.from(selector + " .terminal", { y: 8, duration: .23, ease: register }, start);
      timeline.from(selector + " .line", { opacity: 0, x: -8, duration: .22, stagger: .22, ease: register }, start + .20);
    }
    const length = (sceneStarts[index + 1] ?? ${timing.duration}) - start;
    timeline.to(selector + " .grain", { x: 2, y: -2, duration: .25, repeat: Math.max(0, Math.floor(length / .25) - 1), yoyo: true, ease: "steps(2)" }, start);
  }
  timeline.from("#scene-3 .slip", { x: -8, y: -5, duration: .28, ease: register }, sceneStarts[3]);
  window.__timelines.explainer = timeline;
</script>
</body></html>\n`;
writeFileSync(join(project, "index.html"), html);

// Low-volume paper taps on cuts and sparse tuned percussion under speech.
const duration = timing.duration;
const rate = 24000;
const samples = Buffer.alloc(Math.ceil(duration * rate) * 2);
const notes = [98, 147, 131, 196, 110, 165, 147, 196];
let seed = 49;
for (let index = 0; index < samples.length / 2; index++) {
  const time = index / rate;
  const beat = Math.floor(time / 0.79);
  const age = time - beat * 0.79;
  const frequency = notes[beat % notes.length];
  const melody =
    Math.sin(time * Math.PI * 2 * frequency) * 0.031 +
    Math.sin(time * Math.PI * 4 * frequency) * 0.007;
  const envelope = Math.min(1, age * 160) * Math.exp(-age * 7);
  const cut = timing.scenes.find((start) => time >= start && time < start + 0.075);
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const noise =
    cut === undefined ? 0 : (seed / 2147483648 - 1) * Math.exp(-(time - cut) * 65) * 0.09;
  const fade = Math.min(1, (duration - time) / 0.48);
  samples.writeInt16LE(Math.round((melody * envelope + noise) * fade * 32767), index * 2);
}
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "s16le",
    "-ar",
    String(rate),
    "-ac",
    "1",
    "-i",
    "pipe:0",
    join(assets, "press.wav"),
  ],
  { input: samples },
);
