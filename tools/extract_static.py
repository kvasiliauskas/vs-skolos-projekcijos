import openpyxl, json
from openpyxl.utils import get_column_letter as gl
wb=openpyxl.load_workbook('v6.xlsm',data_only=True)
E=wb['Variklis 1']; Iv=wb['Įvestys']; Ist=wb['Istorija']; P=wb['Pultas']
YRS=list(range(2025,2046)); col=lambda y: 3+(y-2025)
def row(r, ys=YRS, sh=E): return [sh.cell(r,col(y)).value for y in ys]
anc=2029
d={'years':YRS,'anc':anc}
d['fc']={k:row(r) for k,r in dict(gdp=149,rg=14,defl=15,rate=151,rateP=219,borrow=156,pb=162,sfa=163,interest=164,bal=165,debt=166,
      mil=186,int_newprev=220,old_int=159,old_red=155,old_sec=152,old_loans=153,old_dep=154,other=310).items()}
# keep only up to anchor for option-dependent rows; old-debt rows all years
C=lambda r: E.cell(r,3).value
d['c']={k:C(r) for k,r in dict(vat=31,exc=32,oth_prod=33,pit=34,cit=35,oth_cur=36,ssc=37,oth_rev=38,prim_exp=39,health=40,ltc=41,edu=42,defence=43,comp=44,
      assets=116,assets_grow=117,prefund=120,res_inc=318,oneoff=319,c228=228,ret_sh=24).items()}
d['c']['calib']=E.cell(161,9).value   # constant from anchor year
d['c']['loan_rate']=C(113); d['c']['dep_rate']=C(115)
d['tranches']=[[E.cell(r,3).value, E.cell(r,4).value] for r in (107,108,109,110)]
d['ek_pens']=row(18); d['ek_total']=row(17)
d['path_g']=[Iv.cell(14,col(y)).value for y in YRS]; d['path_defl']=[Iv.cell(15,col(y)).value for y in YRS]
d['other_anc']=E.cell(310,col(anc)).value
d['c275']=Iv['C275'].value
d['pultas']={k:P.cell(r,2).value for k,r in dict(risk_add27=49,prem_start=53,prem_const=54,prem_base=55,prem_beta=56,prem_thr=57,prem_def=58,
      mult_exp=60,mult_rev=61,mult_fade=62,semi_el=63,rev_share=64,res_target=74,lt_share=95,liq=96,mil_gap=97,net_lend=98).items()}
# history 2008-2025 (+ FM 2026-2029 from Istorija for reference)
hy=list(range(2008,2030)); hc=lambda y: 3+(y-2007)
d['hist']={'years':hy, **{k:[Ist.cell(r,hc(y)).value for y in hy] for k,r in dict(debt=17,bal=9,pb=11,interest=10,gdp=5).items()}}
# validation targets: 5 baseline scenarios
d['valid']={}
for k in range(1,6):
    V=wb[f'Variklis {k}']
    d['valid'][k]={'debt':[V.cell(171,col(y)).value for y in YRS],'bal':[V.cell(172,col(y)).value for y in YRS],'int':[V.cell(174,col(y)).value for y in YRS]}
json.dump(d,open('static.json','w'),ensure_ascii=False,indent=0,default=str)
print(json.dumps(d['c'],indent=0)); print(d['tranches'], d['pultas'], d['other_anc'], d['c275'])
print('fc debt', d['fc']['debt'][:6], 'borrow', d['fc']['borrow'][:6])
