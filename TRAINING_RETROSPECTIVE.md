# Why the 9B model lost accuracy

**The best early checkpoint tied the original model on a separate test. Later checkpoints sometimes stopped after a few words.** The base model and its image reader stayed frozen. Removing the trained add-on, called a LoRA adapter, restored the original model.

The strongest clue was the size of each update. With the same starting adapter and first 90 examples, halving the learning rate cut very short replies from **five out of six to zero**. That small test measured whether the model finished its responses. It did not establish a gain in accuracy.

## What changed

The September 2026 experiments used different question sets. Compare results within each row.

| Experiment | Result |
|---|---|
| First 30 source problems | Step 60 scored 11/12 against 9/12 for the base. Both scored 22/29 on a separate test. Valid methods fell from 19 to 18. |
| More updates | On the same 12 selection questions, step 120 scored 3/12 and step 180 scored 2/12. Many replies were short fragments. |
| Different exercises | On 36 new development questions, the base got 19 right, the problem-setup version got 19 and the solution version got 20. Valid methods numbered 18, 18 and 19. |
| Smaller updates | At step 90, a learning rate of `1e-5` produced five short replies on six training prompts. At `5e-6`, all six avoided that failure. |
| Consistent answers | On 12 questions, the base and steps 30, 60 and 90 all scored 7/12. Working scores were 17, 16, 18 and 17 out of 24. Training loss fell. |
| More layers | Training the last 16 layers increased correct answers from 7/12 to 8/12 against the base. Working fell from 17/24 to 14/24. |
| More problems | With 60 families and one pass, the model matched the base at 7/12 and scored 16/24 for working against 17/24. |

[Checkpoint charts](charts/README.md) · [Scores](history.csv) · [Saved adapters](README-DETAILS.md)

## What could explain the drop?

Training rewarded the model for predicting the example answers word by word. A lower loss meant it got better at that task. The test asked whether it could solve a different problem.

- **Few independent questions.** Turning 30 problems into six kinds of exercise still gave the model only 30 underlying situations. Only one exercise type asked it to solve a whole problem on its own.
- **Competing formats.** Some exercises asked for a plan, a single step or a structured record. Later answers sometimes resembled those records. The two training runs also used different amounts of text, so the effect of format remains uncertain.
- **Too much setup.** In 59 of 60 targets, the text before `SOLUTION` was longer than the solution. The median share was 69%. This suggests a testable explanation for long introductions. It cannot explain every wrong answer.
- **Small selection sets.** Two answers changed the early result. Reusing the same questions to choose a checkpoint makes the score a weak estimate of performance elsewhere.
- **Unreliable examples.** The source checks found mismatched keys, incomplete images, misread diagrams and conflicting sign conventions in physics and chemistry.

These trials did not isolate the effect of knowledge graphs. A larger token budget sometimes helped an unfinished solution and sometimes prolonged a loop. Neither finding explains the whole regression.

<details>
<summary>What carried into the 4B experiments</summary>

I chose a checkpoint before either version in the second experiment had seen all 60 source problems. I also increased the number of trainable layers before establishing that the exercises helped on new problems. For 4B, I kept the unmodified model as a control and tracked how many independent problems each checkpoint actually saw.

- Keep related exercises together when separating training and test questions. Check sources, units, signs, answer choices and alternative solutions.
- Match question order, prompts, images and training exposure when testing one change. Record which outputs reached a limit or repeated a step.
- Score the final answer and the working separately. Record the first wrong step even if the final number matches.
- Save the adapter, optimizer, schedule, random state and data position. Keep failed runs available for comparison.
- Check the converted model in the browser. Download size alone cannot predict working memory or speed.

</details>

[4B training set](research/PILOT120_DATASET_2026_10_30.md) · [Browser test](research/FRESH_BROWSER_COMPARISON_2026_11_22.md) · [Mac test](research/CONFIRMATION120_NATIVE_2026_12_03.md)
