import openpyxl, subprocess, json, sys, shutil
SRC='v6.xlsm'
RA={'65':'65 m. (pastovus)','67':'67 m. iki 2037 m. (+3 mėn. per metus nuo 2030 m.)','68':'68 m. iki 2041 m. (+3 mėn. per metus nuo 2030 m.)','LE':'Susietas su gyvenimo trukme (nuo 2030 m.)'}
RULE={'A8':'Dabartinė pensijų indeksavimo taisyklė (8 str.)','Y7':'7 metų vidurkis (indeksuojama visada)','FR':'Dabartinė pensijų indeksavimo taisyklė, įšaldymas','CPI':'VKI','MIX':'50/50 DU ir VKI'}
def run(tag, cols, glob=None):
    """cols: list of 5 dicts {row: value} applied on top of column B baseline"""
    wb=openpyxl.load_workbook(SRC,keep_vba=True); P=wb['Pultas']
    base={r:P.cell(r,2).value for r in range(8,46)}
    for j,ch in enumerate(cols):
        c=2+j
        for r,v in base.items():
            if v is not None and r!=8: P.cell(r,c).value=v
        for r,v in ch.items(): P.cell(r,c).value=v
    for (r,c),v in (glob or {}).items(): P.cell(r,c).value=v
    fn=f'run_{tag}.xlsm'; wb.save(fn)
    out=subprocess.run(['python3','/mnt/skills/public/xlsx/scripts/recalc.py',fn,'900'],capture_output=True,text=True).stdout
    try:
        d=json.loads(out); errs={k:set(l.split('!')[0] for l in v['locations']) for k,v in d.get('error_summary',{}).items()}
    except Exception: errs=out[:300]
    print(tag,'errors:',errs, flush=True)
    return fn
if __name__=='__main__':
    tag=sys.argv[1]; spec=json.loads(sys.argv[2])
    cols=[{int(k):v for k,v in c.items()} for c in spec['cols']]
    glob={tuple(map(int,k.split(','))):v for k,v in spec.get('glob',{}).items()}
    run(tag,cols,glob)
