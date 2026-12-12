// Capture only changing frames. The commands stay still while Maya reads them.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const out = resolve(process.argv[2] || "video/out");
const timings = JSON.parse(readFileSync("video/explainers/timing.json", "utf8"));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const [slug, timing] of Object.entries(timings)) {
    if (process.argv[3] && process.argv[3] !== slug) continue;
    const dir = join(out, slug);
    execFileSync(process.execPath, ["video/explainers/compose.mjs", slug, dir]);
    await page.goto(pathToFileURL(join(dir, "index.html")).href);
    await page.evaluate(() => document.fonts.ready);
    const list = [];
    for (const [i, start] of timing.scenes.entries()) {
      const end = timing.scenes[i + 1] ?? timing.duration;
      const count = i === 2 ? 18 : 12;
      for (let frame = 0; frame <= count; frame++) {
        const time = start + frame / 15;
        const errors = await page.evaluate(
          ({ i, time }) => {
            document
              .querySelectorAll(".scene")
              .forEach((el, j) => (el.style.visibility = i === j ? "visible" : "hidden"));
            window.__timelines.explainer.seek(time);
            return [
              ...document.querySelectorAll("#scene-" + i + " .sheet > *,#scene-" + i + " .line"),
            ]
              .filter((el) => {
                const r = el.getBoundingClientRect();
                return (
                  r.bottom > 966 ||
                  r.top < 25 ||
                  r.right > 1890 ||
                  r.left < 25 ||
                  el.scrollWidth > el.clientWidth + 3
                );
              })
              .map((el) => [el.className, el.innerText, el.getBoundingClientRect().toJSON()]);
          },
          { i, time },
        );
        if (errors.length) throw Error(slug + " " + JSON.stringify(errors));
        const file = i + "-" + frame + ".jpg";
        await page.screenshot({ path: join(dir, file), quality: 96 });
        list.push("file " + file, "duration " + (frame === count ? end - time : 1 / 15));
        if (frame === count) console.log(slug, i, "OK");
      }
    }
    list.push("file 3-12.jpg");
    writeFileSync(join(dir, "frames.txt"), list.join("\n") + "\n");
    const ff = (args) =>
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { cwd: dir, stdio: "inherit" });
    execFileSync("magick", [join(dir, "0-12.jpg"), "-quality", "90", join(out, slug + ".webp")]);
    ff([
      "-f",
      "concat",
      "-i",
      "frames.txt",
      "-i",
      "assets/narration.mp3",
      "-i",
      "assets/press.wav",
      "-filter_complex",
      "[1:a][2:a]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.96[a]",
      "-map",
      "0:v",
      "-map",
      "[a]",
      "-vf",
      "fps=30,format=yuv420p",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "17",
      "-threads",
      "5",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-t",
      String(timing.duration),
      "-movflags",
      "+faststart",
      join(out, slug + ".mp4"),
    ]);
  }
} finally {
  await browser.close();
}
