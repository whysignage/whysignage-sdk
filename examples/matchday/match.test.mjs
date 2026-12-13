import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fresh,transition,visual} from './match.mjs';
import {makeMatchday} from './server.mjs';
const go=(s,type,options={},n=1000)=>transition(s,{type,...options},n);
test('game and resettable shot clocks derive from the same authoritative time',()=>{
  let s=go(fresh(),'toggle');
  assert.equal(visual(s,4700).clockMs,596300);
  assert.equal(visual(s,4700).shotMs,20300);
  s=go(s,'shot',{seconds:14},4800);
  assert.equal(visual(s,5800).shotMs,13000);
  s=go(s,'toggle',{},6000);
  assert.equal(visual(s,12000).clockMs,595000);
  assert.equal(visual(s,12000).shotMs,12800);
});
test('timeout stops clocks; undo corrects the count without starting a stopped clock',()=>{
  let s=go(fresh(),'toggle');
  s=go(s,'timeouts',{side:'away',value:1},3000);
  assert.equal(s.phase,'paused');
  assert.equal(s.away.timeouts,1);
  s=go(s,'undo',{},7000);
  assert.equal(s.away.timeouts,0);
  assert.equal(visual(s,8000).clockMs,598000);
});
test('futsal preset has one-point goals and no shot clock',()=>{
  let s=go(fresh(),'new',{sport:'futsal',minutes:20});
  assert.equal(s.clock.ms,1200000);
  assert.throws(()=>go(s,'score',{side:'home',value:3}),/Scelta/);
  assert.throws(()=>go(s,'shot',{seconds:14}),/non disponibile/);
  s=go(s,'score',{side:'home',value:1});s=go(s,'fouls',{side:'home',value:1});
  s=go(s,'edit-clock',{seconds:1});s=go(s,'toggle');
  assert.equal(visual(s,2000).phase,'break');
  s=go(s,'next',{},2000);
  assert.equal(s.home.score,1);assert.equal(s.home.fouls,0);assert.equal(s.period,2);
});
test('new match cannot replace a live match; extra periods and final require confirmation',()=>{
  let s=go(fresh(),'toggle');
  assert.throws(()=>go(s,'new',{sport:'basket',minutes:10,confirm:true}),/pausa/);
  s=go(s,'toggle');
  assert.throws(()=>go(s,'final'),/Conferma/);
  s={...s,period:4,phase:'break',clock:{end:null,ms:0}};
  assert.throws(()=>go(s,'next'),/parità e conferma/);
  s=go(s,'next',{extra:true});
  assert.equal(s.period,5);assert.equal(s.clock.ms,300000);
  s=go(s,'final',{confirm:true});
  assert.throws(()=>go(s,'score',{side:'home',value:1}),/terminata/);
});
test('contrast, text bounds and initial playback safe defaults',()=>{
  const s=fresh();
  assert.throws(()=>go(s,'theme',{theme:{...s.theme,fg:s.theme.bg}}),/contrasto/);
  assert.throws(()=>go(s,'theme',{theme:{...s.theme,homeName:'a'.repeat(23)}}),/non valido/);
  assert.equal(s.theme.sponsorMode,'breaks');
  assert.equal(visual(s,100).canUndo,false);
});
const token='9'.repeat(64),origin='https://score.example.test';
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGP4DwQACfsD/fteaysAAAAASUVORK5CYII=';
test('local HTTP service: both displays see one revision, writes persisted after restart',async t=>{
  const dataDir=await mkdtemp(path.join(tmpdir(),'matchday-test-'));t.after(()=>rm(dataDir,{recursive:true,force:true}));
  let n=1000;
  let srv,net;
  async function start(){
    srv=await makeMatchday({dataDir,token,operatorOrigin:origin,displayAncestors:['https://player.example.test'],now:()=>n});
    await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
    net='http://127.0.0.1:'+srv.address().port;
  }
  async function stop(){if(srv?.listening)await new Promise(r=>srv.close(r));}
  t.after(stop);
  await start();
  const headers={'Content-Type':'application/json','Authorization':'Bearer '+token,'Origin':origin,'Host':'score.example.test'};
  const get=()=>requestFromFixture('/state').then(r=>r.data);
  const post=(rev,command)=>requestFromFixture('/command',{rev,command});
  const requestFromFixture=(route,payload,overrides={})=>new Promise((resolve,reject)=>{
    import('node:http').then(({request})=>{
      const req=request(net+route,{method:payload?'POST':'GET',headers:{...headers,...overrides}},res=>{
        let data='';
        res.on('data',c=>{data+=c;});
        res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,data:res.headers['content-type']?.startsWith('application/json')?JSON.parse(data):null}));
      });
      req.on('error',reject);req.end(payload?JSON.stringify(payload):undefined);
    },reject);
  });
  assert.equal((await requestFromFixture('/')).headers['x-frame-options'],'DENY');
  assert.match((await requestFromFixture('/display')).headers['content-security-policy'],/frame-ancestors https:\/\/player.example.test/);
  assert.equal((await fetch(net+'/state')).status,421);
  assert.equal((await get()).home.score,0);
  const cmd={rev:0,command:{type:'score',side:'home',value:3}};
  assert.equal((await requestFromFixture('/command',cmd,{Authorization:''})).status,401);
  assert.equal((await requestFromFixture('/command',cmd,{Origin:''})).status,403);
  assert.equal((await requestFromFixture('/display',cmd)).status,404);
  assert.equal((await get()).home.score,0);
  const a=await post(0,cmd.command);
  assert.equal(a.status,200);assert.equal(a.data.home.score,3);
  assert.deepEqual(await Promise.all([get(),get()]),[a.data,a.data]);
  assert.equal((await post(0,{type:'score',side:'home',value:3})).status,409);
  assert.equal((await post(1,{type:'graphics',theme:{...a.data.theme,homeName:'Azul'},uploads:{sponsorLogo:'AAAAAAAAAAAA'}})).status,400);
  assert.equal((await get()).theme.homeName,'Casa');
  const g=await post(1,{type:'graphics',theme:{...a.data.theme,homeName:'Azul'},uploads:{sponsorLogo:png}});
  assert.equal(g.status,200);assert.equal(g.data.theme.homeName,'Azul');
  assert.equal((await requestFromFixture('/logo/'+g.data.theme.sponsorLogo)).headers['content-type'],'image/png');
  assert.equal((await post(2,{type:'toggle'})).status,200);
  await stop();n=5400;await start();
  const resumed=await get();
  assert.equal(resumed.clockMs,595600);assert.equal(resumed.home.score,3);assert.equal(resumed.theme.homeName,'Azul');
  const removed=await post(3,{type:'graphics',theme:resumed.theme,uploads:{sponsorLogo:null}});
  assert.equal(removed.status,200);assert.equal(removed.data.theme.sponsorLogo,null);
  assert.equal((await requestFromFixture('/logo/'+g.data.theme.sponsorLogo)).status,404);
});
const startRacket=(sport,deuce,deciding='regular',bestOf=3)=>go(fresh(),'new',{sport,deuce,deciding,bestOf});
const point=(s,side)=>go(s,'point',{side});
const points=(s,sides)=>sides.reduce(point,s);
const sweep=(s,side,count)=>points(s,Array(count).fill(side));
const rally=(s)=>points(s,['home','away','home','away','home','away']);
test('tennis 40-all, advantages, and undo across game point',()=>{
  let s=rally(startRacket('tennis','advantage'));
  assert.deepEqual(visual(s,0).racket.points,{home:40,away:40});
  s=point(s,'away');
  assert.equal(visual(s,0).racket.points.away,'AD');
  s=points(s,['home','home','home']);
  assert.equal(s.racket.games.home,1);
  s=go(s,'undo');assert.equal(visual(s,0).racket.points.home,'AD');assert.equal(s.racket.games.home,0);
});
test('padel Star Point decides after two cancelled advantages; golden point decides immediately',()=>{
  let s=rally(startRacket('padel','star'));
  s=points(s,['home','away']);
  assert.equal(visual(s,0).racket.call,null);
  s=points(s,['away','home']);
  assert.equal(visual(s,0).racket.call,'STAR POINT');
  s=point(s,'away');assert.equal(s.racket.games.away,1);assert.equal(s.racket.games.home,0);
  let g=rally(startRacket('padel','golden'));
  assert.equal(visual(g,0).racket.call,'PUNTO D’ORO');
  g=point(g,'home');assert.equal(g.racket.games.home,1);
});
test('normal tie-break needs two clear, records 7–6 and keeps actual tie score',()=>{
  let s=startRacket('tennis','advantage');
  for(let i=0;i<6;i++)s=sweep(sweep(s,'home',4),'away',4);
  assert.equal(visual(s,0).racket.tie,7);
  for(let i=0;i<6;i++)s=points(s,['home','away']);
  s=point(s,'home');assert.equal(s.racket.sets.home,0);
  s=point(s,'home');
  assert.deepEqual(s.racket.history[0],{games:{home:7,away:6},tie:{home:8,away:6},matchTie:false});
  assert.equal(s.racket.phase,'break');
});
test('match tie-break replaces deciding set; last-point undo also restores a final',()=>{
  let s=startRacket('padel','star','match10');
  s=sweep(sweep(s,'home',24),'away',24);
  assert.equal(visual(s,0).racket.tie,10);
  for(let i=0;i<9;i++)s=points(s,['home','away']);
  s=sweep(s,'away',2);
  assert.equal(s.racket.winner,'away');assert.equal(s.racket.phase,'final');
  assert.deepEqual(s.racket.history[2].tie,{home:9,away:11});
  s=go(s,'undo');assert.equal(s.racket.winner,null);assert.equal(s.racket.phase,'live');
  assert.deepEqual(s.racket.points,{home:9,away:10});
});
test('tennis deciding set can use 10 at 6–6; best-of-five ends at three sets',()=>{
  let s=startRacket('tennis','advantage','final10',5);
  s=sweep(sweep(s,'home',48),'away',48);
  assert.equal(visual(s,0).racket.tie,0);
  for(let i=0;i<6;i++)s=sweep(sweep(s,'home',4),'away',4);
  assert.equal(visual(s,0).racket.tie,10);
  s=sweep(s,'home',10);
  assert.equal(s.racket.sets.home,3);assert.equal(s.racket.winner,'home');
  assert.equal(visual(s,0).racket.tie,0);
});
test('football counts upward, preserves announced injury time, and carries cards to the second half',()=>{
  let s=go(fresh(),'new',{sport:'football',minutes:45});
  s=go(s,'edit-clock',{seconds:2700});
  s=go(s,'toggle');
  s=go(s,'added',{minutes:4},121000);
  s=go(s,'yellow',{side:'home',value:1},121000);
  assert.equal(visual(s,121000).footballMs,2820000);
  assert.equal(s.added,4);assert.equal(s.home.yellow,1);
  assert.equal(visual(s,121000).phase,'live');
  s=go(s,'period-end',{},121000);assert.equal(visual(s,180000).footballMs,2820000);
  s=go(s,'next',{},121000);
  assert.equal(visual(s,180000).footballMs,0);
  assert.equal(s.added,0);assert.equal(s.home.yellow,1);assert.equal(s.period,2);
});
const atFootballBreak=(s=go(fresh(),'new',{sport:'football',minutes:45}))=>({...s,period:2,phase:'break'});
test('football shoot-out stops early when uncatchable and undo restores the last turn',()=>{
  let s=go(atFootballBreak(),'shootout',{side:'home'});
  assert.throws(()=>go(s,'kick',{side:'away',scored:false}),/fuori turno/);
  for(let i=0;i<3;i++){
    s=go(s,'kick',{side:'home',scored:true});
    s=go(s,'kick',{side:'away',scored:false});
  }
  assert.equal(s.shootout.winner,'home');assert.equal(s.phase,'final');
  s=go(s,'undo');assert.equal(s.phase,'shootout');assert.equal(s.shootout.next,'away');
});
test('football sudden death waits for the response, even if the first kick scores',()=>{
  let s=go(atFootballBreak(),'shootout',{side:'away'});
  for(let i=0;i<5;i++){
    s=go(s,'kick',{side:'away',scored:true});
    s=go(s,'kick',{side:'home',scored:true});
  }
  s=go(s,'kick',{side:'away',scored:true});assert.equal(s.shootout.winner,null);
  s=go(s,'kick',{side:'home',scored:false});assert.equal(s.shootout.winner,'away');
});
test('handball suspension pauses with the match and survives the half-time break',()=>{
  let s=go(fresh(),'new',{sport:'handball',minutes:30});
  s=go(s,'edit-clock',{seconds:45});
  s=go(s,'toggle');
  s=go(s,'suspension',{side:'away'},11000);
  assert.deepEqual(visual(s,21000).suspensions.away,[110000]);
  s=go(s,'toggle',{},21000);
  assert.deepEqual(visual(s,35100).suspensions.away,[110000]);
  s=go(s,'toggle',{},35100);
  assert.equal(visual(s,60100).phase,'break');
  s=go(s,'next',{},60100);
  assert.deepEqual(visual(s,96000).suspensions.away,[85000]);
});
test('volleyball: points, two timeouts per set, 25 then 15 to win by two',()=>{
  let s=go(fresh(),'new',{sport:'volleyball',bestOf:5});
  s=go(go(s,'timeouts',{side:'home'}),'timeouts',{side:'home'});
  assert.throws(()=>go(s,'timeouts',{side:'home'}),/esauriti/);
  s=sweep(s, 'home',25);
  assert.equal(s.volley.sets.home,1);assert.equal(s.volley.timeouts.home,0);
  s=sweep(sweep(sweep(s,'away',25),'home',25),'away',25);
  assert.equal(visual(s,0).volley.target,15);
  for(let i=0;i<14;i++)s=points(s,['home','away']);
  s=point(s,'away');assert.equal(s.volley.winner,null);
  s=point(s,'away');assert.equal(s.volley.winner,'away');
  assert.deepEqual(s.volley.history[4],{home:14,away:16});
  s=go(s,'undo');assert.equal(s.volley.winner,null);
});
test('baseball displays counts and bases, clears them at the third out, and flips sides',()=>{
  let s=go(fresh(),'new',{sport:'baseball',innings:9});
  assert.equal(visual(s,0).baseball.batting,'away');
  s=go(s,'base',{base:2}); s=go(go(s,'strike'),'strike'); s=go(s,'foul');
  assert.equal(s.baseball.strikes,2); assert.equal(s.baseball.bases[1],true);
  s=go(s,'run');assert.equal(s.baseball.runs.away,1);assert.equal(s.baseball.inningsRuns[0].away,1);
  s=go(go(go(s,'out'),'out'),'out');
  assert.equal(visual(s,0).baseball.batting,'home');assert.equal(s.baseball.outs,0);
  assert.deepEqual(s.baseball.bases,[false,false,false]);assert.equal(s.baseball.strikes,0);
  s=go(s,'undo');assert.equal(s.baseball.outs,2);assert.equal(s.baseball.half,'top');
});
test('baseball preserves official decisions on counts, goes to extras if tied, and supports walk-off',()=>{
  let s=go(fresh(),'new',{sport:'baseball',innings:5});
  for(let i=0;i<4;i++)s=go(s,'ball');
  assert.throws(()=>go(s,'ball'),/battitore/);assert.equal(s.baseball.bases[0],false);
  s=go(s,'batter');assert.equal(s.baseball.balls,0);
  for(let i=0;i<30;i++)s=go(s,'out');
  assert.equal(s.baseball.inning,6);assert.equal(s.baseball.phase,'break');
  for(let i=0;i<3;i++)s=go(s,'out');
  s=go(s,'run');assert.equal(s.baseball.winner,'home');assert.equal(s.baseball.phase,'final');
  s=go(s,'undo');assert.equal(s.baseball.winner,null);assert.equal(s.baseball.runs.home,0);
});
test('baseball skips the last bottom half if the home side is already ahead',()=>{
  let s=go(fresh(),'new',{sport:'baseball',innings:5});
  for(let i=0;i<3;i++)s=go(s,'out');
  s=go(s,'run');
  for(let i=0;i<24;i++)s=go(s,'out');
  assert.equal(s.baseball.inning,5);assert.equal(s.baseball.winner,'home');
  assert.equal(s.baseball.inningsRuns[4].home,null);
});
test('rugby has explicit try conversion, penalty try and separate drop and place goals',()=>{
  let s=go(fresh(),'new',{sport:'rugby',minutes:40});
  const score=(old,kind,side='home')=>go(old,'rugby-score',{side,kind});
  assert.throws(()=>score(s,'conversion'),/attesa/);
  s=score(s,'try');assert.equal(s.home.score,5);assert.equal(s.rugby.conversion,'home');
  assert.throws(()=>score(s,'drop','away'),/Conferma/);
  s=score(s,'conversion');assert.equal(s.home.score,7);assert.equal(s.rugby.conversion,null);
  s=score(s,'penaltyTry','away');assert.equal(s.away.score,7);assert.equal(s.rugby.conversion,null);
  s=score(score(s,'drop'),'penaltyGoal');assert.equal(s.home.score,13);
  s=go(s,'undo');assert.equal(s.home.score,10);
});
test('rugby yellow shows 10 minutes of playing time and preserves remainder at half-time',()=>{
  let s=go(fresh(),'new',{sport:'rugby',minutes:40});s=go(s,'edit-clock',{seconds:2370});
  s=go(s,'toggle');s=go(s,'rugby-yellow',{side:'away'},1000);
  s=go(s,'period-end',{},31000);
  assert.deepEqual(visual(s,41000).suspensions.away,[570000]);
  s=go(s,'next',{},41000);
  assert.deepEqual(visual(s,80000).suspensions.away,[570000]);
  assert.equal(s.away.yellow,1);
});
test('hockey penalties move with the game clock, only minor release is available',()=>{
  let s=go(fresh(),'new',{sport:'hockey',minutes:20});
  s=go(s,'edit-clock',{seconds:30});s=go(s,'toggle');
  s=go(s,'ice-penalty',{side:'home',minutes:2});s=go(s,'ice-penalty',{side:'home',minutes:5});
  assert.deepEqual(visual(s,16000).penalties.home.map(p=>p.ms),[105000,285000]);
  s=go(s,'next',{},31000);
  assert.equal(s.period,2);assert.deepEqual(visual(s,41000).penalties.home.map(p=>p.ms),[90000,270000]);
  s=go(s,'ice-release',{side:'home'},41000);
  assert.deepEqual(visual(s,41000).penalties.home.map(p=>p.minutes),[5]);
  assert.throws(()=>go(s,'ice-release',{side:'home'},41000),/Nessuna penalità minore/);
  s=go(s,'undo',{},41000);assert.equal(visual(s,41000).penalties.home.length,2);
});
test('clock expiry normalizes the running flag and preserves suspension state',()=>{
  let s=go(go(fresh(),'edit-clock',{seconds:3}),'toggle');
  const v=visual(s,4000);assert.equal(v.phase,'break');assert.equal(v.running,false);
});
const startRally=(sport,settings={})=>go(fresh(),'new',{sport,bestOf:3,target:21,first:'home',...settings});
test('table tennis serves twice, then alternates every point after 10–10',()=>{
  let s=startRally('tabletennis');
  assert.equal(s.rally.server,'home');s=point(s,'away');
  assert.equal(s.rally.server,'home');s=point(s,'home');
  assert.equal(s.rally.server,'away');
  for(let i=0;i<9;i++)s=points(s,['home','away']);
  assert.deepEqual(s.rally.points,{home:10,away:10});assert.equal(s.rally.server,'home');
  s=point(s,'home');assert.equal(s.rally.server,'away');assert.equal(s.rally.games.home,0);
  s=point(s,'home');assert.equal(s.rally.games.home,1);assert.equal(s.rally.server,'away');
  s=go(s,'undo');assert.deepEqual(s.rally.points,{home:11,away:10});
});
test('table tennis accepts best of seven and requires four games',()=>{
  let s=startRally('tabletennis',{bestOf:7});
  s=sweep(s,'away',33);assert.equal(s.rally.winner,null);
  s=sweep(s,'away',11);assert.equal(s.rally.winner,'away');
  assert.equal(s.rally.history.length,4);
});
test('badminton rally winner serves; 21-point and 15-point formats close at their caps',()=>{
  for(const [target,cap] of [[21,30],[15,21]]){
    let s=startRally('badminton',{target,first:'away'});
    s=point(s,'home');assert.equal(s.rally.server,'home');s=point(s,'away');assert.equal(s.rally.server,'away');
    for(let i=1;i<cap-1;i++)s=points(s,['home','away']);
    assert.equal(s.rally.games.home,0);
    s=point(s,'home');
    assert.deepEqual(s.rally.history[0],{home:cap,away:cap-1});
    assert.equal(s.rally.first,'home');assert.equal(s.rally.server,'home');
  }
});
const startGrid=()=>go(fresh(),'new',{sport:'gridiron',minutes:15});
test('football americano drive and independent play clock; touchdown pauses game for the try',()=>{
  let s=go(startGrid(),'grid-drive',{side:'away',down:4,distance:'goal'});
  assert.deepEqual(s.grid.drive,{team:'away',down:4,distance:'goal'});
  s=go(s,'grid-play',{seconds:25});
  assert.equal(visual(s,3000).shotMs,23000);assert.equal(visual(s,3000).clockMs,900000);
  s=go(s,'toggle',{},3000);
  s=go(s,'grid-score',{side:'away',kind:'touchdown'},8000);
  assert.equal(s.away.score,6);assert.equal(s.grid.tryTeam,'away');
  assert.equal(visual(s,9000).clockMs,895000);assert.equal(visual(s,9000).running,false);
  assert.throws(()=>go(s,'toggle'),/try/);
  assert.throws(()=>go(s,'grid-score',{side:'home',kind:'extra'}),/non valido/);
  s=go(s,'grid-score',{side:'away',kind:'extra'});assert.equal(s.away.score,7);assert.equal(s.grid.tryTeam,null);
  s=go(s,'undo');assert.equal(s.away.score,6);assert.equal(s.grid.tryTeam,'away');
});
test('football americano defensive try, field goal, safety and half-time timeout reset',()=>{
  let s=startGrid();
  s=go(s,'grid-score',{side:'home',kind:'touchdown'});s=go(s,'grid-score',{side:'away',kind:'defensiveTwo'});
  s=go(s,'grid-score',{side:'away',kind:'fieldGoal'});s=go(s,'grid-score',{side:'home',kind:'safety'});
  assert.equal(s.home.score,8);assert.equal(s.away.score,5);
  for(let i=0;i<3;i++)s=go(s,'timeouts',{side:'home',value:1});
  assert.throws(()=>go(s,'timeouts',{side:'home',value:1}),/non valido/);
  s=go({...s,period:2,phase:'break'},'next');
  assert.equal(s.home.timeouts,0);assert.equal(s.period,3);
});
const startWater=()=>go(fresh(),'new',{sport:'waterpolo',minutes:8,full:28,short:18,exclusion:18});
test('water polo times possession and exclusions independently, then resets them on goal',()=>{
  let s=go(startWater(),'toggle');
  s=go(s,'suspension',{side:'away'},2000);
  s=go(s,'water-restart',{},2000);
  assert.equal(visual(s,3000).shotMs,26000);assert.deepEqual(visual(s,3000).suspensions.away,[17000]);
  s=go(s,'shot',{seconds:18},4000);
  assert.equal(visual(s,5000).shotMs,17000);
  s=go(s,'score',{side:'home',value:1},6000);
  const v=visual(s,7000);
  assert.equal(v.home.score,1);assert.equal(v.running,false);assert.equal(v.shotMs,28000);
  assert.deepEqual(v.suspensions.away,[]);
  s=go(s,'undo',{},7000);
  assert.equal(s.home.score,0);assert.deepEqual(visual(s,7000).suspensions.away,[14000]);
});
test('water polo tops up a short clock and ends a level match by shootout, not overtime',()=>{
  let s=go(startWater(),'toggle');
  s=go(s,'water-restart',{},23000);
  assert.equal(visual(s,23000).shotMs,18000);
  s={...s,period:4,phase:'break',clock:{end:null,ms:0}};
  assert.throws(()=>go(s,'next',{extra:true}),/rigori/);
  s=go(s,'shootout',{side:'away'});s=go(s,'kick',{side:'away',scored:true});
  assert.equal(s.shootout.next,'home');
});
test('logo sanitizer keeps valid image data and removes metadata',async()=>{
  const {cleanPng}=await import('./png.mjs');
  const raw=Buffer.from(png,'base64');
  assert.deepEqual(cleanPng(raw),raw);
  const {crc32}=await import('node:zlib');
  const note=Buffer.from('tEXtCopyright\0Example');
  const chunk=Buffer.alloc(note.length+8);
  chunk.writeUInt32BE(note.length-4);note.copy(chunk,4);
  chunk.writeUInt32BE(crc32(note),note.length+4);
  assert.deepEqual(cleanPng(Buffer.concat([raw.subarray(0,33),chunk,raw.subarray(33)])),raw);
  const broken=Buffer.from(raw);broken[45]^=1;assert.equal(cleanPng(broken),null);
});
