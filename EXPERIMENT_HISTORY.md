# How these JEE experiments developed

This timeline documents **experiments**, not successive releases of a proven solver. The scores below came from different, small question sets. They should not be compared across rows as if they were one leaderboard. Original questions, answers, review traces, private references and local user interactions are not included in the Hub package.

The [progress graphs](charts/README.md) visualize checkpoint trajectories and the latest answer-versus-procedure tradeoff. The [original local 9B lab](local_lab/README.md) and [Transformers.js browser demo](web/README.md) are both available in this GitHub repository; they run different model sizes and runtimes.

On 120 reserved question images, the unchanged Qwen 4B scored **66/120** and original mixed step 30 **77/120**: 16 gains and five losses. Correct answers with sufficient working rose from **59 to 68**, while total procedure points stayed flat (**188/240 to 187/240**). Step 30 looped less often, but this does not establish better overall reasoning. All 240 conditions completed under the same native MLX H0 policy. This is a different condition from the browser comparison below; no new training or promotion occurred. [Completed comparison, graph and aggregate data](research/CONFIRMATION120_NATIVE_2026_12_03.md).

The [missed-question inventory comparison](research/ERRORS_AND_TRAINING_COVERAGE_2026_11_24.md) separates the full 120-family training package from the 30 families actually consumed by step 30. Subject balance held, but answer formats and topic coverage differed. Half of the 14 trained-model misses had a primary chapter represented in training; this does not establish why the questions were missed. The saved scores are unchanged.

On 24 fresh question texts in the same Chrome H0 harness, the unchanged Qwen 4B scored **12/24** and original mixed step 30 **10/24**. Correct answers with sufficient working were **9/24 and 8/24**. There were two losses and no gains; this does not support a training-improvement claim. These browser results are a different condition from the older native scores below. [Fresh browser comparison and graph](research/FRESH_BROWSER_COMPARISON_2026_11_22.md).

On the same 24 question texts with the same H0 submission rule, Qwen 4B step 30 scored 21/24 and LFM3-1.7B scored 18/24. Correct answers with sufficient working were 19/24 and 11/24. Keep Qwen step 30 as the main solver for now. LFM is a smaller candidate for devices that struggle with Qwen, but it returned fewer correct answers and fewer supported solutions on both sets. These results do not establish that step-30 training caused the advantage. [Matched results, new questions and browser measurement](research/MATCHED_TEXT_2026_11_07.md).

On the same 24 JEE question images, Qwen 4B answered 15 correctly before training, 19 after mixed training and 17 after training on full solutions alone. The mixed and solve-only adapters trained on the same 30 source problems. Their correct answers with sufficient working numbered 12 and 11, respectively. The mixed adapter remains the current checkpoint. [Training results and paired comparison](research/QWEN4B_SOLVE_ONLY_2026_11_08.md).

After 30 more training problems, the original mixed Qwen 4B went from 19/24 to 18/24 correct on the same JEE question images. The worked-solutions-only model stayed at 17/24, with correct answers backed by sufficient working rising from 10 to 12 on the paired review. Mixed step 30 remains the reference. [Four-checkpoint comparison](research/QWEN4B_TWO_RECIPES_STEP60_2026_11_08.md).

| Stage | What changed | What we learned |
|---|---|---|
| Training engineering smoke | Six optimizer updates on image-plus-text repair examples | LoRA updates, loss calculation, checkpointing and restart worked. This was not an accuracy test. |
| First controlled learning run | 30 training families and a mixture of representation, planning, execution, verification and full-solution tasks; 180 updates planned/completed | Step 60 was selected **within that experiment** after 11/12 validation answers versus 9/12 unchanged. On a separately held 29-item evaluation, both got 22/29; valid procedures were 18 adapted versus 19 unchanged under provisional review. Steps 120 and 180 degraded sharply. The step-60 selection did not become a general JEE improvement claim. Its weights are preserved locally, not included in this latest-series archive. |
| Paired Recipe02 task-mixture study | 60 training families, representation-heavy and solution-heavy arms | On a separate 36-item development slice, the base got 19, selected arm A got 19 and selected arm B got 20 strict answers. Neither met the predeclared 23/36 continuation threshold. Later checkpoints developed a very-short-output failure mode. The arms' supervised token exposure also differed, limiting causal attribution. Their weights are not included here. |
| Lower-learning-rate diagnostic | Reduced an earlier solution-heavy arm from `1e-5` to `5e-6` | The short-output failure was absent at step 90 on an 18-question fresh slice. One source/key mismatch was discovered after inference; on the 17 comparable items the base got 9 and the lower-rate arm 10. This is a provisional diagnostic, not an independently validated gain. Its weights are not included here. |
| Reliable01 latest-series run | 30 balanced source-reviewed families, uniform solver-facing targets, last-three-layer LoRA, constant `5e-6` | Checkpoints at steps 30, 60 and 90 stayed generation-stable but each tied the unchanged base at 7/12 strict answers on Validation01. Step 60 reached 18/24 procedure points versus 17/24 base, below the predeclared 21/24 tie threshold. **No checkpoint was promoted.** These three adapters are included here. |
| Reliable02 coverage study | Same 30 families, LoRA broadened from 3 to 16 final language layers | Step 60 reached 8/12 strict answers and two token caps, but procedure points fell to 14/24. The arm was stopped; its adapter is included here as a failed tradeoff. |
| Reliable02 data study | Narrow three-layer LoRA retained; training families expanded from 30 to 60 | Step 60 got 7/12 answers, 16/24 procedure points and five caps. The second pass was blocked; its adapter is included here. |
| 4B baseline and verifier diagnostics | Unchanged Qwen3.5-4B/9B were compared under completion control and three verification designs; no weights were trained | Forced commitment fixed formatting on reused development data. One-claim verification fixed caps and JSON mechanics, but chemistry facts remained unreliable. The 4B training program stays locked behind canary, procedure, cell, independent-confirmation and export gates. |
| First 4B curriculum tranche | 60 balanced train-reserved families were rendered as 180 linked atomic-check, method-plan and solve/commit views; no weights were trained | Seven reviewed candidate versions caught instruction/target contradictions, rejection bias, mismatched rationales, provenance leakage and generic plans before training. All views passed pinned 4B image/token/mask preparation; expert review and expansion toward 300 families remain. |
| 300-family 4B curriculum candidate | Twenty separately closed expansion batches raised the pool to 300 independent families and 900 linked views; no weights were trained | Seven defective or non-unique source records were rejected and replaced. The collective audit caught cross-batch method-label, numeric-normalization and unresolved-figure target defects, then passed all 900 image/hash/split/target/mask checks after repair. Expert review and a frozen release remain before training. |
| Machine-review fallback Batch01 | The first 12-family high-risk review batch was closed without claiming unavailable human certification; no weights were trained | Eleven original families were retained, one disputed physics family was quarantined, and a reviewed same-cell replacement restored the 300-family/900-view candidate. Target-changing uncertainty now causes quarantine and replacement. This closes one batch, not the whole review program. |
| Four-batch review group (02–05) | 48 families received 96 independent primary machine reviews and coordinator triage; no weights were trained | 36 provisionally supported and 12 held for source, explanation, disagreement or derivation follow-up. Review completion is not release approval. [Full aggregate report](research/REVIEW_GROUP01_2026_09_29.md). |

The unchanged, pinned Qwen3.5-9B base is currently the default in the local JEE interaction lab. It is already hosted upstream; this archive does not redistribute it. The five included adapters let readers reproduce the **latest controlled series**, not a final model choice. The next learning question is whether reviewed atomic→composition→full-solve training views improve procedure and answer delivery while preserving the unchanged4B baseline. The [safety contract](research/TRAINING_SAFETY_GATES_V1.md) requires a new independent evaluation before any solver promotion.

The protected Eval01 and reserved 2026 questions were not used to rescue a failed latest-series checkpoint. Development sets have been reused, so apparent gains on them are not independent evidence. Model-assisted/coordinator procedure ratings and source answers still have review limits.

## 5 October 2026 — Screened escalation and review Batch06–09

Sol reviewed twelve user-confirmed holds: six review issues resolved, six remain for scientific/source/target follow-up. The next four batches produced 30 provisionally supported families and 18 holds from 48 families and 96 primary reviews. The candidate stays 300 families/900 views, unreleased; no weights changed. There are 192 families still unreviewed, plus the repair queue. [Aggregate report](research/SOL_AND_REVIEW_GROUP02_2026_10_05.md). Future Sol use requires case-specific user confirmation.


## 16 October 2026 — Review Batch10–13

48 families reviewed: 30 provisionally supported, 18 held. 156/300 have review evidence; 144 remain. No training or weights changed. [Aggregate report](research/REVIEW_GROUP03_2026_10_16.md).


## 16 October 2026 — Review Batch14–17

48 families reviewed: 18 provisionally supported, 30 held. 204/300 have review evidence; 96 remain. No training or weights changed. [Aggregate report](research/REVIEW_GROUP04_2026_10_16.md).


## 18 October2026 — Training-question inventory

Created a private300-family/900-view inventory with separate question/exercise counts, batch comparisons and source links.242option-based/58numeric; difficulty300unrated. No training. [Aggregate inventory report](research/QUESTION_INVENTORY_2026_10_18.md).


## 19 October 2026 — Review Batch18–21

48 families reviewed: 16 provisionally supported,32 held. 252/300 have review evidence; 48 remain. No training or weights changed. [Aggregate report](research/REVIEW_GROUP05_2026_10_19.md).


## 19 October 2026 — Review Batch22–25

48 families reviewed: 10 provisionally supported, 38 held. 300/300 have review dispositions; repairs and release checks remain. No training or weights changed. [Aggregate report](research/REVIEW_GROUP06_2026_10_19.md).


## 19 October 2026 — First teaching-repair batch

12 families retained and 36 exercises rebuilt;11 completed repair checks and 1 residual source-clearance issue.83 target-repair families remain unbuilt. No training. [Report](research/TEACHING_REPAIR_BATCH01_2026_10_19.md).


## 19 October 2026 — All teaching repairs staged

The complete 95-family repair queue was reworked in eight batches: 285 exercises, 83 families with repair checks complete and 12 with remaining clearance. No questions were discarded. The combined pool now has 241 provisionally supported families; 59 remain excluded. No training, loss or accuracy measurement occurred. [Aggregate report](research/TEACHING_REPAIR_COMPLETE_2026_10_19.md).


## 30 October 2026 — Balanced 4B pilot frozen

Selected 120 distinct source-problem families and 360 related exercises, with 40 families per subject and 60 per exam. All 32 independent audit checks and 360 processor checks passed. Ten additional input/source issues and five defective verification targets were excluded; the first failed selection and original archive remain saved. This is a data milestone, with no new training or accuracy result. [Report and percentage graphs](research/PILOT120_DATASET_2026_10_30.md).

## 3 November 2026 — One 4B update restored and exported

Two fresh executions of the same family update reached identical step-one state. CPU ONNX and desktop Chrome reproduced its effect on full-vocabulary output scores for a synthetic text input and a fixed image at matched precision. The 120-family learning run has taken zero updates. A 24-question matched control and an independent 120-family confirmation set are still required. [Engineering report](research/PILOT120_ENGINEERING_2026_11_03.md).

## 3 November 2026 — First 4B learning block paused after 30 updates

On 24 reused development problems, final answers rose from 15 to 19 correct. The method score rose from 34 to 37 out of 48. Repetitive replies rose from 7 to 10, and usable answer formats fell from 24 to 23. All ten protected answers remained correct. The project retained the checkpoint for diagnosis and reserved the independent 120-problem test. [Full paired comparison](research/PILOT120_FIRST_BLOCK_2026_11_03.md).

## 3 November 2026 — Testing a repetition warning on both 4B models

On 48 saved responses, a fixed passage-matching rule detected 3 of 7 reviewed loops on the unchanged model and 6 of 10 after 30 training updates. It could interrupt correct solutions because repeating an equation sometimes helps repair an earlier mistake. [4B diagnostic results](research/PILOT120_DIAGNOSTICS_2026_11_03.md).

## 3 November 2026 — Testing option submission with two fixed models

With the existing drafts and a type-specific submission instruction, the unchanged model still scored 15/24 and step 30 scored 20/24. This is separate from the original 15/24 versus 19/24 training comparison. A source check found one different question disclosed the number of correct choices to both models. [Submission test and source audit](research/PILOT120_DIAGNOSTICS_2026_11_03.md).

## 3 November 2026 — Live looping and input-format checks

A prompt to stop after decisive work failed on the four questions selected for repetition. A separate rerun using the printed multiple-select instructions cost both models a point on a question they had solved with a single-choice hint. The training run remains paused. [Diagnostic experiments and next step](research/PILOT120_DIAGNOSTICS_2026_11_03.md).

## 4 November 2026 — Corrected-input ablation on the fixed 4B models

Corrected one multiple-select rule and two numerical precision rules using the printed papers. On the same 24 development questions, the original submission instruction gave 15 correct for the base and 18 for step 30. With the type-specific submission instruction, the scores were 15 and 19, with four trained gains and no losses. The base supplied more correct answers in its first response, 14 versus 13, so the trained model depended more on the submission pass. Correct answers with sufficient working tied at 12/24, while repetitive responses rose from 8 to 11. Eight new inference calls completed the comparison, with other exact-condition outputs reused and checked. No further training ran, and the independent 120-question test remains reserved. [Ablation report](research/PILOT120_ABLATION_2026_11_04.md).


## 6 November 2026 — Model and harness development

Model training and the surrounding answering harness are being developed separately. Detailed development plans are kept internally.


## 6 November 2026 — Original 4B step-30 adapter published

Published the exact experimental 4B step-30 adapter with a dedicated MLX loader, pinned base identity and file checksums. The corrected development result remains 15/24 base versus 19/24 step 30, with 12 sufficiently justified correct answers each and more repetition at step 30. Adapter integrity and actual native loading were verified. This upload is an MLX artifact, not a browser deployment. [Checkpoint and loading instructions](adapters/qwen35-4b-pilot120-step030/).


## 6 November 2026 — Bounded harness comparison completed

On the same 24 reused development questions, a bounded continuation changed the unchanged 4B score from 15 to 17 and step 30 from 19 to 20. A more structured recovery scored 16 and 19. The supported gain was one shared maths problem; two other base answer gains still had faulty chemistry explanations. No previously correct answers were lost, but some final formats worsened. No further training ran. A separate short-task Chrome check used the actual 4B and step-30 factors without an inference API; full-question browser performance remains unproven. Detailed plans and review evidence remain internal.


## 6 November 2026 — Implemented harnesses and their history published

Published the original harness entry points, portable H0/H1/H2 controller, exact tested instructions, historical submission normalizer and aggregate results. The report links each method change to its own measured conditions, including rejected loop controls. Fourteen controller tests, four normalizer tests and a synthetic CLI check passed. No training or new accuracy measurement occurred in this publication step. [Methods and code](harnesses/) · [Full comparison and chronology](research/HARNESS_COMPARISON_2026_11_06.md).


## 6 November 2026 — 4B step 30 published for native and browser use

Published the exact native step-30 adapter and a separate 3.08 GB browser text package on Hugging Face. All 183 payload files across both releases were downloaded publicly and checked by hash. The browser interface now offers 4B base/step 30 and original, final-answer recovery, plain continuation and targeted recovery choices. The older model options remain available. Local Chrome checks used one model load across modes, confirmed adapter activation, exercised both recovery paths and cancellation, and retained malformed final formats as review warnings. Public-site verification is recorded separately. [Native artifact](https://huggingface.co/OmTheLast/LlamaJEE-4B-MLX-Step30) · [Browser artifact](https://huggingface.co/OmTheLast/LlamaJEE-4B-ONNX-WebGPU) · [Use the solver](https://ompatnaik.com/llamajee/).


## 6 November 2026 — Public 4B execution verified with positive and negative results

The actual public website ran the pinned step-30 package on one original elementary physics question. The normal 768-token configuration returned 24 m correctly in 359 tokens and 67.4 seconds. An artificial 128-token cap instead produced the wrong 12; the interface retained it and flagged both the answer-format problem and a narrow calculation disagreement. Both runs used identical weights, so this comparison is not a new training-collapse or training-repair result. The first cold load exceeded ten minutes; the later 297.6-second partial-cache and 2.263-second warm-cache loads do not establish cold performance. Cancellation and desktop mobile-layout checks passed; phone inference and browser JEE accuracy remain unmeasured. The cached run's incorrect network-request assertion was documented without rerunning the model. [Full release and verification report](research/STEP30_BROWSER_RELEASE_2026_11_06.md).


## 6 November 2026 — Unchanged LFM3 models compared with existing harnesses

Completed 270 local calls for three unchanged models and four policies on the same 24 source-reviewed text questions. Final-channel scores for Direct/H0/H1/H2 were 5/18/15/16 for LFM3 text, 1/7/8/7 for VL, and 1/2/2/1 for Omni, all out of 24. The original wire-text scoring is also retained; a source-based thinking-channel clarification was recorded after run start but before grading. Omni had many format failures, and selected correct labels did not always have valid supporting work. One technical timeout was preserved and recovered with identical settings; no completed answer was rerun for score. Model hashes were unchanged. No training, image/audio test or browser integration occurred. [Report and limitations](research/LFM3_PILOT24_2026_11_06.md).


## 22 November 2026 — Fresh balanced browser comparison

The base and original mixed step 30 answered the same 24 questions in Chrome using frozen H0 settings. Correct answers were 12/24 versus 10/24; correct answers with sufficient working were 9/24 versus 8/24. Both were correct on 10, only the base on 2, only step 30 on 0, and neither on 12. Repetition flags were 2 versus 4; both hit the direct output limit on 16. All 48 solves and 80 generation calls completed. The separate 120-question confirmation and 2026 remain unevaluated. Source-paper overlap and review/runtime limits are disclosed. No new training, model promotion or website change. [Full report and graph](research/FRESH_BROWSER_COMPARISON_2026_11_22.md) · [Aggregate data](research/FRESH_BROWSER_COMPARISON_2026_11_22.json).


## 24 November 2026 — Missed questions and actual training coverage

Compared saved results with the original training graph and committed training records. Step 30 consumed 30 families and 90 related exercises, versus 120 families in the prepared package. Source formats were 19 single-choice, four multiple-choice, six numerical and one matching problem. The 24-question test had eight of each first three formats. All four Advanced Mathematics questions were shared misses. Failure types and primary-chapter matches are descriptive diagnostics, not a causal explanation or a new accuracy measurement. [Report and composition chart](research/ERRORS_AND_TRAINING_COVERAGE_2026_11_24.md).
