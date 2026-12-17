const E=require('../engine.js'); const src=require('fs').readFileSync(__dirname+'/../data.js','utf8');
const DATA=JSON.parse(src.slice(src.indexOf('=')+1).trim().replace(/;$/,''));
const D=DATA.static, G=DATA.sodra, X=null, base=JSON.parse(require('fs').readFileSync(__dirname+'/grid_specs.json'));
let worst=0; const md=(a,b)=>a.reduce((m,x,i)=>Math.max(m,Math.abs(x-b[i])),0);
for(const k in G.combos){const [rule,ra]=k.split('|'); G.combos[k].forEach((rec,j)=>{const defl=[0,1.25,2.5,4][j];
  const d=md(E.project(D,G,{rule,ra,defl}).debt,rec.debt); worst=Math.max(worst,d);});}
console.log('grid points (20 derinių × 4 defliatoriai) WORST',worst.toExponential(2));
for(const k in D.valid){const sc={1:{},2:{rate:5.1},3:{rate:5.6},4:{rate:5.1,defT:3.5},5:{cons:2,consYears:5}}[k];
  console.log('Pultas',k,md(E.project(D,G,sc).debt,D.valid[k].debt).toExponential(2));}
