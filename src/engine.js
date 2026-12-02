/* Risk-based regression selector — deterministic, explainable proof of concept. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RegressionSelector=api;})(typeof globalThis!=='undefined'?globalThis:this,function factory(){
'use strict';
const tests = [
 ['M01','requests only the supported USDT pairs and returns numeric quotes','unit','test/market.test.js','critical'],
 ['M02','rejects rate limits, simulated outages and network errors','unit','test/market.test.js','high'],
 ['M03','rejects a non-JSON body even when the server returns HTTP 200','unit','test/market.test.js','high'],
 ['M04','rejects missing, duplicate or malformed quotes before replacing the snapshot','unit','test/market.test.js','critical'],
 ['M05','aborts a slow request using the real five-second timeout','unit','test/market.test.js','high'],
 ['W01','rejects invalid selections without overwriting a saved watchlist','unit','test/watchlist.test.js','high'],
 ['E01','watchlist edits, including an empty selection, survive a restart','e2e','test/ticker.spec.js','high'],
 ['E02','opens with the default pairs when the saved watchlist is corrupt','e2e','test/ticker.spec.js','high'],
 ['E03','shows a watchlist save error and clears it after the next successful edit','e2e','test/ticker.spec.js','high'],
 ['E04','keeps the same prices and timestamp during an outage and recovers','e2e','test/ticker.spec.js','critical'],
 ['E05','starts offline without showing fabricated prices and recovers','e2e','test/ticker.spec.js','critical'],
 ['E06','formats positive, negative, zero and fractional quotes','e2e','test/ticker.spec.js','critical'],
 ['E07','refreshes automatically and retries after an outage without a manual refresh','e2e','test/ticker.spec.js','high']
].map(([id,name,level,file,risk])=>({id,name,level,file,risk}));
const all=tests.map(t=>t.id), market=tests.filter(t=>t.file==='test/market.test.js').map(t=>t.id), e2e=tests.filter(t=>t.level==='e2e').map(t=>t.id);
const rules={
 'market.js':{area:'Market data',direct:market,indirect:['W01','E04','E05','E06','E07'],reason:'Price fetch, quote validation and shared supported-coin list; downstream price display and recovery.'},
 'watchlist.js':{area:'Persistence',direct:['W01','E01','E02','E03'],indirect:['E04'],reason:'Watchlist persistence, corrupt-file recovery and default selection; outage scenario provides a downstream startup smoke check.'},
 'renderer.js':{area:'UI and polling',direct:e2e,indirect:[],reason:'UI state, formatting, polling, persistence and recovery are exercised by the Electron suite.'},
 'index.js':{area:'Electron orchestration',direct:e2e,indirect:[],reason:'Main process, application lifecycle and IPC connect the renderer to the services.'},
 'preload.js':{area:'IPC bridge',direct:e2e,indirect:[],reason:'All UI journeys rely on the preload IPC bridge.'},
 'index.html':{area:'UI markup',direct:e2e,indirect:[],reason:'Controls, accessible roles and selectors underpin the browser tests.'},
 'ticker.css':{area:'Presentation',direct:e2e,indirect:[],reason:'Layout and visibility can affect UI interactions.',manual:'Manually check visual layout, zoom, DPI, clipping and keyboard focus; no screenshot baseline exists.'},
 'test/market.test.js':{area:'Market test changes',direct:market,indirect:[],reason:'Re-run the modified test file.'},
 'test/watchlist.test.js':{area:'Watchlist test changes',direct:['W01'],indirect:[],reason:'Re-run the modified test file.'},
 'test/ticker.spec.js':{area:'E2E test changes',direct:e2e,indirect:[],reason:'Re-run the modified test file.'},
 'src/index.ts':{area:'Legacy CLI',full:true,reason:'The original TypeScript CLI has no mapped automated coverage.',manual:'Run and inspect the legacy CLI manually; add automated coverage.'},
 'package.json':{area:'Dependencies / scripts',full:true,reason:'Dependency or script changes can affect all tests.'},
 'package-lock.json':{area:'Dependencies',full:true,reason:'Resolved dependency changes can affect all tests.'},
 'playwright.config.js':{area:'Test infrastructure',full:true,reason:'Configuration changes may alter test discovery, execution and reporting.'},
 'tsconfig.json':{area:'TypeScript configuration',full:true,reason:'Shared compiler configuration changed.'},
 '.gitignore':{area:'Repository configuration',full:true,reason:'Ignored paths may affect builds, test data and artifacts.'},
 'README.md':{area:'Documentation',direct:[],indirect:[],reason:'Documentation-only change; no functional test mapped.',manual:'Review instructions and run relevant commands if they changed.'},
 'docs/test-strategy.md':{area:'Documentation',direct:[],indirect:[],reason:'Strategy documentation only.',manual:'Review the documented release criteria against actual CI.'}
};
function pathFromHeader(s){
  let p=s.trim(); if(p==='/dev/null')return null;
  if(p.startsWith('"')){try{p=JSON.parse(p);}catch{return null;}}
  return p.replace(/^[ab]\//,'');
}
function parseDiff(input){
 const files=new Map(); let malformed=false, current=null, sawHeader=false;
 function add(p){if(!p)return;if(!files.has(p))files.set(p,{path:p,added:0,removed:0,hunks:[]});return files.get(p);}
 for(const line of String(input||'').split(/\r?\n/)){
  if(line.startsWith('diff --git ')){
   sawHeader=true; current=null;
   const m=line.match(/^diff --git ("(?:[^"\\]|\\.)*"|a\/\S+) ("(?:[^"\\]|\\.)*"|b\/\S+)$/);
   if(!m){malformed=true;continue;}
   const a=pathFromHeader(m[1]),b=pathFromHeader(m[2]);if(!a||!b){malformed=true;continue;}add(a);current=add(b);continue;
  }
  if(line.startsWith('rename from ')||line.startsWith('rename to ')||line.startsWith('copy from ')||line.startsWith('copy to ')){
   const raw=line.slice(line.indexOf(' ',line.indexOf(' ')+1)+1).trim(); let p=raw;
   if(raw.startsWith('"')){try{p=JSON.parse(raw);}catch{malformed=true;continue;}} add(p);continue;
  }
  if(line.startsWith('@@')){if(current)current.hunks.push(line);else malformed=true;continue;}
  if(current&&current.hunks.length){if(line.startsWith('+')&&!line.startsWith('+++'))current.added++;if(line.startsWith('-')&&!line.startsWith('---'))current.removed++;}
 }
 if(!sawHeader||files.size===0)malformed=true;
 return {files:[...files.values()],malformed};
}
function select(input,{recentFailures=[]}={}){
 const parsed=parseDiff(input);const selected=new Map();const impacts=[],manual=new Set(),fallback=[];
 function include(id,kind,reason){const t=tests.find(x=>x.id===id);if(!t)return;let s=selected.get(id);if(!s){s={...t,score:0,evidence:[]};selected.set(id,s);} const key=kind+': '+reason;if(!s.evidence.includes(key))s.evidence.push(key);const scores={Direct:50,Dependency:30,History:40,Fallback:15};s.score=Math.max(s.score,scores[kind]||0);}
 if(parsed.malformed)fallback.push('Diff input is empty, incomplete or not a recognised Git diff.');
 for(const f of parsed.files){
  let r=Object.hasOwn(rules,f.path)?rules[f.path]:null;if(!r&&f.path.startsWith('.github/workflows/'))r={area:'CI workflow',full:true,reason:'CI changes can affect execution and reporting.'};
  if(!r){fallback.push('Unmapped file: '+f.path);impacts.push({...f,area:'Unmapped',reason:'No reviewed dependency mapping; do not assume zero impact.'});manual.add('Review coverage and map '+f.path+' before narrowing regression.');continue;}
  impacts.push({...f,area:r.area,reason:r.reason});if(r.manual)manual.add(r.manual);if(r.full)fallback.push(f.path+': '+r.reason);
  for(const id of r.direct||[])include(id,'Direct',f.path+' — '+r.reason);
  for(const id of r.indirect||[])include(id,'Dependency',f.path+' — '+r.reason);
 }
 const invalidHistory=[];for(const id of new Set(recentFailures)){if(!all.includes(id)){invalidHistory.push(id);continue;}include(id,'History','User-supplied recent failure '+id+'; investigate or re-run.');}
 if(fallback.length)for(const id of all)include(id,'Fallback','Full mapped suite: '+fallback.join(' '));
 const priority={critical:20,high:10};const ranked=[...selected.values()].map(t=>({...t,score:t.score+priority[t.risk]+(t.evidence.some(e=>e.startsWith('History:'))?15:0)})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 const skipped=tests.filter(t=>!selected.has(t.id));const files=[...new Set(ranked.map(t=>t.file))];
 const commands=[],fileCommands=[];
 const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 if(fallback.length||ranked.length===tests.length){commands.push('npm test');fileCommands.push('npm test');}else{
  const u=files.filter(p=>p.endsWith('.test.js'));
  const unit=ranked.filter(t=>t.level==='unit');
  const browser=ranked.filter(t=>t.level==='e2e');
  if(u.length){commands.push('node --test --test-name-pattern "^(?:'+unit.map(t=>escapeRegex(t.name)).join('|')+')$" '+u.join(' '));fileCommands.push('node --test '+u.join(' '));}
  if(browser.length){commands.push('npx playwright test test/ticker.spec.js --grep "(?:'+browser.map(t=>escapeRegex(t.name)).join('|')+')$"');fileCommands.push('npx playwright test test/ticker.spec.js');}
 }
 const executed= fallback.length||ranked.length===tests.length ? tests.length:tests.filter(t=>files.includes(t.file)).length;
 return {mode:fallback.length?'Full regression':ranked.length?'Targeted recommendation':'Documentation review',impacts,ranked,skipped,commands,fileCommands,executed,total:tests.length,fallback,manual:[...manual],invalidHistory};
}
return {tests,rules,parseDiff,select};
});
