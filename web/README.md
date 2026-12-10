<h1 align="center">LlamaJEE.js · Browser solver</h1>

**Paste a JEE question and see the answer and working on your device.**

[Open the solver](https://ompatnaik.com/llamajee/) · [Alternate address](https://llamajee.ompatnaik.com/)

Desktop Chrome or Edge with WebGPU · no API key · chats stay in this browser · phone support untested.

## Try a question

In **Settings**, choose a model. Select **Download and load**, then paste the full question with any options. Each message starts a fresh problem, so include any details you need from an earlier chat.

| Question | Model and download |
|---|---|
| Text | **4B** unchanged base or trained step 30 · up to 3.1 GB |
| Text or image | **9B** base or five saved versions · up to 5.7 GB plus 1.84 GB for images |
| Smaller download with image support | **0.8B** demo · about 850 MB |

Try “A particle starts from rest and accelerates at 2 m/s² for 3 seconds. How far does it travel?” You can check the result against **9 metres**. Check the reasoning too. The app catches some format errors but can miss wrong answers.

## Limits and stopping

The default **H0** approach asks the same model for a final answer if the draft runs out of space. In **Settings**, choose **Original** for one response, **H1** to continue the draft once, or **H2** to identify and try the remaining task. Switching approaches needs no new download.

On 4B, the page counts tokens (pieces of text) as it reads and writes. Each stage stops after two minutes without progress. **Stop generation** keeps the model loaded. **Release model from memory** ends the worker, including a stuck download.

<details>
<summary>What happens when a response runs long?</summary>

Choose 128, 384, 768 (default) or 1,280 output tokens. H0 allows 96 more for the answer. H1 adds up to 512 before that answer. H2 splits those 512 between a task description (96) and more work (416). If the description fails validation, H2 falls back to H0.

Each 4B stage allows 1,536 input tokens including instructions and formatting. If the final prompt is too long, the app can omit the middle of the draft and shows a notice. The full working stays visible. A question that cannot fit still stops the run.

Automatic answer format allows words, equations and coordinates. Selecting a number or option requires that format. Repetition, cancellation, timeouts and oversized inputs can leave an incomplete response. Only a token limit triggers recovery.

Original mode on 9B and 0.8B has a ten-minute limit. The 9B input limit is 1,536 tokens. A GPU operation may finish before cancellation takes effect.

</details>

<details>
<summary>Compare model files and memory needs</summary>

The browser may cache model files. Running a model needs more memory than its download size. The 9B image reader fits images into 384 × 384 pixels, so crop around small labels. The 4B test image reader only supported a fixed 64 × 64 sample and is disabled.

- [4B package](https://huggingface.co/OmTheLast/LlamaJEE-4B-ONNX-WebGPU) · [pinned revision](qwen4b-config.js). Step 30 adds learned changes called an adapter. Switching to base removes their effect. The loader checks all 18 adapter files.
- [9B archive](https://huggingface.co/OmTheLast/LlamaJEE-9B-ONNX-WebGPU) · [pinned revision](archive-config.js). Compare steps 30, 60 and 90, or the two step-60 versions trained with more layers or more questions.
- [0.8B demo](https://huggingface.co/onnx-community/Qwen3.5-0.8B-ONNX) · [pinned revision](harness.js). This runs directly in Transformers.js.

The larger models use Transformers.js to split text into tokens and custom ONNX Runtime WebGPU code to generate answers. They keep the compressed weights and adapters separate. Results from the Mac runtime can differ.

</details>

## Verify it yourself

From the repository root, install the web dependencies and run the checks with Node.js and npm.

```sh
cd web
npm ci
npm run check    # Test the solver controls and answer handling
npm run build    # Write the static site to dist/
npm run dev      # Start a local development server
```

The checks and build run without model weights. Add `?preview` to the development URL to see labelled sample chats without downloading a model. Production builds omit the samples.

[Solving approaches](../harnesses/README.md) · [Chrome timing tests](../research/BROWSER_PROGRESS_2026_11_16.md) · [Final-answer tests](../research/BROWSER_ANSWER_ROOM_2026_11_18.md)
