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
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6zGcAAAAASUVORK5CYII=';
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
  const get=()=>fetch(net+'/state').then(r=>r.json());
  const post=(rev,command)=>new Promise((resolve,reject)=>{
    import('node:http').then(({request})=>{
      const req=request(net+'/command',{method:'POST',headers},res=>{
        let data='';
        res.on('data',c=>{data+=c;});
        res.on('end',()=>resolve({status:res.statusCode,data:JSON.parse(data)}));
      });
      req.on('error',reject);req.end(JSON.stringify({rev,command}));
    },reject);
  });
  assert.equal((await fetch(net+'/')).headers.get('x-frame-options'),'DENY');
  assert.match((await fetch(net+'/display')).headers.get('content-security-policy'),/frame-ancestors https:\/\/player.example.test/);
  assert.equal((await get()).home.score,0);
  const a=await post(0,{type:'score',side:'home',value:3});
  assert.equal(a.status,200);assert.equal(a.data.home.score,3);
  assert.deepEqual(await Promise.all([get(),get()]),[a.data,a.data]);
  assert.equal((await post(0,{type:'score',side:'home',value:3})).status,409);
  assert.equal((await post(1,{type:'graphics',theme:{...a.data.theme,homeName:'Azul'},uploads:{sponsorLogo:'AAAAAAAAAAAA'}})).status,400);
  assert.equal((await get()).theme.homeName,'Casa');
  const g=await post(1,{type:'graphics',theme:{...a.data.theme,homeName:'Azul'},uploads:{sponsorLogo:png}});
  assert.equal(g.status,200);assert.equal(g.data.theme.homeName,'Azul');
  assert.equal((await fetch(net+'/logo/'+g.data.theme.sponsorLogo)).headers.get('content-type'),'image/png');
  assert.equal((await post(2,{type:'toggle'})).status,200);
  await stop();n=5400;await start();
  const resumed=await get();
  assert.equal(resumed.clockMs,595600);assert.equal(resumed.home.score,3);assert.equal(resumed.theme.homeName,'Azul');
  const removed=await post(3,{type:'graphics',theme:resumed.theme,uploads:{sponsorLogo:null}});
  assert.equal(removed.status,200);assert.equal(removed.data.theme.sponsorLogo,null);
  assert.equal((await fetch(net+'/logo/'+g.data.theme.sponsorLogo)).status,404);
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
