"""Sukuria site/data.js: statiniai duomenys + „Sodros“ modelio rezultatai kiekvienam (taisyklė, amžius) deriniui
keturiems BVP defliatoriaus taškams (0; 1,25; 2,5; 4,0 %, realusis augimas 2,5 %)."""
import openpyxl, json
YRS=list(range(2025,2046)); col=lambda y: 3+(y-2025)
def extract(fn, combos):
    wb=openpyxl.load_workbook(fn,data_only=True); out={}; demo={}
    for k,(rule,ra) in enumerate(combos,1):
        V=wb[f'Variklis {k}']; S=wb[f'S{8+k}']
        h={S.cell(18,c).value:c for c in range(1,S.max_column+1)}
        gdp=[V.cell(149,col(y)).value for y in YRS]
        sc=lambda name,y: S.cell(y-1999, S[name+'18'].column if len(name)<=3 else h[name]).value
        R=lambda a,d=4: [None if v is None else round(v,d) for v in a]
        out[f'{rule}|{ra}']={'r22':R([V.cell(22,col(y)).value if y>2025 else None for y in YRS],9),
            'ck':R([sc('CK',y)/g*100 for y,g in zip(YRS,gdp)],9),'cj':R([sc('CJ',y)/g*100 for y,g in zip(YRS,gdp)],9),
            'cm_anc':sc('CM',2029),'rr':R([S.cell(y-1999,h['Pakeitimo norma']).value for y in YRS],6),
            'idx':R([S['AT'+str(y-1999)].value for y in YRS],6),'cn':R([sc('CN',y) for y in YRS],3),'gdp':R(gdp,3),
            'debt':R([V.cell(171,col(y)).value for y in YRS],6)}
        if rule=='A8': demo[ra]={str(r):[V.cell(r,col(y)).value for y in YRS] for r in range(58,72)}
    return out, demo
base=json.load(open('sodra_specs.json')); grid=json.load(open('grid_specs.json'))
pts=[('d0',0.0),('d1',1.25),('',2.5),('d4',4.0)]
combos={}; demo={}
for dtag,d in pts:
    for t in ['s0','s1','s2','s3']:
        o,dm=extract(f'run_{t}{dtag}.xlsm', base[t]['combos'])
        for k,v in o.items(): combos.setdefault(k,[]).append(v)
        if dtag=='': demo.update(dm)
    print('done',dtag or 'base',flush=True)
G={'grid':[round(((1.025)*(1+d/100)-1)*100,6) for _,d in pts],'combos':combos,'demo':demo}
S=json.load(open('static.json'))
open('../data.js','w').write('/* Sugeneruota extract_static.py ir extract_grid.py iš VS_deficitai_ir_skola_prognozes_v6.xlsm */\nwindow.DATA='+json.dumps({'static':S,'sodra':G},separators=(',',':'))+';\n')
print('grid',G['grid'],'keys',len(combos))
