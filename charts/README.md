<h1 align="center">Training results</h1>

**Compare each checkpoint with the unchanged model on the same questions.**

![Correct answers across three 9B training runs, with each baseline marked by a dashed line](training_trajectories.png)

Read each panel separately. The first 9B run rose from 9/12 to 11/12 at step 60, then fell to 2/12 at step 180. Both Recipe02 runs reached 13/18 early and fell to zero as replies became too short. Reliable01 stayed at 7/12.

[Chart data](training_trajectories.csv) · [Experiment history](../EXPERIMENT_HISTORY.md)

## Compare the results

| Test | Finding | Data |
|---|---|---|
| [9B working quality](latest_tradeoffs.png) | On the same 12 questions, adapting 16 layers gained one correct answer but lost three points for working. Doubling the training families left correct answers at 7/12. | [Scores](../history.csv) |
| [4B and 9B by subject](model_selection_pilot24.png) | On 24 reused 2025 questions, 4B scored 13 and 9B scored 15. The 4B model hit the token limit on all four Advanced chemistry questions and scored zero there. | [Scores](model_selection_pilot24.csv) |
| [Final-answer recovery](completion_control_pilot24.png) | Forcing a final choice and normalizing its format on capped drafts raised 4B to 15/24 and 9B to 19/24. Asking for a shorter answer alone did not help. | [Scores](completion_control_pilot24.csv) |

Working earned 2 points for a valid method, 1 for a partial method and 0 for an invalid method. These ratings lack independent expert review. The [recovery test](../research/COMPLETION_CONTROL_RESULT.md) changed the answering code only. Earlier working supported all six recovered answers at least in part.

Separate evaluations gave different results. The first 9B run tied the base at 22/29. On 36 questions, Recipe02 scored 19 for the base, 19 for A and 20 for B. These development tests exclude the reserved 2026 set.

## Rebuild the charts

Run from the repository root with Matplotlib and NumPy installed. Both scripts write PNG and SVG files.

```sh
python3 charts/make_charts.py
python3 charts/make_model_selection_charts.py
```

[Training data mix](pilot120/README.md) · [9B model card](../README-DETAILS.md) · [4B confirmation test](../research/CONFIRMATION120_NATIVE_2026_12_03.md)
