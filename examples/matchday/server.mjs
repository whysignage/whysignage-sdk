import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,timingSafeEqual} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {fresh,transition,visual,Invalid} from './match.mjs';
const web=new URL('./public/',import.meta.url);
const files=new Map([['/',['operator.html','text/html']],['/display',['display.html','text/html']],
  ['/style.css',['style.css','text/css']],['/ui.js',['ui.js','text/javascript']]]);
const hash=v=>createHash('sha256').update(v).digest();
const pngHeader=Buffer.from('89504e470d0a1a0a0000000d49484452','hex');
const isPNG=b=>b.length>=45 && b.length<=250000 && b.subarray(0,16).equals(pngHeader) &&
  [b.readUInt32BE(16),b.readUInt32BE(20)].every(n=>n>0&&n<=512) &&
  b.subarray(-12).equals(Buffer.from('0000000049454e44ae426082','hex'));
const maxBody=1010000;
const logoFields=['homeLogo','awayLogo','sponsorLogo'];
class RequestError extends Error {
  constructor(status,message){super(message);this.status=status;}
}
async function body(req){
  if(req.headers['content-type']!=='application/json') throw new RequestError(415,'Richiesta non valida.');
  if(Number(req.headers['content-length'])>maxBody) throw new RequestError(413,'File troppo grande.');
  let size=0; const chunks=[];
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    if((size+=chunk.length)>maxBody){req.resume();throw new RequestError(413,'File troppo grande.');}
    chunks.push(chunk);
  }
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new RequestError(400,'JSON non valido.');}
}
function origin(v,{display=false}={}){
  const u=new URL(v);
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||v!==u.origin|| (display&&!/^[a-z0-9.:\[\]_-]+$/i.test(u.host)))
    throw new Error('Specify an exact origin (scheme, host, optional port), without a path.');
  return u;
}
export async function makeMatchday({dataDir,token,operatorOrigin,displayAncestors=[],now=Date.now,demo=false}){
  if(typeof token!=='string'|| !/^[0-9a-f]{48,128}$/i.test(token)) throw new Error('MATCHDAY_TOKEN must be at least 48 hex characters.');
  const tokenHash=hash('Bearer '+token);
  const target=origin(operatorOrigin);
  const frameOrigins=displayAncestors.map(v=>origin(v,{display:true}).origin);
  await fs.mkdir(dataDir,{recursive:true,mode:0o700});
  const persisted=path.join(dataDir,'match.json');
  let s;
  try{s=JSON.parse(await fs.readFile(persisted,'utf8')); if(s.version!==1)throw new Error('Unsupported saved match.');}
  catch(e){if(e.code!=='ENOENT')throw e;s=fresh();
    if(demo){s.home.score=24;s.away.score=18;s.period=2;s.clock.ms=522000;s.phase='paused';
      Object.assign(s.theme,{homeName:'Tenerife',awayName:'Arena',event:'Campo centrale',sponsor:'Palestra Aurora',sponsorMode:'always'});}
  }
  const snapshots=new Map();
  for(const [url,[file,type]] of files) snapshots.set(url,[await fs.readFile(new URL(file,web)),type]);
  let writing=Promise.resolve();
  const writeOperation=fn=>{const p=writing.then(fn);writing=p.catch(()=>{});return p;};
  const json=(res,code,value)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(value));};
  return http.createServer({requestTimeout:10000,headersTimeout:5000}, async(req,res)=>{
    const u=req.url;
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
    const ancestors=u==='/display'&&frameOrigins.length ? frameOrigins.join(' ') : "'none'";
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors "+ancestors);
    if(ancestors==="'none'")res.setHeader('X-Frame-Options','DENY');
    try{
      if(req.method==='GET'){
        if(snapshots.has(u)){const [bytes,type]=snapshots.get(u);res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});return res.end(bytes);}
        if(u==='/state') return json(res,200,visual(s,now()));
        const m=/^\/logo\/(\d{1,15}-[0-9a-f]{32}\.png)$/.exec(u);
        if(m && [s.theme.homeLogo,s.theme.awayLogo,s.theme.sponsorLogo].includes(m[1])){
          const bytes=await fs.readFile(path.join(dataDir,m[1])).catch(()=>null);
          if(bytes){res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'private, max-age=86400, immutable'});return res.end(bytes);}
        }
      } else if(req.method==='POST' && u==='/command'){
        if(req.headers.origin!==target.origin || req.headers.host!==target.host) return json(res,403,{error:'Origine non autorizzata.'});
        if(!timingSafeEqual(hash(req.headers.authorization||''),tokenHash))return json(res,401,{error:'Codice regia non valido.'});
        const op=await body(req);
        const snapshot=await writeOperation(async()=>{
          if(op?.rev!==s.rev)throw new RequestError(409,'Aggiornato da un’altra regia. Controlla prima di riprovare.');
          const command=op.command;
          const time=now();
          let next;
          const writes=new Map();
          if(command?.type==='graphics'){
            next=transition(s,{type:'theme',theme:command.theme},time);
            if(!command.uploads||typeof command.uploads!=='object'||Array.isArray(command.uploads))
              throw new RequestError(400,'Loghi non validi.');
            for(const [field,png] of Object.entries(command.uploads)){
              if(!logoFields.includes(field) || (png!==null && (typeof png!=='string'||!/^([A-Za-z0-9+/]+={0,2})$/.test(png))))
                throw new RequestError(400,'Scegli un PNG valido.');
              const bytes=png===null?null:Buffer.from(png,'base64');
              if(bytes&&!isPNG(bytes))throw new RequestError(400,'Logo PNG non valido o troppo grande.');
              const id=bytes?`${s.rev+1}-${hash(bytes).toString('hex').slice(0,32)}.png`:null;
              next.theme[field]=id;
              if(bytes)writes.set(path.join(dataDir,id),bytes);
            }
          } else {
            if(['logo','theme'].includes(command?.type))throw new RequestError(400,'Usa Applica grafica.');
            next=transition(s,command,time);
          }
          const nonce=path.join(dataDir,'match.next');
          try{
            for(const [target,bytes] of writes)await fs.writeFile(target,bytes,{mode:0o600});
            await fs.writeFile(nonce,JSON.stringify(next),{mode:0o600});
            await fs.rename(nonce,persisted);
          } catch(e) {
            for(const target of writes.keys())await fs.unlink(target).catch(()=>{});
            throw e;
          }
          const old=s;s=next;
          const liveIds=new Set(logoFields.map(k=>s.theme[k]));
          for(const id of new Set(logoFields.map(k=>old.theme[k]))){
            if(id&&!liveIds.has(id))await fs.unlink(path.join(dataDir,id)).catch(()=>{});
          }
          return visual(s,now());
        });
        return json(res,200,snapshot);
      }
      return json(res,404,{error:'Non trovato.'});
    } catch(e) {
      if(e instanceof Invalid)return json(res,400,{error:e.message});
      if(e instanceof RequestError)return json(res,e.status,{error:e.message});
      console.error('Matchday:',e.code||e.name);
      return json(res,500,{error:'Impossibile salvare. Nessuna modifica applicata.'});
    }
  });
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const bind=process.env.MATCHDAY_BIND||'127.0.0.1';
  const port=Number(process.env.PORT||8724);
  const operatorOrigin=process.env.MATCHDAY_ORIGIN||`http://127.0.0.1:${port}`;
  if(!['127.0.0.1','::1'].includes(bind) && !operatorOrigin.startsWith('https://'))
    throw new Error('LAN operation requires an HTTPS reverse proxy. Keep Matchday on loopback behind the proxy.');
  const demo=process.env.MATCHDAY_DEMO==='1';
  if(demo&&!['127.0.0.1','::1'].includes(bind))throw new Error('Demo is local only.');
  const dataDir=process.env.MATCHDAY_DATA||fileURLToPath(new URL(demo?'./.demo-data':'./.matchday-data',import.meta.url));
  const app=await makeMatchday({token:process.env.MATCHDAY_TOKEN,dataDir,operatorOrigin,
    displayAncestors:(process.env.MATCHDAY_FRAME_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean),demo});
  app.listen(port,bind,()=>console.log('WhySignage Matchday is listening on',app.address().address,app.address().port));
}
