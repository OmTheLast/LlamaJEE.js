# Dataset review · batches 02–05

29 September 2026. The review covered 48 of the 300 candidate families. Each batch was checked separately.

| Batch | Families | Provisionally supported | Held |
|---|---:|---:|---:|
| 02 | 12 | 8 | 4 |
| 03 | 12 | 11 | 1 |
| 04 | 12 | 8 | 4 |
| 05 | 12 | 9 | 3 |
| **Total** | **48** | **36** | **12** |

## Meaning

One family contains a source problem and its teaching exercises. Two independent automated reviews per family produced 96 assessments, followed by source and calculation checks. The 43 high-risk and 5 medium-risk families cannot establish a dataset-wide error rate or solver accuracy.

The primary hold categories are five scientific reviewer disagreements, three reviewer-explanation checks, three source defects and one candidate-derivation correction. Some holds identify reviewer mistakes, not wrong training answers. One case has both a candidate derivation defect and a reviewer disagreement. Correct final answers were not sufficient to pass flawed reasoning or incomplete inputs.

A separate crop restored a missing source paragraph. Its teaching exercises still needed rebuilding. A higher-resolution image resolved a disputed symbol and confirmed the original answer.

## Release boundary

The 36 supported families are provisional review outcomes, not a released training set or human expert certification. The 12 held families are explicitly excluded from a future release until resolved or replaced and revalidated. They remain in the unreleased draft, which stays training_ready:false. No weights were trained, changed or promoted in this milestone.

The active candidate index and component hashes remained unchanged. Including the previously completed first batch, 60 current families now have review evidence; 240 families remain unreviewed, in twenty batches or five groups of four. Repairs and replacement work is separate from that count.

The twelve held families need a source check or a replacement and a fresh review of each linked exercise.

Private questions, answers, raw reviews and held-out evaluation material are not included in this publication.
