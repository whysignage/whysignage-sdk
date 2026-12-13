'use strict';
const $=q=>document.querySelector(q);
const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a;};
const isOperator=document.body.classList.contains('operator');
const board=$('.board'), health=$('#health');
const labels={basket:{normal:'QUARTO',periods:4,values:[1,2,3]},futsal:{normal:'TEMPO',periods:2,values:[1]}};
const fields=['layout','homeName','awayName','event','bg','fg','accent','homeColor','awayColor','sponsor','sponsorMode'];
const logoKeys=['homeLogo','awayLogo','sponsorLogo'];
const racketSport=s=>s==='tennis'||s==='padel';
const history=el('div','set-history');
const eventLabel=el('div','event'),line=el('div','scoreline'),center=el('div','center'),sponsor=el('div','sponsor');
const sponsorText=el('span'),sponsorImg=el('img');sponsorImg.alt='';
const clock=el('div','clock'),period=el('div','period'),shot=el('div','shot');
clock.setAttribute('aria-label','Cronometro di gara');shot.setAttribute('aria-label','Cronometro di tiro');
const teams={};
for(const side of ['home','away']){
  const box=el('div','team '+side), head=el('div','team-name'),logo=el('img'),name=el('span'),score=el('div','score'),stat=el('div','stat');
  logo.alt='';head.append(logo,name);box.append(head,score,stat);teams[side]={box,logo,name,score,stat};
}
center.append(clock,period,shot,history);line.append(teams.home.box,center,teams.away.box);sponsor.append(sponsorImg,sponsorText);
board.append(eventLabel,line,sponsor);
let state,last=0,dirty=false,token='',busy=false,setupSport='',graphicsReady=false,previewLogos={};
const timeout=3200;
function image(img,src){
  img.hidden=!src;
  if(src&&img.getAttribute('src')!==src)img.src=src;
  if(!src)img.removeAttribute('src');
}
function clockText(ms){
  const n=Math.max(0,Math.ceil(ms/1000));
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
function editable(t){return Object.fromEntries(fields.map(k=>[k,t.elements.namedItem(k).value]));}
function themeToForm(t){
  if(!isOperator)return;
  for(const field of fields)$('#theme').elements.namedItem(field).value=t[field];
}
function setText(node,s){s=String(s);if(node.textContent!==s)node.textContent=s;}
function announce(m,good=false){
  if(!isOperator)return;
  $('#notice').classList.toggle('ok',good);setText($('#notice'),m);
}
function displayURL(id){return id?'/logo/'+encodeURIComponent(id):'';}
function render(){
  const connected=state&&performance.now()-last<timeout;
  health.classList.toggle('ready',!!connected);
  setText(health,connected?(isOperator?'● '+(token?'Regia pronta':'Tabellone connesso'):''):(state?'Segnale perso · ultimo dato':'Connessione alla regia…'));
  if(!state)return;
  const s=state;
  const t=isOperator&&dirty?{...s.theme,...editable($('#theme'))}:s.theme;
  const elapsed=Math.min(timeout,performance.now()-last);
  const ms=s.clockMs-(s.running?elapsed:0);
  board.className='board '+t.layout;
  for(const [css,key] of [['--bg','bg'],['--fg','fg'],['--accent','accent'],['--home','homeColor'],['--away','awayColor']])
    if(board.style.getPropertyValue(css)!==t[key])board.style.setProperty(css,t[key]);
  const pending=(k)=>isOperator&&k in previewLogos ? previewLogos[k]?.url||'' : displayURL(s.theme[k]);
  const r=s.racket;
  setText(eventLabel,t.event);
  clock.hidden=!!r;history.hidden=!r;shot.hidden=s.sport!=='basket';
  board.classList.toggle('racket',!!r);
  if(r){
    const sport=s.sport==='tennis'?'Tennis':'Padel';
    const mode=r.phase==='final'?'FINALE':r.call||(r.tie?`TIE-BREAK A ${r.tie}`:`SET ${r.history.length+1}`);
    setText(period,sport+' · '+mode+(r.phase==='break'?' · Pausa':''));
    setText(history,r.history.map(h=>h.matchTie?`[${h.tie.home}–${h.tie.away}]`:`${h.games.home}–${h.games.away}${h.tie?` (${h.tie.home}–${h.tie.away})`:''}`).join('  ·  '));
  } else {
    setText(clock,clockText(ms));
    const spec=labels[s.sport];
    const phase=s.phase==='final'?' · FINALE':s.phase==='break'||(s.running&&ms<=0)?' · INTERVALLO':s.phase==='paused'?' · PAUSA':'';
    setText(period,(s.period>spec.periods?'SUPPL. '+(s.period-spec.periods):spec.normal+' '+s.period)+phase);
    setText(shot,'TIRO '+Math.max(0,Math.ceil((s.shotMs-(s.shotRunning?Math.min(elapsed,s.clockMs):0))/1000))+'″');
  }
  for(const side of ['home','away']){
    const b=teams[side], v=s[side];
    setText(b.name,t[side+'Name']);image(b.logo,pending(side+'Logo'));
    setText(b.score,r?(r.phase==='final'?r.sets[side]:r.points[side]):v.score);
    setText(b.stat,r?(r.phase==='final'?(r.winner===side?'Vincitore':'Set vinti'):('Game '+r.games[side]+'  ·  Set '+r.sets[side])):('Falli '+v.fouls+'  ·  Timeout '+v.timeouts));
  }
  const ad=t.sponsorMode==='always'||(t.sponsorMode==='breaks'&&(s.phase!=='live'||(!r&&ms<=0)));
  const adLogo=ad?pending('sponsorLogo'):'';
  sponsor.classList.toggle('active',!!(ad&&(t.sponsor||adLogo)));
  setText(sponsorText,ad?t.sponsor:'');image(sponsorImg,adLogo);
  if(isOperator){
    for(const side of ['home','away'])setText($('#title-'+side),s.theme[side+'Name']);
    setText($('[data-action="toggle"]'),r?(s.phase==='live'?'Ⅱ Intervallo':'▶ In gioco'):(s.running&&ms>0?'Ⅱ Pausa':'▶ Avvia'));
    $('#timed-setup').hidden=!!r;
    const active=!!connected&&!!token&&!busy;
    document.querySelectorAll('[data-action]').forEach(b=>{
      const a=b.dataset.action, live=r?s.phase==='live':s.running&&ms>0;
      b.disabled=!active||(a==='undo'&&!s.canUndo)||(live&&['next','edit-clock','final','new'].includes(a))||
        (s.phase==='final'&&!((r?['new','undo']:['new']).includes(a)))||(a==='next'&&s.phase!=='break'&&ms>0);
    });
    $('#theme button[type=submit]').disabled=!active||!dirty;
  }
}
function setupControls(s){
  if(setupSport===s.sport)return;
  setupSport=s.sport;
  const grid=$('#controls');grid.replaceChildren();
  const button=(action,name,side,value,klass)=>{
    const b=el('button',klass,name);b.type='button';b.dataset.action=action;
    if(side)b.dataset.side=side;if(value)b.dataset.value=value;return b;
  };
  function group(side){
    const box=el('section','ops'),h=el('h3');h.id='title-'+side;
    const points=el('div','actions points'),meta=el('div','actions meta');
    if(s.racket){
      const b=button('point','+ Punto',side);b.setAttribute('aria-label','Punto '+(side==='home'?'casa':'ospiti'));points.append(b);
      box.append(h,points);return box;
    }
    for(const v of labels[s.sport].values){
      const b=button('score','+'+v,side,v);b.setAttribute('aria-label','+'+v+' '+(side==='home'?'casa':'ospiti'));points.append(b);
    }
    meta.append(button('fouls','Fallo',side,1),button('timeouts','Timeout',side,1));box.append(h,points,meta);return box;
  }
  const timer=el('div','timer');
  timer.append(button('toggle','Avvia',null,null,'solid'),button('undo','↶ Annulla'));
  grid.append(group('home'),timer,group('away'));
  if(s.sport==='basket'){
    const a=el('div','shot-actions');a.append(el('span',null,'Reset tiro'),button('shot','24″',null,24),button('shot','14″',null,14));grid.append(a);
  }
}
function accept(next){
  if(state&&next.rev<state.rev)return;
  state=next;last=performance.now();
  if(isOperator){
    setupControls(state);
    if(!dirty)themeToForm(state.theme);
    if(!graphicsReady){$('#sport').value=state.sport;syncSetup();if(state.racket){$('#best').value=state.racket.bestOf;$('#deuce').value=state.racket.deuce;$('#deciding').value=state.racket.deciding;}else $('#minutes').value=state.minutes;graphicsReady=true;}
  }
  render();
}
async function requestState(){
  const r=await fetch('/state',{cache:'no-store',signal:AbortSignal.timeout(2100)});
  if(!r.ok)throw Error('Regia non raggiungibile.');
  accept(await r.json());
}
async function poll(){try{await requestState();}catch{}setTimeout(poll,420);}
async function command(payload){
  if(!token||!state)throw Error('Inserisci il codice regia.');
  const r=await fetch('/command',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
    body:JSON.stringify({rev:state.rev,command:payload}),signal:AbortSignal.timeout(8000)});
  if(r.status===401){token='';$('#auth').hidden=false;}
  const j=await r.json();if(!r.ok){if(r.status===409)await requestState();throw Error(j.error);}
  accept(j);return j;
}
async function operation(task){
  if(busy)return;
  busy=true;render();
  try{await task();announce('Salvato',true);}catch(e){announce(e.message);}
  finally{busy=false;render();}
}
function syncSetup(){
  const sport=$('#sport').value,racket=racketSport(sport);
  $('#minutes-label').hidden=racket;
  for(const id of ['best','deuce','deciding'])$('#'+id+'-label').hidden=!racket;
  if(racket){
    $('#best option[value="5"]').hidden=sport==='padel';
    $('#deuce option[value="star"]').hidden=sport!=='padel';
    $('#best').value='3';$('#deuce').value=sport==='padel'?'star':'advantage';$('#deciding').value='regular';
  } else $('#minutes').value=sport==='basket'?10:20;
}
if(isOperator){
  document.addEventListener('submit',e=>e.preventDefault());
  $('#auth').addEventListener('submit',e=>{
    e.preventDefault();token=$('#secret').value.trim();$('#secret').value='';$('#auth').hidden=true;
    announce('Codice inserito. Il primo salvataggio verifica l’accesso.',true);render();
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
    const {action,side,value}=b.dataset;const payload={type:action};
    if(side)payload.side=side;if(value)payload.value=Number(value);
    if(action==='shot')payload.seconds=Number(value);
    if(action==='edit-clock'){
      if(!$('#seconds').value){announce('Indica quanti secondi restano.');return;}
      payload.seconds=Number($('#seconds').value);
    }
    if(action==='next'&&state.period>=labels[state.sport].periods){
      if(!window.confirm('Iniziare un supplementare?'))return;payload.extra=true;
    }
    if(action==='new'||action==='final'){
      if(!window.confirm(action==='new'?'Iniziare una nuova partita e azzerare il risultato?':'Confermare la fine della partita?'))return;
      payload.confirm=true;
      if(action==='new'){
        payload.sport=$('#sport').value;
        if(racketSport(payload.sport)){payload.bestOf=Number($('#best').value);payload.deuce=$('#deuce').value;payload.deciding=$('#deciding').value;}
        else payload.minutes=Number($('#minutes').value);
      }
    }
    operation(()=>command(payload));
  });
  $('#sport').addEventListener('change',syncSetup);
  const form=$('#theme');
  const stage=(key,item)=>{
    if(previewLogos[key])URL.revokeObjectURL(previewLogos[key].url);
    previewLogos[key]=item;dirty=true;render();
  };
  for(const key of logoKeys){
    const file=form.elements.namedItem(key);
    file.addEventListener('change',async()=>{
      const f=file.files[0];file.value='';if(!f||busy)return;
      if(f.size>5000000||!['image/png','image/jpeg','image/webp'].includes(f.type)){announce('Usa PNG, JPEG o WebP fino a 5 MB.');return;}
      try{
        const bitmap=await createImageBitmap(f);
        const scale=Math.min(1,360/Math.max(bitmap.width,bitmap.height));
        const canvas=el('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
        if(!blob||blob.size>250000){announce('Logo troppo ricco di dettagli. Usa un file più semplice.');return;}
        stage(key,{blob,url:URL.createObjectURL(blob)});
      }catch{announce('Il file non è un’immagine valida.');}
    });
  }
  form.addEventListener('input',e=>{if(fields.includes(e.target.name)){dirty=true;render();}});
  form.addEventListener('click',e=>{if(e.target.dataset.logo&&!busy)stage(e.target.dataset.logo,null);});
  function clearDraft(){for(const item of Object.values(previewLogos))if(item)URL.revokeObjectURL(item.url);previewLogos={};dirty=false;themeToForm(state.theme);render();}
  $('#reset').addEventListener('click',()=>{if(state&&!busy)clearDraft();});
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!dirty)return;
    operation(async()=>{
      const theme=editable(form), uploads={};
      for(const [field,item] of Object.entries(previewLogos)){
        if(!item){uploads[field]=null;continue;}
        const bytes=new Uint8Array(await item.blob.arrayBuffer());
        let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
        uploads[field]=btoa(binary);
      }
      await command({type:'graphics',theme,uploads});
      clearDraft();
    });
  });
}
poll();
setInterval(render,100);
