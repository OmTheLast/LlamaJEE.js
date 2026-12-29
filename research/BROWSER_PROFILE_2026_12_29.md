# 4B browser inference profile

**The solver spent 95.63% of its time in the 32 decoder sessions.** It processes one position at a time, even when the whole prompt is available. The browser spent 40.52% of total time just reading the second prompt after capped drafts. The two percentages overlap because reading the prompt uses the decoder.

12 previously tested JEE Main 2025 physics questions ran in Chrome 159.0.8154.113 on Apple Metal WebGPU with the step 30 model, H0, a 768-token draft limit and up to 96 submission tokens. 12 of 12 replays matched the saved stage inputs, generated token IDs and response text exactly. This checks reproducibility on the sample. It does not measure new accuracy.

- Total solve time was 37.37 minutes. Median time was 207.0 seconds per question.
- The worker first emitted nonblank text after a median of 23.4 seconds. This excludes initial model loading and page painting.
- 9 drafts reached the limit. Each extra pass took 102.2 seconds on average, of which 100.9 seconds went into reading.
- Loading the model from local files took 5.2 and 5.4 seconds in separate sessions. Load time is excluded below. Some files, including embeddings, load during the solve.

## Where the student waits

| Phase | Tokens | Seconds | Share | Tokens/s |
|:---|---:|---:|---:|---:|
| Read the initial prompt | 3,090 | 286.1 | 12.76% | 10.80 |
| Generate the draft | 8,804 | 1,035.8 | 46.20% | 8.50 |
| Read the submission prompt and draft | 8,879 | 908.5 | 40.52% | 9.77 |
| Generate the submission | 96 | 11.4 | 0.51% | 8.44 |
| Initialization and remaining time | – | 0.2 | <0.01% | – |

Reading took 53.29% of total solve time, counting both prompts. Reading covers the decoder work for each input position. Generation starts with the first output projection. It includes the stop token if present. The first output uses the final input position, so each completed stage has one fewer decoder pass than its combined input and output token count.

## Where the engine spends the same time

| Operation | Seconds | Share |
|:---|---:|---:|
| Linear attention blocks (24) | 1,490.6 | 66.49% |
| Full attention blocks (8) | 653.4 | 29.15% |
| Output projection (16 shards) | 91.4 | 4.08% |
| Embeddings, rotation and tensor setup | 1.5 | 0.07% |
| Read scores with getData | 0.1 | <0.01% |
| Find the maximum in JavaScript | 2.2 | 0.10% |
| Decode token IDs to text | 1.0 | 0.04% |
| Report progress and stream text | 0.2 | <0.01% |
| Remaining time inside token loop | 1.4 | 0.06% |
| Initialization and remaining time | 0.2 | <0.01% |

Across 21 stages the model made 20,848 decoder passes, or 667,136 decoder session calls. It also made 142,400 output shard calls. The worker waited 102.84 ms per decoder pass on average. The output projection took 10.27 ms per generated token. JavaScript took 0.25 ms to choose the best token.

## How context length affects each pass

The eight full attention blocks took 20.13 ms per position in the first 128 positions and 43.26 ms around positions 897–1024. Linear attention changed much less over the same ranges.

Each row pools available positions from the start of a stage. The two time columns show the sum over all blocks of that type per position. Later rows include fewer stages.

| Positions | Stages reaching range | Positions measured | Linear ms | Full ms |
|:---|---:|---:|---:|---:|
| 1–128 | 21 | 2688 | 70.07 | 20.13 |
| 129–256 | 21 | 2688 | 71.14 | 23.12 |
| 257–384 | 21 | 2688 | 71.10 | 26.68 |
| 385–512 | 21 | 2688 | 71.10 | 29.76 |
| 513–640 | 21 | 2688 | 71.24 | 33.43 |
| 641–768 | 21 | 2688 | 71.89 | 36.77 |
| 769–896 | 21 | 2570 | 73.01 | 40.24 |
| 897–1024 | 19 | 1965 | 72.95 | 43.26 |
| 1025–1152 | 5 | 185 | 70.61 | 45.14 |

## What to test next

First test keeping the recurrent state on the GPU between calls, with the same weights, prompts, math and token limits. Verify the actual placement, measure complete solves and require identical token IDs in every stage. The state and convolution tensors together contain 51 MiB of float32 values across 24 linear blocks per position. This describes tensor size only. Sampled hidden states, attention caches, recurrent state and output scores were CPU tensors. The profile cannot tell how many bytes were copied or what fraction of session time was transfer, synchronization or computation.

Also consider processing known input tokens in chunks. The submission prompt changes the opening instructions, so the two stages share only three leading tokens on all nine archived recoveries. Continuing from the old decoder state would change the input. Simply reusing a matching prefix would save very little.

## Method and limits

Two questions per topic group were selected using a fixed seed, with ten choice questions and two numerical questions. Nine of twelve needed a second pass, matching the earlier rate of 90 out of 120. No grades were used to choose questions. Each ran once, serially, with a fresh Chrome session every six questions. Time shares use pooled elapsed time. Device load can vary between runs. The sample is too small for device-wide performance claims.

The optional profiler measures elapsed worker time around existing operations. Session waits include runtime and scheduling costs. ONNX Runtime warned that some operations used another provider. No GPU fence or extra tensor read was inserted. A small getData time does not imply that earlier transfers were free. The normal production build matched the archived build byte for byte with the same model root.

To collect a profile, build from `web` with `VITE_PROFILE_4B=1 npm run build`. Run a 4B solve and inspect `harness.stages[].profile` in the worker completion message. Timing fields ending in `Ms` use milliseconds. Build without the flag to omit profiling.
