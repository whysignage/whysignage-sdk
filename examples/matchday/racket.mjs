export const racketSport = sport => sport==='tennis'||sport==='padel';
const pair=()=>({home:0,away:0});
export function createRacket({bestOf=3,deuce='advantage',deciding='regular',first='home'}={}){
  return {bestOf,deuce,deciding,server:first,tieServer:null,secondServe:false,games:pair(),points:pair(),sets:pair(),warnings:pair(),aces:pair(),doubleFaults:pair(),history:[],deuces:0,phase:'ready',winner:null};
}
const rival = side => side==='home'?'away':'home';
export function tieTarget(r){
  if(r.phase==='final')return 0;
  const deciding=r.sets.home+r.sets.away===r.bestOf-1;
  if(deciding&&r.deciding==='match10')return 10;
  if(r.games.home===6&&r.games.away===6)return deciding&&r.deciding==='final10'?10:7;
  return 0;
}
export function racketPoint(r,side){
  const out=structuredClone(r),other=rival(side),target=tieTarget(r);
  if(!out.server)out.server='home';
  if(!out.warnings)out.warnings=pair();
  if(!out.aces)out.aces=pair();
  if(!out.doubleFaults)out.doubleFaults=pair();
  out.secondServe=false;
  out.phase='live';
  const p=out.points;
  p[side]++;
  if(target){
    const base=r.tieServer||out.server;
    out.tieServer=base;
    if(p[side]>=target&&p[side]-p[other]>=2){
      const matchTie=r.sets.home+r.sets.away===r.bestOf-1&&r.deciding==='match10';
      if(!matchTie)out.games[side]++;
      out.server=rival(base);out.tieServer=null;
      return finishSet(out,side,{...p},matchTie);
    }
    const total=p.home+p.away;
    out.server=total===0?base:(Math.floor((total+1)/2)%2===1?rival(base):base);
    return out;
  }
  if(p.home===p.away&&p.home>=3)out.deuces=Math.min(3,r.deuces+1);
  const decider=(r.deuce==='golden'&&r.deuces>=1)||(r.deuce==='star'&&r.deuces>=3);
  if(p[side]>=4&&(p[side]-p[other]>=2||decider)){
    out.games[side]++;out.deuces=0;out.points=pair();
    out.server=rival(out.server);
    if(out.games[side]>=6&&out.games[side]-out.games[other]>=2)return finishSet(out,side,null,false);
    if(tieTarget(out))out.tieServer=out.server;
  } else if(p.home===p.away&&p.home>3){
    out.points={home:3,away:3}; // A deuce cycle has no effect on future advantage scoring.
  }
  return out;
}
function finishSet(out,side,tie,matchTie){
  out.history.push({games:{...out.games},tie,matchTie});out.sets[side]++;
  out.games=pair();out.points=pair();out.deuces=0;out.secondServe=false;
  if(out.sets[side]>out.bestOf/2){out.winner=side;out.phase='final';}
  else{
    out.phase='break';
    if(tieTarget(out))out.tieServer=out.server;
  }
  return out;
}
export function racketView(r) {
  const tie=tieTarget(r), points=pair();
  const server=r.server||'home';
  for(const s of ['home','away']){
    if(tie)points[s]=r.points[s];
    else if(r.points[s]>=3&&r.points[rival(s)]>=3)points[s]=r.points[s]>r.points[rival(s)]?'AD':40;
    else points[s]=[0,15,30,40][Math.min(3,r.points[s])];
  }
  const decider=!tie&&r.points.home===3&&r.points.away===3;
  const call=decider&&r.deuce==='golden'?'PUNTO D’ORO':decider&&r.deuce==='star'&&r.deuces===3?'STAR POINT':null;
  let pointCall=null,pointSide=null;
  if(r.phase!=='final'){
    const rank={ 'MATCH POINT':3, 'SET POINT':2, 'BREAK POINT':1 };
    for(const s of ['home','away']){
      const next=racketPoint(r,s);
      let kind=null;
      if(next.winner===s)kind='MATCH POINT';
      else if(next.sets[s]>r.sets[s])kind='SET POINT';
      else if(!tie&&s!==server&&next.games[s]>r.games[s])kind='BREAK POINT';
      if(kind&&(!pointCall||rank[kind]>rank[pointCall])){pointCall=kind;pointSide=s;}
    }
  }
  return {server,tieServer:r.tieServer||null,secondServe:!!r.secondServe,warnings:r.warnings||pair(),aces:r.aces||pair(),doubleFaults:r.doubleFaults||pair(),...r,points,tie,call,pointCall,pointSide};
}
