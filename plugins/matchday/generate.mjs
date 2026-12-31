import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const sha='af154ab0a7d7cad56b2c0d6d7117812d9e94ed43';
const source=process.argv[2]??'.';
const read=f=>execFileSync('git',['-C',source,'show',sha+':examples/matchday/public/'+f],{encoding:'utf8'});
const full=read('ui.js');
const i=full.indexOf('  if(isOperator){\n    for(const side');
if(i<0)throw Error('Pilot renderer boundary missing');
const view=full.slice(0,i)+'}\n';
const logo=view.replace('const isOperator=document.body.classList.contains(\'operator\');','const isOperator=false;')
  .replace("function displayURL(id){return id?'/logo/'+encodeURIComponent(id):'';}","function displayURL(id){return id ? (images.get(id) || '') : '';}")
  .replace("const timeout=3200;","const timeout=4000;\nconst images=new Map();")
  .replace(":(state?'Segnale perso · ultimo dato':'Connessione alla regia…')",":(state?'Segnale perso · ultimo dato':'Tabellone in attesa…')");
const behavior=`
let channel;
function onHost(e){
  if(e.source!==window.parent||e.data?.type!=='whysignage:matchday:connect'||!e.ports?.[0]||channel)return;
  channel=e.ports[0];
  window.removeEventListener('message',onHost);
  channel.onmessage=({data})=>{
    if(data?.type==='matchday:clear'){
      state=undefined;last=0;board.hidden=true;
      for(const src of images.values())URL.revokeObjectURL(src);images.clear();render();return;
    }
    if(data?.type!=='matchday:state'||!data.state||typeof data.state.rev!=='number'||!data.state.theme)return;
    const active=new Set([data.state.theme.homeLogo,data.state.theme.awayLogo,data.state.theme.sponsorLogo].filter(Boolean));
    for(const [id,src] of images)if(!active.has(id)){URL.revokeObjectURL(src);images.delete(id);}
    for(const [id,blob] of data.images??[])if(active.has(id)&&blob instanceof Blob&&blob.type==='image/png'&&blob.size<=250000&&!images.has(id))images.set(id,URL.createObjectURL(blob));
    state=data.state;last=performance.now();board.hidden=false;render();
  };
  channel.start();
}
if(window.parent!==window)window.addEventListener('message',onHost);
setInterval(render,100);
`;
const css=read('style.css');
if(/<\/script|<\/style/i.test(logo+behavior+css))throw Error('Unexpected raw text delimiter');
const doc=`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src blob: data:;connect-src 'none';form-action 'none';base-uri 'none'"><title>Matchday | Tabellone</title><style>${css}</style></head>
<body class="display"><main class="board" aria-label="Tabellone partita" hidden></main><p id="health" aria-live="polite">Tabellone in attesa…</p><script>${logo}\n${behavior}</script></body></html>\n`;
writeFileSync(new URL('../../examples/matchday/display-upstream.html',import.meta.url),doc);
