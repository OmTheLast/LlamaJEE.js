# Can the 4B model draw the motion while it solves?

The browser drew both projectile flights before the answers finished. One of those answers was wrong even though its curve was right. This is an early experiment on three selected 2025 JEE Main physics questions.

## Try a question

[Download the experimental branch](https://github.com/OmTheLast/LlamaJEE.js/archive/refs/heads/lab/equation-motion.zip), unzip it and run these commands from the extracted folder with Node.js 22.12 or later.

```sh
cd web
npm ci
npm run build
npm run preview
```

Open the printed address in desktop Chrome with WebGPU. Load **Laptop · 4B** (about 3.1 GB), select **Motion lab** beside the question box and type a question. To try the same response limit, choose 384 tokens in settings. The default is 768.

Here is an original example you can change.

> A stone is thrown vertically upwards at 14 m/s from the edge of a platform 9 m above the ground. Take g = 9.8 m/s². What maximum height above the ground does it reach?

The stone gains 10 m, bringing it to 19 m above the ground. Try changing the launch speed or the platform height. Select the peak to inspect the vertical velocity and acceleration.

![The original example at the peak, 19 metres above ground](../labs/equation-motion/live.png)

The screenshot comes from the first browser build that requested the equation first. This extra check is separate from the three exam questions.

## How it works

The model writes a numeric height function at the start of the same response. Once a complete equation arrives, JavaScript reads a small set of math expressions and derives vertical speed, acceleration, peak and return time. The [player](../labs/equation-motion/) follows those values while the model continues writing. The horizontal axis is time. When no height is given, zero represents the launch level.

The browser never executes generated code. It skips unsupported expressions and checks for conflicting gravity, unsupported forces and unexplained starting heights. These checks rely on wording and can miss errors. The player does not verify the final answer.

## What happened on 28 December 2026

I ran the trained Qwen3.5 4B step 30 model in Chrome 159 with WebGPU on Apple hardware. Each attempt used a typed question, automatic subject selection and a 384-token draft limit. I compared the motion and answers separately against independent calculations.

| Revised lab | First plot | Answer finished | Motion | Answer |
| --- | ---: | ---: | --- | --- |
| Throw from a moving boat | 30.4 s | 44.5 s | Correct vertical flight | Correct range |
| Angled launch | 26.8 s | 37.8 s | Correct peak | Incorrect energy loss |
| Motion through a viscous fluid | Skipped | 36.5 s | Correctly skipped | Missed buoyancy |

Times start at submission and exclude model loading. The first plot time records when the player appeared. The two flights matched the expected vertical speed, acceleration, peak and return to launch height within rounding.

### What changed between attempts

1. I paired the standard prompt with a version that added a request for a height equation in the working. All six drafts reached the limit. Neither prompt produced a usable flight when parsed afterward. Both scored 0/3 after answer recovery. Median response times were 133.7 and 147.6 seconds, including recovery.
2. I shortened the instructions and asked for the equation first. The browser drew one flight with an invented starting height. It missed the other because the parser could not read a sine in degrees. Two final values matched, including one reached through invalid reasoning.
3. I added checks against stated heights, requested a zero constant when no height was supplied and added support for numeric angles in degrees. The revised results are in the table. Both short prompts finished all three drafts without recovery.

These were 12 attempts on the same three development questions. Several changes happened together. The results show that a live animation is possible on this device. They cannot establish typical speed, accuracy or coverage on new questions. The next check is whether the answer agrees with quantities derived from the curve.

## Run the checks

From the web folder, with the preview still running, run the following in a second terminal. Adjust the address if the preview chose another port. The Chrome test uses a simulated response stream.

```sh
npm run check
node --test ../labs/equation-motion/motion.test.cjs
JEE_BROWSER_URL=http://127.0.0.1:4173/ node tests/motion_smoke.mjs
```
