# Reading four positions in one browser call

**Total solve time rose by 1.9% on 12 paired questions.** The four-position build finished earlier on 7 of 12. Median total time went from 110.5 to 105.3 seconds. Median time to first text went from 5.2 to 4.3 seconds. All 8,900 generated token IDs matched the single-position solver exactly. This is a timing comparison on previously tested questions.

The browser processed 10,032 input positions in 2,508 groups of four. The remaining prompt positions and the entire response used the regular decoder. Both versions kept recurrent state and attention caches on the GPU and reused identical instruction prefixes.

The prototype uses an extra 2.11 GiB of model files. Median model load from local files rose from 5.2 to 10.0 seconds. Loading is excluded from the solve timings below. Extra files are generated locally and are not included in the repository or standard build.

Reading took 14.8% less time. Writing took 18.2% longer even though the generation algorithm stayed the same. The two groups moved in opposite directions. The cause remains uncertain. Keep the single-position build for general use until a grouped design can avoid duplicating weights and reliably improve the full solve.

## Layer checks

The grouped graphs combine independent matrix operations across four positions and pass the updated attention state from each position to the next. The first and last prompt positions, cache boundaries and short tails remain single calls. No unknown future text is assumed.

Before the full comparison, four synthetic inputs went through one linear and one full attention block, each with empty and populated history. All 2,220,032 returned values matched serial execution. Across four cases, the median elapsed time per group of four fell by 32–47% after warmup. The first full export incorrectly treated changing state inputs like fixed adapter weights. A short comparison caught different output tokens. The corrected exporter checks every state connection. Both probe graphs then matched the earlier builds byte for byte and both short requests matched before timing began.

## Time after model loading

| Measure | Control | New | Time saved |
|:---|---:|---:|---:|
| Median solve (s) | 110.5 | 105.3 | 4.7% |
| Median first text (s) | 5.2 | 4.3 | 18.5% |
| All solves (s) | 1,202.5 | 1,225.0 | -1.9% |
| Draft stage (s) | 705.6 | 791.2 | -12.1% |
| Submission stage (s) | 496.9 | 433.7 | 12.7% |
| Reading both prompts (s) | 594.8 | 506.6 | 14.8% |
| Generating both responses (s) | 607.5 | 718.2 | -18.2% |
| Reading submission prompts (s) | 489.9 | 425.0 | 13.2% |
| 24 linear blocks per position (ms) | 41.7 | 41.6 | 0.2% |
| 8 full attention blocks per position (ms) | 16.1 | 16.2 | -1.0% |

Draft and submission times split the work by solver stage. Reading and generation split that same work by activity. Input throughput below counts logical input, including positions reused. First text measures when the worker emitted nonblank text. Negative savings mean a slowdown.

| Throughput | Control | New |
|:---|---:|---:|
| Input tokens per second | 20.12 | 23.63 |
| Output tokens per second | 14.65 | 12.39 |

## Sustained use

| Group | Questions | Control seconds | New seconds | Time saved |
|:---|---:|---:|---:|---:|
| All pairs | 12 | 1,202.5 | 1,225.0 | -1.9% |
| Control first | 6 | 569.5 | 717.7 | -26.0% |
| New first | 6 | 633.0 | 507.3 | 19.9% |
| First three per session | 6 | 624.3 | 699.5 | -12.0% |
| Last three per session | 6 | 578.2 | 525.5 | 9.1% |

| Group | Build | Samples | After 1 (GiB) | After 6 (GiB) | Peak (GiB) |
|:---|---:|---:|---:|---:|---:|
| 1 | Control | 64 | 6.71 | 6.84 | 6.84 |
| 1 | New | 78 | 8.74 | 8.88 | 8.88 |
| 2 | Control | 70 | 6.45 | 6.56 | 6.56 |
| 2 | New | 57 | 8.73 | 8.86 | 8.89 |

These figures sum resident memory across the local test browser processes. Samples were taken after model load, about every ten seconds and at completion of each solve. They can count shared pages more than once and miss short peaks. They do not measure GPU memory directly. Six consecutive questions give limited evidence about longer sessions.

## Method

Twelve previously tested JEE Main physics questions ran in two groups of six, once per build. Group one ran the control first. Group two reversed that order. Each group used a fresh Chrome session per build. The same six questions ran in the same order within a group. Timing starts at dispatch and includes any recovery. Device load and temperature were uncontrolled. No timing outliers were removed.

Chrome on Apple Metal ran local model files and the step 30 checkpoint with H0, a 768-token draft and up to 96 submission tokens. Nine questions needed submission. Profiling was enabled for both builds. ONNX Runtime reported some operations on other providers. The worker timings include computation, transfers and scheduling. This comparison cannot separate those costs or predict gains on other hardware.

## Running the comparison

See [local test instructions](../labs/grouped-input/experiment.md) and the [instruction reuse comparison](INSTRUCTION_CACHE_2027_01_01.md). The prototype remains separate because of the additional storage, memory and loading cost.
