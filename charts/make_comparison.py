"""Draw the two paired Qwen3.5-4B tests from their published results."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent / 'research'


def scores(filename, section, arms):
    record = json.loads((DATA / filename).read_text())
    total = record['dataset']['questions']
    values = [record[section][arm]['correct'] for arm in arms]
    assert total > 0 and all(0 <= value <= total for value in values)
    return total, values


tests = [
    ('Chrome · text', *scores('FRESH_BROWSER_COMPARISON_2026_11_22.json',
                              'models', ('4b-base', '4b-step30'))),
    ('Mac · images', *scores('CONFIRMATION120_NATIVE_2026_12_03.json',
                             'results', ('base', 'step30'))),
]

svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 194" role="img">',
    '<title>Correct answers before and after 30 training updates</title>',
    '<rect width="840" height="194" rx="12" fill="#f6f7f2"/>',
    '<g font-family="Arial,Helvetica,sans-serif" fill="#19251f">',
    '<path d="M420 22V172" stroke="#d5dbd3"/>',
]
for column, (label, total, values) in enumerate(tests):
    x = column * 420 + 24
    svg.append(f'<text x="{x}" y="38" font-size="21" font-weight="bold">{label}</text>')
    for i, (model, count, color) in enumerate(zip(
        ('Base', 'Step 30'), values, ('#40566a', '#217457')
    )):
        y = 69 + i * 53
        width = round(198 * count / total, 2)
        svg.extend([
            f'<text x="{x}" y="{y+17}" font-size="18">{model}</text>',
            f'<rect x="{x+80}" y="{y}" width="198" height="21" rx="4" fill="#e0e6df"/>',
            f'<rect x="{x+80}" y="{y}" width="{width}" height="21" rx="4" fill="{color}"/>',
            f'<text x="{x+370}" y="{y+18}" font-size="19" font-weight="bold" '
            f'text-anchor="end">{count}/{total}</text>',
        ])
svg.extend(['</g>', '</svg>'])
(HERE / 'comparison.svg').write_text('\n'.join(svg) + '\n')
