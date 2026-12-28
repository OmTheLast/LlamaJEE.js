# From height equations to motion in the browser

28 December 2026 · Standalone experiment

**Watch two balls pass each other, then check the time, height and velocity against the equations.** The browser calculates every position locally. The experiment runs offline without loading another model.

[Download the experiment branch](https://github.com/OmTheLast/LlamaJEE.js/archive/refs/heads/lab/equation-motion.zip), unzip it and open `labs/equation-motion/index.html` in Chrome. Select **Equal height** to stop both balls at 18.75 m. Try **Faster second launch** and compare the crossing times.

![The first ball reaches its peak at 20 metres as the second rises past 15 metres. Two coloured curves show the flights over time.](../labs/equation-motion/preview.png)

## Why the balls cross

The example uses upward velocity of 20 m/s, downward acceleration of 10 m/s² and a one-second delay. Each ball starts from ground level.

```text
y1(t) = 20t - 5t²
y2(t) = 20(t-1) - 5(t-1)², t >= 1
```

Subtract the second height from the first during the shared flight. The difference is 25 − 10t metres. It reaches zero at 2.5 seconds. Ball A is falling at 5 m/s and ball B is rising at 5 m/s. The tracks are separated on screen so both balls stay visible.

The [parser](../labs/equation-motion/motion.js) accepts one or two standalone height equations. It reads decimal numbers, time, parentheses, addition, subtraction, multiplication and squares. It reduces each expression to a quadratic and calculates the peak, landing and any isolated crossings during flight. The [player](../labs/equation-motion/viewer.js) uses those same coefficients for the moving points and the curves.

Use metres, seconds and constant downward acceleration. Each path ends at ground level. If a launch starts later, include its time restriction on the same line. The parser ignores surrounding prose. It cannot decide whether a symbol means height, recover a missing condition or check whether a draft equation solves the original problem.

## What the solver already writes

I checked the first drafts from two earlier Qwen3.5-4B step 30 runs with the standard solver. Neither set contained a standalone height function in the supported form.

| Reused development sample | Drafts | Contained an equals sign | Accepted scenes |
|---|---:|---:|---:|
| [Native, checked text](READER_COMPARISON_2026_12_12.md) | 24 | 22 | 0 |
| [Browser, text](FRESH_BROWSER_COMPARISON_2026_11_22.md) | 24 | 23 | 0 |

These were different sets of questions across maths, physics and chemistry. Neither was built to test vertical motion. The counts measure format coverage on those drafts. They tell us little about recognition on suitable physics problems. The examples above were written for the player. No new model responses were generated. The deployed solver is unchanged.

## Reproduce the checks

Run these commands from the repository root. The browser check uses Chrome and the test dependency in the web project. Opening the demo itself needs no installation.

```sh
node --test labs/equation-motion/motion.test.cjs
npm ci --prefix web
node labs/equation-motion/browser.mjs
```

Seven test groups passed, including a sweep of 100 launch speeds. An offline Chrome run checked the four examples, playback, seeking, invalid input and widths of 320, 390, 960 and 1370 pixels. The page made no network requests. The narrow layouts were checked in desktop Chrome.

The original drafts stay private. To measure coverage on your own sample, pass a JSON array of strings to the [counter](../labs/equation-motion/coverage.cjs). This example returns one accepted scene in two drafts.

```sh
printf '%s' '["y(t)=20t-5t^2","x=2"]' | node labs/equation-motion/coverage.cjs
```
