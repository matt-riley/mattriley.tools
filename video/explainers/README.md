# Tool explainers

Each Homebrew tool has a 16:9 HyperFrames composition with Maya narration and English WebVTT captions. The art direction follows the Zine System video prompt in the brand guide. The films use worked command examples and a still from the [Hopt README demo](https://github.com/matt-riley/hopcli#demo).

`stories.json` holds the script and scene copy. The original Maya recordings live in `narration/`. For each tool, `timing.json` holds the narration length, film length, and four scene start times in seconds. If the narration changes, update the timings and English captions alongside it.

From the site root, with the site's dependencies and FFmpeg installed:

```sh
node video/explainers/compose.mjs agit /tmp/agit-explainer
npx hyperframes@0.10.29 preview /tmp/agit-explainer
npx hyperframes@0.10.29 check /tmp/agit-explainer
npx hyperframes@0.10.29 render /tmp/agit-explainer -o /tmp/agit.mp4 --fps 30
```

The site serves the MP4, WebP poster and WebVTT captions from `public/explainers`. Keep the video at 16:9 with a web-compatible H.264/AAC encode and a fast-start MP4 header.

## Hacker and Workshop edition

Run `node video/explainers/render.mjs /tmp/pressure-films` from the repository root to render the full set, or append one tool slug. Use the installed Playwright Chromium browser, FFmpeg with libx264 and ImageMagick. This renderer steps the GSAP timeline at 15 poses per second during transitions and holds each settled command for narration. It exports 30 fps MP4s with Maya’s recording, the generated backing track and a matching WebP cover. Review those before copying the MP4 and WebP files to `public/explainers/`. The site chapter buttons read the same scene boundaries.

The generated engraving sheet in `src/assets/instruments.png` uses a three-by-three grid keyed by `src/data/instruments.json`. Preserve Panda’s black-and-white cat markings by printing that illustration on white paper. The oak on the front page is a separate landscape engraving. Both originals were generated for this site using a brief for black ink botanical and mechanical etchings on white stock.
