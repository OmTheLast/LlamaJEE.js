"""Render the reserved 120-question comparison from its public aggregate.

Requires Matplotlib. No model downloads, private question data or inference.
"""
import json
from datetime import date
from pathlib import Path

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt


ROOT = Path(__file__).resolve().parents[1]
source = ROOT / 'research/CONFIRMATION120_NATIVE_2026_12_03.json'
data = json.loads(source.read_text())
total = data['dataset']['questions']
results = data['results']
assert data['status'].startswith('completed')
assert data['paired']['paired_finalized'] == total
assert data['paired']['pairs_pending'] == 0
assert all(results[arm]['questions'] == total for arm in ('base', 'step30'))

metrics = [
    ('correct', 'Correct final answer'),
    ('correct_with_sufficient_working', 'Correct with sufficient working'),
]
fig, ax = plt.subplots(figsize=(10.5, 4.8))
fig.subplots_adjust(left=.075, right=.98, top=.76, bottom=.29)
colors = ['#286b82', '#bb7743']
for index, (arm, label) in enumerate([
    ('base', 'Unchanged base'),
    ('step30', 'Original mixed step 30'),
]):
    values = [results[arm][metric] for metric, _ in metrics]
    assert all(isinstance(value, int) and 0 <= value <= total for value in values)
    positions = [i + (index - .5) * .32 for i in range(len(metrics))]
    bars = ax.bar(positions, values, width=.3, label=label, color=colors[index])
    ax.bar_label(bars, labels=[f'{value} / {total}' for value in values],
                 padding=5, fontsize=12)

ax.set_xticks(range(len(metrics)), [label for _, label in metrics])
ax.set_ylim(0, total)
ax.set_yticks([total * index / 6 for index in range(7)])
ax.set_ylabel('Questions')
ax.spines[['top', 'right']].set_visible(False)
ax.set_axisbelow(True)
ax.grid(axis='y', color='#dae3e6')
ax.legend(loc='upper center', bbox_to_anchor=(.5, -.16), ncol=2, frameon=False)

gain = results['step30']['correct'] - results['base']['correct']
finding = ('more correct answers at step 30' if gain > 0 else
           'no final-answer gain at step 30')
fig.suptitle(f'Reserved {total}-question test: {finding}',
             x=.075, ha='left', fontsize=17, fontweight='bold')
harness = data['settings']['harness'].split(';', 1)[0]
fig.text(.075, .85,
         f"{total} shared questions · {data['settings']['runtime']} · "
         f"{data['dataset']['input']} · same {harness} harness", fontsize=11)

base_points = results['base']['procedure_points']
step_points = results['step30']['procedure_points']
maximum = results['base']['procedure_maximum']
assert maximum == results['step30']['procedure_maximum']
assert all(0 <= value <= maximum for value in (base_points, step_points))
procedure_finding = ('no overall procedure gain' if step_points <= base_points else
                     'higher overall procedure score')
fig.text(.075, .10,
         f'Procedure points: base {base_points} / {maximum}; '
         f'step 30 {step_points} / {maximum} — {procedure_finding}.', fontsize=10)
review_date = date.fromisoformat(data['review_date'])
date_label = f'{review_date.day} {review_date:%B %Y}'
fig.text(.075, .045,
         f'{date_label} · Strict answer scoring; automated review. '
         'Not a browser or general JEE accuracy estimate.', fontsize=9.5)

for suffix in ('png', 'svg'):
    path = ROOT / 'charts' / ('confirmation120.' + suffix)
    fig.savefig(path, dpi=160, facecolor='white')
    if suffix == 'svg':
        path.write_text('\n'.join(line.rstrip() for line in path.read_text().splitlines()) + '\n')
plt.close(fig)
print('Rendered charts/confirmation120.png and .svg from the public aggregate.')
