// Simulate a tab kept open over a Sunday/Monday and year boundary; no real storage or system-clock changes.
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const C=require('../insight-core.js'),D=require('../dashboard.js'),P=require('../preferences.js');
test('relative dashboard periods use the current local date after midnight without moving a chosen month',()=>{
  let now=new Date(2023,11,31,23,59,55).valueOf();class Clock extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
  const nodes=new Map(),node=()=>({dataset:{},setAttribute(){},addEventListener(){},append(){}});const el=sel=>{if(!nodes.has(sel))nodes.set(sel,node());return nodes.get(sel)};
  const events={};let redraws=0,kind='week';const document={visibilityState:'visible',body:{dataset:{}},querySelector:el,querySelectorAll:()=>[],createElement:node,addEventListener:(e,f)=>events[e]=f};const win={TallyReportCore:C,TallyPrefs:P,TallyDashboard:()=>redraws++,TallyHomeView:{snapshot:()=>({kind})},addEventListener:(e,f)=>events[e]=f};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),{window:win,document,Date:Clock,localStorage:{getItem:()=>null,setItem(){}},setTimeout,clearTimeout});
  const ui=win.TallyUI,m=win.Ledger.month(),period=k=>D.period(k,m,ui.today,[]);
  assert.equal(ui.today,'2023-12-31');assert.deepEqual(period('week'),['2023-12-25','2023-12-31']);now=new Date(2024,0,1,0,0,5).valueOf();
  assert.equal(ui.today,'2024-01-01');assert.deepEqual(period('week'),['2024-01-01','2024-01-07']);assert.deepEqual(period('30'),['2023-12-03','2024-01-01']);assert.deepEqual(period('90'),['2023-10-04','2024-01-01']);assert.deepEqual(period('year'),['2024-01-01','2024-01-01']);assert.deepEqual(period('month'),['2023-12-01','2023-12-31']);
  document.visibilityState='hidden';events.visibilitychange();assert.equal(redraws,0);document.visibilityState='visible';el('#dialog').open=true;events.visibilitychange();assert.equal(redraws,0);el('#dialog').open=false;events.pageshow();assert.equal(redraws,1);events.visibilitychange();assert.equal(redraws,1);kind='custom';now+=86400000;events.visibilitychange();assert.equal(redraws,1);
});
