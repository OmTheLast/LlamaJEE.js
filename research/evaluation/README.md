<h1 align="center">JEE answer formats</h1>

**Read the answer type and decimal precision from printed exam instructions without using the answer key.**

The [parser](src/jee/source_response_types.py) covers the [24-question comparison](../PILOT120_ABLATION_2026_11_04.md). It rejects unknown or conflicting rules and mismatched question IDs.

## Verify it yourself

Run from the repository root. Four tests cover single and multiple choices, two-decimal answers and invalid instructions.

```sh
python3 -m unittest discover -s research/evaluation/tests -p test_source_response_types.py -v
```
