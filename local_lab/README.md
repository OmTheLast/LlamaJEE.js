<h1 align="center">LlamaJEE.js · 9B Mac lab</h1>

**Run the same JEE question on the original Qwen3.5-9B model and three trained versions.**

[Use the browser solver instead](https://ompatnaik.com/llamajee/)

Apple Silicon Mac · Python and MLX run the model · questions and images stay on your Mac.

## Run it

From the repository root, start the local server. The first question downloads about 5.5 GiB of model weights from Hugging Face. Allow extra memory to run them.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r local_lab/requirements.txt
.venv/bin/python local_lab/start.py
```

Open [the lab on your Mac](http://127.0.0.1:8766/). Pick **Unchanged base**, paste a question or attach a PNG or JPEG, then choose **Solve question**. Watch the answer appear and reopen it under **Saved attempts**.

## Compare the same question

Keep the question and output limit fixed. An adapter adds a small set of learned changes to the base model. All three adapters below were saved after 60 training updates.

| Choose | What changed |
|---|---|
| Unchanged base | The published Qwen3.5-9B model with no adapter |
| 30 families · 3 layers | Trained on 30 source problems and their related exercises |
| 30 families · 16 layers | Applied updates to more of the model |
| 60 families · 3 layers | Doubled the number of source problems |

The lab checks the final answer’s format. Check the maths or science yourself. None of these adapters has shown a consistent advantage across JEE questions.

<details>
<summary>Find saved work or restart the server</summary>

The page lists the latest 30 attempts. Each folder under `local_lab/runs/` stores the question, optional image, model details, progress every 16 tokens, logs and result or stop reason. Git ignores these files. An interruption can lose work since the last save.

The server accepts one question at a time on `127.0.0.1` and checks the host and origin. Run the last setup command again after a reboot. Opening `app.html` directly bypasses the server. For startup errors, check `local_lab/runs/server-stderr.log` or run `.venv/bin/python local_lab/server.py --port 8766` in the foreground.

</details>

## Verify it yourself

```sh
.venv/bin/python -m unittest discover -s local_lab -p 'test_*.py' -v
```

These tests check the model list, image handling, answer format and local server without loading 9B weights. [The loader](../load_mlx.py) checks adapter hashes and tensor shapes when you load a trained version.

[Model files and revisions](../release.json) · [Experiment history](../EXPERIMENT_HISTORY.md) · [Browser setup](../web/README.md)
