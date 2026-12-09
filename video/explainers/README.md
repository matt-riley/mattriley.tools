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
