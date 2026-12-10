# Where the solver went wrong

**A correct final answer can hide a bad method.** The 9B model trained across 16 layers got one more answer right on 12 questions. Its working score fell from 17 to 14 out of 24.

| What happened | What to check |
|---|---|
| A score rose on familiar questions, then stalled on new ones. | [Compare checkpoints on a separate set.](TRAINING_RETROSPECTIVE.md) |
| The model calculated the right value but never submitted it. | [Check the answer format and the token limit.](research/PILOT120_ABLATION_2026_11_04.md) |
| A source image, key or explanation looked wrong. | [Read the original question and check the calculation.](research/TEACHING_REPAIR_COMPLETE_2026_10_19.md) |
| The Mac and browser gave different scores. | [Compare the inputs and settings for each test.](EXPERIMENT_HISTORY.md) |

<details>
<summary>Early training and browser failures</summary>

| Issue | What we observed | What we can conclude now |
|---|---|---|
| **Source and answer quality** | One archived answer key did not match the actual displayed expression. Other questions needed careful reading of diagrams, units, options, alternatives and physics/chemistry sign conventions. | A key match alone is not sufficient for a reliable training or evaluation example. Source crops and independent solutions need review before a problem is admitted. The mismatched item was reported separately instead of quietly rescoring the original test. |
| **Training examples were few and varied** | A question family can yield several exercises but remains one independent source problem. Early pilots had only a handful of families; later experiments used 30 or 60. | Hundreds of derived task views do not equal hundreds of independent problems. We group related versions to keep them on one side of train/evaluation splits. |
| **Validation gain failed to generalize** | The first controlled adapter scored 11/12 versus 9/12 unchanged on checkpoint-selection validation, then tied 22/29 on a separate evaluation. | Selection-set improvement is a lead to investigate, not evidence of a generally better JEE solver. [Timeline](EXPERIMENT_HISTORY.md) |
| **More updates could damage output** | In the first learning and Recipe02 studies, later checkpoints often gave very short, incomplete answers. | We need early stopping and output-quality checks. Lowering the learning rate removed that particular short-output mode in a later diagnostic, but did not establish broad answer gains. [Checkpoint chart](charts/training_trajectories.png) |
| **Correct answers can contain invalid working** | The 16-layer arm got 8/12 strict answers versus 7/12 unchanged on reused Validation01, while procedure points fell to 14/24 versus 17/24. | We must score method and calculation as well as the final answer. More adapted layers alone are not the current recipe. [Tradeoff chart](charts/latest_tradeoffs.png) |
| **Repeated steps** | The 16-layer adapter repeated a step in an ionization problem until it ran out of tokens. | One example cannot identify the cause. A comparison with the unchanged model would test whether the adapter contributed. |
| **Graph and decomposition benefits remain unproved** | A forced decomposition prompt lost to direct answering on an initial 18-question pilot, and the later training did not isolate graph use as its only changed factor. | Concept/method links are useful structure for authoring and a future harness, but we cannot claim that a knowledge graph has improved 9B solving accuracy. |
| **Local and browser deployment are different experiments** | The local lab runs pinned MLX 9B with optional adapters and saves attempts. The first browser demo used 0.8B ONNX in WebGPU. A browser smoke gave a fluent but wrong simple calculation on one run. | A working browser demo is not proof that the trained 9B runs in browsers or that either model is scientifically reliable. The browser harness has a narrow independent check, not a general verifier. |
| **Adapter conversion and browser export are separate gates** | The MLX LoRA delta mapped exactly to PEFT and ran on upstream BF16 with matching prompts/tokens/top-one next tokens on synthetic text/image fixtures. The tested version of Optimum does not register Qwen3.5 export, while Transformers.js has runtime support but no public Qwen3.5 conversion script. | The learned update is portable to standard PEFT, but no 9B Transformers.js model was produced. A community ONNX base cannot by itself deploy our trained weights. [Full result](research/EXPORT09B01_STAGE_B_RESULT.md) |
| **A verifier can rationalize the answer it is shown** | On three reused Chemistry Advanced failures, a verifier given the bad draft retained all three wrong4B proposals. The9B changed one to the correct label, but its decisive chemistry explanation was invalid. | A second fluent answer is not an oracle. Keep high-risk checks independent of the selected answer and score scientific procedure separately from the option label. [Diagnostic](research/VERIFICATION_DIAGNOSTICS_RESULT.md) |
| **Short checks can still be wrong** | All 24 single-claim checks finished in the expected format. Only 1/12 decisive chemistry claims for 4B and 3/12 for 9B passed review. | Check completion and scientific accuracy separately. |
| **A tuned4B must earn deployment** | Earlier9B adapters sometimes regressed despite lower training loss. The new 4B baseline has ten preservation canaries, but no Chemistry Advanced canary because the raw4B solved0/4 in that cell. | Keep the immutable base deployable, stop on any canary/procedure/cell/output regression, and require fresh 120-family confirmation plus export parity. [Safety gates](research/TRAINING_SAFETY_GATES_V1.md) |
| **Individual batch passes can miss a repeated semantic defect** | After 20 batches passed their local schema and processor checks, the collective scan still found seven solve targets that claimed a figure was unavailable while committing an answer. | Run aggregate semantic audits in addition to per-batch checks. The affected images were solved and batches rebuilt; unresolved-figure prose is now a release-blocking check. [300-family milestone](research/CURRICULUM_300_FAMILY_MILESTONE.md) |
| **Automated review has limits** | A convention dispute stayed open. One additional review failed and a text-only review ran out of tokens twice. | Hold cases that could change the answer. Require a complete derivation to settle any exception. [Review results](research/MACHINE_REVIEW_BATCH01_RESULT.md) |
| **Operating and recovery limits** | A directly opened `file://` lab page could not reach a stopped local server. Training can be interrupted by a shutdown. | The local lab must run through its loopback server; training saves durable per-update recovery state. A local checkpoint is not an off-device backup. |

</details>

<details>
<summary>September–November 2026 · Checks and corrections by date</summary>

### Four-batch review: reviewers also need verification

The September 29 review group separated candidate defects, source defects and reviewer errors. A correct final answer can accompany a wrong intermediate inequality or arithmetic explanation. Two correct calculations can also rely on different chemical-product assumptions. Preserve raw reviews, check the source, and keep unresolved families excluded rather than selecting an answer by majority vote. Review-complete and training-release-ready must be separate states. See the [aggregate result](research/REVIEW_GROUP01_2026_09_29.md).

### 5 October 2026 — Correct answers can hide faulty proofs

The checks found misread symbols, missing steps and unstated approximations. An independent review challenged an answer both earlier reviews accepted. Corrections require fresh checks across every linked exercise. [Review results](research/REVIEW_GROUP02_2026_10_05.md)

### 16 October 2026 — Verify the question actually read

Blind reviewers can misread chemical formulas or omit mathematical operators. Check actual derivations and original images; do not repair data merely to match a reviewer. A correct final answer does not clear corrupted teaching-target representations. [Aggregate report](research/REVIEW_GROUP03_2026_10_16.md).

### 16 October 2026 — Correct answers can still make poor teaching exercises

This group exposed missing constraints and reaction steps in reviewer proofs, incorrect power interpretation, and candidate exercises with unrelated checks or truncated question text. Verification must perform a calculation rather than appeal to an answer reference. Separate these target repairs from reviewer disagreements; preserve original reviewer errors even when their formatting is corrected. [Aggregate report](research/REVIEW_GROUP04_2026_10_16.md).

### 18 October 2026 — Count questions and difficulty honestly

Teaching views inflate counts if mistaken for independent source questions. Review risk and exam labels are not difficulty ratings. Single- versus multiple-correct format cannot be inferred from selected-answer count. Missing metadata is explicitly unknown. [Aggregate inventory report](research/QUESTION_INVENTORY_2026_10_18.md).

### 19 October 2026 — Verify the question actually read

Blind reviewers can misread chemical formulas or omit mathematical operators. Check actual derivations and original images; do not repair data merely to match a reviewer. A correct final answer does not clear corrupted teaching-target representations. [Aggregate report](research/REVIEW_GROUP05_2026_10_19.md).

### 19 October 2026 — A correct answer can hide an unusable teaching exercise

The final review group held 34 families primarily for teaching-target corrections. Examples include damaged notation, explanations unrelated to the proposed step, and planning exercises that reveal the answer. Review every linked exercise against its source; final-answer agreement alone does not make a family ready for training. [Aggregate report](research/REVIEW_GROUP06_2026_10_19.md).

### 19 October 2026 — Fix relevant procedures without discarding sound questions

A correct numerical solution can coexist with a wrong option label, a generic unrelated step check or a broken derivation. Preserve the source family and original evidence, rebuild all linked views, check actual proofs and notation, and keep unresolved reviewer issues separate. [Report](research/TEACHING_REPAIR_BATCH01_2026_10_19.md).

### 19 October 2026 — Repair the proof, retain the question

A correct answer can hide a source-symbol error, an unsupported bound, an irrelevant verification task or a wrong option mapping. Rebuild every linked teaching view and check the original image. Correct external answers can also contain bad intermediate explanations; model agreement is not a substitute for evidence. Keep source ambiguity separate from repaired targets, and keep those cases out of release eligibility. Each batch closes with hashed artifacts so progress survives interruption. [Complete repair report](research/TEACHING_REPAIR_COMPLETE_2026_10_19.md).

### 30 October 2026 — Final selection still needs source and target checks

Previously supported data contained neighbouring-question crops, irrelevant instructions and verification text that merely referred to an answer reference. The first balanced draft passed structural and processor checks but failed target inspection. Version 2 excludes all 15 additional pilot issues, preserving the failed draft and original questions. Processor success shows that the model can receive the input and target; it does not establish that the teaching is scientifically correct.

Balance also has several meanings: equal problem counts do not imply equal target-token counts or actual training exposure. The selected data gives complete solving 49.4% of stored target tokens, planning 36.5% and checking 14.0%. Sampling and loss weighting remain to be frozen. [Full report](research/PILOT120_DATASET_2026_10_30.md).

### 3 November 2026 — Matching output tokens can hide a lost update

Switching the small 4B adapter on and off produced the same first two tokens on both synthetic fixtures. Comparing the change across all next-token scores showed that the learned update reached desktop Chrome at matched 32-bit precision. Native default precision gave materially different score changes. The first image and browser attempts also exposed a resize mismatch and a missing runtime loader. Both failures were preserved and corrected under the original test criteria. [Engineering evidence and limits](research/PILOT120_ENGINEERING_2026_11_03.md).

The confirmation audit found that earlier screening and harness use had consumed most of the remaining 2025 Advanced pool. After recorded exclusions, at most one of 60 planned Advanced places could still come from that pool. The project needs at least 59 additional Advanced families and must check source keys and close variants before allocation. [Confirmation requirements](research/PILOT120_ENGINEERING_2026_11_03.md#what-must-happen-before-a-learning-run).

### 3 November 2026 — Correct answers, sound working and reliable completion can move differently

Five answers improved and one regressed, but only one additional answer was both correct and sufficiently justified. In the lost case, the model calculated the correct value and its short answer pass returned it where the question needed an option number. Four new loops appeared and one earlier loop resolved. Checking the saved outputs against the source also corrected an old diagram explanation and one baseline loop call. An early archive scanner was repaired to filter year and role before decoding question text. [Full paired comparison](research/PILOT120_FIRST_BLOCK_2026_11_03.md).

### 4 November 2026 — Use the paper to define answer format

A singleton key does not make a multiple-select question single-choice. An integer answer does not make a two-decimal numerical question integer-only. Three development inputs had these key-derived restrictions. The corrected resolver uses the printed rules and preserves the accepted answer values for separate scoring.

Ablation separated these input repairs from answer submission and trained weights. On the corrected inputs, step 30 had more final answers right but the same number with sufficient supporting work, alongside more repetition. Keep these outcomes separate. [Report and limitations](research/PILOT120_ABLATION_2026_11_04.md).

</details>

[Model selection](research/SMALL_MODEL_SELECTION_RESULT.md) · [Browser errors by topic](research/ERRORS_AND_TRAINING_COVERAGE_2026_11_24.md)
