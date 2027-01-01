# Reusing common instructions in the browser

**First text appeared in a median of 15.0 seconds without reuse and 4.3 seconds with reuse on the 7 questions with a matching instruction prefix.** Across all 12 questions, including cold starts and unmatched prompts, the median changed from 15.0 to 5.6 seconds. Total solve time saved was 6.9%. The new version finished earlier on 8 of 12 questions.

The two builds produced the same 8,900 generated token IDs in the same order. This checks repeatability on previously tested questions. It does not establish accuracy on new problems.

The worker saves the model state after reading the fixed opening instructions. Before reusing a state it checks the model checkpoint, length and every token in that prefix. Different questions can share the same instructions. The question, working and answer are processed separately. The worker keeps at most four such states, each covering up to 256 tokens, and releases them on eviction or model disposal.

The worker skipped 1,809 of 11,969 input positions. A question can miss the draft cache and still match the submission instructions. A new session begins with an empty cache. The second pass still has to read the question and saved work. Reuse consumes extra memory while the model stays loaded.

## Time after model loading

| Measure | Control | New | Time saved |
|:---|---:|---:|---:|
| Median solve (s) | 138.3 | 122.1 | 11.7% |
| Median first text (s) | 15.0 | 5.6 | 62.8% |
| All solves (s) | 1,440.6 | 1,341.2 | 6.9% |
| Draft stage (s) | 850.9 | 789.4 | 7.2% |
| Submission stage (s) | 589.6 | 551.7 | 6.4% |
| Reading both prompts (s) | 765.7 | 657.4 | 14.1% |
| Generating both responses (s) | 674.7 | 683.6 | -1.3% |
| Reading submission prompts (s) | 582.0 | 543.6 | 6.6% |
| 24 linear blocks per position (ms) | 46.0 | 46.5 | -1.1% |
| 8 full attention blocks per position (ms) | 17.4 | 17.6 | -1.0% |

Draft and submission times split the work by solver stage. Reading and generation split that same work by activity. Input throughput below counts logical input, including positions reused. First text measures when the worker emitted nonblank text. Negative savings mean a slowdown.

| Throughput | Control | New |
|:---|---:|---:|
| Input tokens per second | 15.63 | 18.21 |
| Output tokens per second | 13.19 | 13.02 |

## Sustained use

| Group | Questions | Control seconds | New seconds | Time saved |
|:---|---:|---:|---:|---:|
| All pairs | 12 | 1,440.6 | 1,341.2 | 6.9% |
| Control first | 6 | 754.2 | 704.2 | 6.6% |
| New first | 6 | 686.4 | 637.1 | 7.2% |
| First three per session | 6 | 738.0 | 742.7 | -0.6% |
| Last three per session | 6 | 702.6 | 598.5 | 14.8% |

| Group | Build | Samples | After 1 (GiB) | After 6 (GiB) | Peak (GiB) |
|:---|---:|---:|---:|---:|---:|
| 1 | Control | 82 | 6.46 | 6.61 | 6.61 |
| 1 | New | 77 | 6.68 | 6.83 | 6.85 |
| 2 | Control | 75 | 6.83 | 6.95 | 6.95 |
| 2 | New | 70 | 6.45 | 6.57 | 6.57 |

These figures sum resident memory across the local test browser processes. Samples were taken after model load, about every ten seconds and at completion of each solve. They can count shared pages more than once and miss short peaks. They do not measure GPU memory directly. Six consecutive questions give limited evidence about longer sessions.

## Method

Twelve previously tested JEE Main physics questions ran in two groups of six, once per build. Group one ran the control first. Group two reversed that order. Each group used a fresh Chrome session per build. The same six questions ran in the same order within a group. Timing starts at dispatch and includes any recovery. Device load and temperature were uncontrolled. No timing outliers were removed.

Chrome on Apple Metal ran local model files and the step 30 checkpoint with H0, a 768-token draft and up to 96 submission tokens. Nine questions needed submission. Profiling was enabled for both builds. ONNX Runtime reported some operations on other providers. The worker timings include computation, transfers and scheduling. This comparison cannot separate those costs or predict gains on other hardware.

## Running the comparison

Both builds kept the recurrent and attention state on the GPU. Build the control from `web` using `VITE_PROFILE_4B=1 VITE_GPU_STATE_4B=1 VITE_GPU_KV_4B=1 npm run build`. Add `VITE_REUSE_4B=1` for the experimental version. Start a fresh browser for each setting. Compare generated IDs on the same requests. Check `harness.stages[].profile.reused` for skipped positions. Windows and sample positions in this profile count newly processed positions only. To recover the original position, add the number reused. Leave the flags unset for the default build. See the [earlier placement experiment](GPU_KV_2027_01_01.md).
