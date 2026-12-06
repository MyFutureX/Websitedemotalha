"""Regenerate the static topic taxonomy only (requires openpyxl)."""
import json
import sys
from pathlib import Path
from openpyxl import load_workbook

sheet = load_workbook(sys.argv[1], data_only=True, read_only=True)['M-C-C Tracker']
rows = [[str(cat).strip(), str(topic).strip()] for cat, topic in
        sheet.iter_rows(min_row=2, max_row=169, max_col=2, values_only=True)]
assert len(rows) == 168 and len({row[0] for row in rows}) == 31
out = Path(__file__).resolve().parents[1] / 'src' / 'workbook-topics.json'
out.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n')
