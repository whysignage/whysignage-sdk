import {racketSport,createRacket,racketPoint,racketView} from './racket.mjs';
export const rules = Object.freeze({
  basket: Object.freeze({ periods: 4, minutes: 10, extraMinutes: 5, label: 'QUARTO', short: 'Q', values: [1, 2, 3], shot: true }),
  futsal: Object.freeze({ periods: 2, minutes: 20, extraMinutes: 5, label: 'TEMPO', short: 'T', values: [1], shot: false })
});
const theme = { layout:'arena', bg:'#10182a', accent:'#e1fd57', fg:'#ffffff', homeColor:'#63caf7', awayColor:'#ff9474',
  homeName:'Casa', awayName:'Ospiti', event:'Campo centrale', homeLogo:null, awayLogo:null, sponsorLogo:null,
  sponsor:'', sponsorMode:'breaks' };
const timer = ms => ({ ms, end:null });
export const remaining = (c, now) => c.end === null ? c.ms : Math.max(0,c.end-now);
const pause = (c,n) => timer(remaining(c,n));
const run = (c,n) => ({ms:c.ms,end:n+c.ms});
const side = () => ({ score:0, fouls:0, timeouts:0 });
export function fresh(sport='basket', minutes=rules[sport]?.minutes||0, format) {
  if(racketSport(sport))return {version:1,sport,racket:createRacket(format),theme:{...theme},undo:null,rev:0};
  return {version:1,sport, minutes, phase:'ready',period:1,clock:timer(minutes*60000),
    shot:timer(24000),home:side(),away:side(),theme:{...theme},undo:null,rev:0};
}
class Invalid extends Error {}
export const reject = (message) => { throw new Invalid(message); };
const int = (v,lo,hi) => { if (!Number.isInteger(v) || v<lo || v>hi) reject('Valore non valido.'); return v; };
const text = (v,n,req=false) => {
  if(typeof v!=='string') reject('Testo non valido.');
  const s=v.trim();
  if ([...s].length>n || (req && !s) || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s)) reject('Testo non valido.');
  return s;
};
const of = (v, a) => { if (!a.includes(v)) reject('Scelta non valida.'); return v; };
const hex = v => { if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v)) reject('Colore non valido.'); return v; };
const lum = c => [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
  .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const ratio = (a,b) => (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
export function normalize(s,n) {
  if(!s.racket && s.phase==='live' && !remaining(s.clock,n)) {
    const next=structuredClone(s);
    next.phase='break'; next.clock=timer(0);next.shot=pause(next.shot,n);
    return next;
  }
  return s;
}
export function visual(s,n) {
  const {undo,clock,shot,...visible}=normalize(s,n);
  if(s.racket)return {...visible,racket:racketView(s.racket),phase:s.racket.phase,canUndo:!!undo};
  return {...visible, canUndo:!!undo,clockMs:remaining(clock,n),shotMs:remaining(shot,n),
    running:clock.end!==null,shotRunning:shot.end!==null&&remaining(shot,n)>0};
}
export function transition(old,c,n) {
  const s=structuredClone(normalize(old,n));
  const spec=rules[s.sport];
  if (!c || typeof c !=='object' || Array.isArray(c)) reject('Comando non valido.');
  const phase=s.racket?.phase||s.phase;
  const stopped = () => { if (phase==='live') reject('Metti prima in pausa il cronometro.'); };
  const playable = () => { if (phase==='final') reject('La partita è terminata.'); };
  if (c.type==='theme') {
    const t=c.theme;
    if(!t || typeof t!=='object' || Array.isArray(t)) reject('Grafica non valida.');
    const result={...s.theme,layout:of(t.layout,['arena','clean','compact']),
      bg:hex(t.bg),fg:hex(t.fg),accent:hex(t.accent),homeColor:hex(t.homeColor),awayColor:hex(t.awayColor),
      homeName:text(t.homeName,22,true),awayName:text(t.awayName,22,true),event:text(t.event,42),
      sponsor:text(t.sponsor,42),sponsorMode:of(t.sponsorMode,['always','breaks','off'])};
    for (const k of ['fg','accent','homeColor','awayColor']) if (ratio(result[k],result.bg)<4.5) reject('Aumenta il contrasto tra colori e sfondo.');
    s.theme=result;
  } else if (c.type==='logo') {
    const field=of(c.field,['homeLogo','awayLogo','sponsorLogo']);
    if(c.id!==null && (typeof c.id!=='string'||!/^\d{1,15}-[0-9a-f]{32}\.png$/.test(c.id))) reject('Logo non valido.');
    s.theme[field]=c.id;
  } else if (c.type==='new') {
    stopped();
    if(phase!=='ready' && c.confirm!==true) reject('Conferma la nuova partita.');
    const sport=of(c.sport,['basket','futsal','tennis','padel']);
    if(racketSport(sport)){
      const bestOf=of(c.bestOf,sport==='padel'?[3]:[3,5]);
      const deuce=of(c.deuce,sport==='padel'?['star','advantage','golden']:['advantage','golden']);
      const deciding=of(c.deciding,['regular','final10','match10']);
      return {...fresh(sport,0,{bestOf,deuce,deciding}),theme:s.theme,rev:old.rev+1};
    }
    return {...fresh(sport,int(c.minutes,1,60)),theme:s.theme,rev:old.rev+1};
  } else if(s.racket){
    if(c.type==='point'){
      playable();
      const side=of(c.side,['home','away']);
      s.undo=s.racket;s.racket=racketPoint(s.racket,side);
    }else if(c.type==='undo'){
      if(!s.undo)reject('Nessun punto da annullare.');
      s.racket=s.undo;s.undo=null;
    }else if(c.type==='toggle'){
      playable();
      s.racket.phase=phase==='live'?'break':'live';
    }else reject('Comando non disponibile per questo sport.');
  } else if(c.type==='toggle') {
    playable();
    if(s.phase==='live') {s.phase='paused'; s.clock=pause(s.clock,n); s.shot=pause(s.shot,n);}
    else if(remaining(s.clock,n)>0 && s.phase!=='break') {
      s.phase='live'; s.clock=run(s.clock,n);
      if(spec.shot&&s.shot.ms>0) s.shot=run(s.shot,n);
    } else reject('Prepara il periodo successivo o imposta il tempo.');
  } else if (c.type==='edit-clock') {
    stopped(); playable();
    s.clock=timer(int(c.seconds,0,3600)*1000); s.phase=c.seconds===0?'break':'paused';
  } else if(c.type==='shot') {
    playable();
    if(!spec.shot) reject('Cronometro di tiro non disponibile.');
    const seconds=of(c.seconds,[14,24]);
    s.shot=timer(seconds*1000);
    if(s.phase==='live') s.shot=run(s.shot,n);
  } else if(c.type==='next') {
    stopped(); playable();
    if (s.phase!=='break') reject('Chiudi il periodo portando il cronometro a zero.');
    if (s.period>=spec.periods && (c.extra!==true || s.home.score!==s.away.score)) reject('Il supplementare richiede parità e conferma.');
    if(s.period>=20) reject('Numero massimo di periodi raggiunto.');
    s.period++;s.clock=timer((s.period>spec.periods?spec.extraMinutes:s.minutes)*60000);s.shot=timer(24000);s.phase='ready';
    s.home.fouls=s.away.fouls=0;
    s.undo=null;
  } else if (c.type==='final') {
    stopped(); playable();
    if(c.confirm!==true) reject('Conferma la fine della partita.');
    s.phase='final';s.undo=null;
  } else if (c.type==='undo') {
    playable();
    if(!s.undo) reject('Nessuna variazione da annullare.');
    const {side,key,prev}=s.undo;s[side][key]=prev;s.undo=null;
  } else if (['score','fouls','timeouts'].includes(c.type)) {
    playable();
    const side=of(c.side,['home','away']), key=c.type;
    const value=of(c.value,key==='score'?spec.values:[1]);
    const prev=s[side][key];
    s[side][key]=int(prev+value,0,999);
    s.undo={side,key,prev};
    if(key==='timeouts'&&s.phase==='live') {s.phase='paused';s.clock=pause(s.clock,n);s.shot=pause(s.shot,n);}
  } else reject('Comando non riconosciuto.');
  s.rev=old.rev+1;return s;
}
export { Invalid };
