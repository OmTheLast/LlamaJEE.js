<h1 align="center">LlamaJEE.js · Solving approaches</h1>

**Compare four ways to finish a JEE answer with the same model.**

[Try them in the browser](https://ompatnaik.com/llamajee/) · [Read the comparison](../research/HARNESS_COMPARISON_2026_11_06.md)

The browser runs on your device. For the command line, supply your own model runtime.

## Choose an approach

In **Settings**, change the approach and repeat the same question. The harness is the code that decides when to ask the model for more work. It only intervenes when the draft hits its output limit.

| Mode | What happens at the limit | Base | Step 30 |
|---|---|---:|---:|
| `direct` | Keep the draft as written. | 14/24 | 13/24 |
| `h0` | Ask for the final answer in the requested format. | 15/24 | 19/24 |
| `h1` | Continue the draft once, then ask for the answer. | 17/24 | 20/24 |
| `h2` | Identify the remaining task, try it once, then ask for the answer. | 16/24 | 19/24 |

Correct answers on **24 reused development questions** with Qwen3.5-4B running in MLX. Step 30 adds 30 training updates to the base model. H1 gained one answer over H0 on step 30. Browser settings differ, and correct answers can still have flawed working.

## Connect a runtime

From the repository root, use [the controller](controller.js) with a JavaScript module that exports your model’s `generate` function.

```js
import { runHarness } from './harnesses/controller.js';
import { generate } from './generation-adapter.mjs';

const result = await runHarness({
  mode: 'h1',
  question: {
    statement: 'What is 2 + 3?',
    options: { A: '4', B: '5' },
    response_type: 'single_select',
  },
  generate,
});
console.log(result.status, result.text, result.warnings);
```

Use the printed question and options only. Choose `single_select`, `multi_select` or `numeric`. Numeric questions can set `answer_format.require_integer` and `answer_format.max_decimal_places`. Pass images separately if your model supports them.

<details>
<summary>Implement generate and handle interruptions</summary>

- Read `stage`, `userText`, `assistantPrefix` and `images`. Apply the model’s chat template, then append the prefix as literal assistant text. Keep the same weights, `temperature: 0` and `enableThinking: false` throughout.
- Respect `maxTokens`, `deadlineMs` and the abort `signal`. Call `onToken(deltaText)` with each new piece. If supplied, use `onProgress` to report advancing input or output counts.
- Return `{ text, tokens, finishReason, inputTokens, seconds }` for the new output only. Use `stop` for a normal finish and `length` only for the token cap. Report timeouts, cancellations and loops separately.
- Pass `onEvent` to `runHarness` for stage and token updates. Check `workingText`, `terminalText`, `stages` and `warnings`. An interrupted run returns `blocked` or `cancelled` with available work. A `completed` run can still contain errors.

</details>

<details>
<summary>Reproduce the limits and understand the fallback</summary>

The native run allowed 4,096 draft tokens. H0 adds up to 96 tokens. H1 adds 512 for working and 96 for submission. H2 allows 96 for the task, 416 for working and 96 for submission. H1 and H2 process different amounts of input. H1 reads the draft again from text.

H2 requires a JSON object with exactly three unique fields, `established`, `remaining` and `next_task`. Each must be a nonempty string of at most 400 characters. The 16-word target is a prompt instruction. Invalid records or tasks named `unreadable` or `submit_supported_result` fall back to H0 with a warning.

The experiment reused saved drafts and H0 answers. Supply them as `initialDraft` and `initialH0` to replay that setup. Live runs generate a fresh draft and call H0 only when needed. String questions, custom `directPrompt` text and browser-specific final prompts differ from the measured setup.

The default direct deadline is 300 seconds. Only `direct` allows `directDeadlineMs` up to 600,000. Use `maxStageMs` to cap each stage. The [4B browser](../web/README.md#limits-and-stopping) uses `progressTimeout` and `prepareSubmission` to track inactivity and fit the prompt. Any omitted draft range appears in `promptBudget`.

</details>

## Verify it yourself

```sh
node --test harnesses/tests/*.test.js
python3 -m unittest discover -s harnesses/tests -p 'test_*.py'
```

The tests use simulated responses to check routing, interruptions and [answer formatting](native_answer_normalizer.py). They do not measure accuracy. To run your model, save the question object as JSON and supply your own module.

```sh
node harnesses/cli.js h1 question.json ./generation-adapter.mjs ./runs/attempt.json
```

The CLI saves progress and a final record locally. Keep these files private because they include prompts and outputs. Ctrl-C requests cancellation. Saved text does not restore model state.

[Prompts](prompts.js) · [Native results](native-results.json) · [Implementation differences](correspondence.json) · [Mac lab](../local_lab/README.md)
