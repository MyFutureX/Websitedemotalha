"""Render redacted top-left XLSX excerpts for the parity review. Requires Pillow + openpyxl.
Only explicitly allowlisted labels and the workbook's static topic/category taxonomy are drawn.
"""
import sys
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter
from PIL import Image, ImageDraw, ImageFont

book = load_workbook(sys.argv[1], data_only=True)
out = Path(__file__).resolve().parents[1] / 'public' / 'workbook-reference'
out.mkdir(parents=True, exist_ok=True)
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
BOLD = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
regular, bold = [ImageFont.truetype(p, 13) for p in [FONT, BOLD]]

sheets = {
 'matrix': (0, 2, 11, 9, {2,3}, lambda r,c: c==1),
 'diagnostics': (1, 3, 9, 8, {3,4}, lambda r,c: c==2),
 'areas': (2, 1, 9, 12, {1,2}, lambda r,c: False),
 'topics': (3, 1, 11, 5, {1}, lambda r,c: c<3),
 'ChemPhys': (4, 7, 16, 9, {7,8}, lambda r,c: False),
 'CARS': (5, 6, 15, 10, {6,7}, lambda r,c: False),
 'BioBiochem': (6, 7, 16, 9, {7,8}, lambda r,c: False),
 'PsychSoc': (7, 7, 16, 9, {7,8}, lambda r,c: False),
 'board': (8, 3, 15, 19, {3}, lambda r,c: False),
 'mistakeTypes': (9, 1, 10, 14, {1,2}, lambda r,c: False)
}
for key, (idx, start, end, maxcol, headers, keep) in sheets.items():
    sheet = book.worksheets[idx]
    if key=='board': start=2
    x0=35
    colw = [min(230,max(45,round(sheet.column_dimensions[get_column_letter(c)].width*7))) for c in range(1,maxcol+1)]
    if key=='board': colw=[30]+[x for _ in range(7) for x in (120,32)]+[24,125,155,30]
    if key=='matrix': colw=[115]+[77]*(maxcol-1)
    if key=='topics': colw=[114,185,120,90,138]
    if key=='diagnostics': colw=[22,112,92,88,92,88,82,80]
    if key in ('ChemPhys','CARS','BioBiochem','PsychSoc'): colw=[98,78,84,92,78,102,101,62,85,65][:maxcol]
    xs=[x0]
    for size in colw: xs.append(xs[-1]+size)
    step=28
    img=Image.new('RGB',(xs[-1]+1,64+(end-start+1)*step),'#ffffff');draw=ImageDraw.Draw(img)
    draw.rectangle((0,0,img.width,25),fill='#edf1ec');draw.text((9,6),sheet.title+('  (hidden)' if sheet.sheet_state=='hidden' else ''),font=bold,fill='#1d422c')
    for c in range(1,maxcol+1):
        label=get_column_letter(c);draw.text((xs[c-1]+6,32),label,font=bold,fill='#496052')
    merged={}
    for m in sheet.merged_cells.ranges:
        if m.min_row>=start and m.min_row<=end and m.min_col<=maxcol:
            for r in range(m.min_row,min(m.max_row,end)+1):
                for c in range(m.min_col,min(m.max_col,maxcol)+1): merged[(r,c)]=m
    for r in range(start,end+1):
        y=52+(r-start)*step;draw.text((6,y+7),str(r),font=regular,fill='#567063')
        for c in range(1,maxcol+1):
            cell=sheet.cell(r,c);m=merged.get((r,c));x=xs[c-1];xx=xs[c];yy=y+step
            if m:
                if (r,c)!=(m.min_row,m.min_col): continue
                xx=xs[min(m.max_col,maxcol)];yy=y+step*(min(m.max_row,end)-r+1)
            header=r in headers or key=='board' and (r,c)==(2,17)
            color='#dbe9de' if header else '#f8faf8' if r%2 else '#ffffff'
            fg='#1e3026'
            if cell.fill.patternType=='solid' and cell.fill.fgColor.type=='rgb':
                rgb=cell.fill.fgColor.rgb[-6:]
                if rgb!='000000':
                    color='#'+rgb;fg='#ffffff' if sum(int(rgb[i:i+2],16) for i in (0,2,4))<315 else '#1e3026'
            draw.rectangle((x,y,xx,yy),fill=color,outline='#c7d3ca')
            v=cell.value if (header or keep(r,c)) and (key!='board' or r!=2 or c==17) else None
            if v is not None:
                v=str(v).strip();font=bold if header else regular
                if draw.textlength(v,font=font)>xx-x-8:
                    while v and draw.textlength(v+'…',font=font)>xx-x-8:v=v[:-1]
                    v+='…'
                draw.text((x+4,y+7),v,font=font,fill=fg)
    img.save(out/f'{key}.png',optimize=True)
