export const racketSport = sport => sport==='tennis'||sport==='padel';
const pair=()=>({home:0,away:0});
export function createRacket({bestOf=3,deuce='advantage',deciding='regular'}={}){
  return {bestOf,deuce,deciding,games:pair(),points:pair(),sets:pair(),history:[],deuces:0,phase:'ready',winner:null};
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
  out.phase='live';
  const p=out.points;
  p[side]++;
  if(target){
    if(p[side]>=target&&p[side]-p[other]>=2){
      const matchTie=r.sets.home+r.sets.away===r.bestOf-1&&r.deciding==='match10';
      if(!matchTie)out.games[side]++;
      return finishSet(out,side,{...p},matchTie);
    }
    return out;
  }
  if(p.home===p.away&&p.home>=3)out.deuces=Math.min(3,r.deuces+1);
  const decider=(r.deuce==='golden'&&r.deuces>=1)||(r.deuce==='star'&&r.deuces>=3);
  if(p[side]>=4&&(p[side]-p[other]>=2||decider)){
    out.games[side]++;out.deuces=0;out.points=pair();
    if(out.games[side]>=6&&out.games[side]-out.games[other]>=2)return finishSet(out,side,null,false);
  } else if(p.home===p.away&&p.home>3){
    out.points={home:3,away:3}; // A deuce cycle has no effect on future advantage scoring.
  }
  return out;
}
function finishSet(out,side,tie,matchTie){
  out.history.push({games:{...out.games},tie,matchTie});out.sets[side]++;
  out.games=pair();out.points=pair();out.deuces=0;
  if(out.sets[side]>out.bestOf/2){out.winner=side;out.phase='final';}
  else out.phase='break';
  return out;
}
export function racketView(r) {
  const tie=tieTarget(r), points=pair();
  for(const s of ['home','away']){
    if(tie)points[s]=r.points[s];
    else if(r.points[s]>=3&&r.points[rival(s)]>=3)points[s]=r.points[s]>r.points[rival(s)]?'AD':40;
    else points[s]=[0,15,30,40][Math.min(3,r.points[s])];
  }
  const decider=!tie&&r.points.home===3&&r.points.away===3;
  const call=decider&&r.deuce==='golden'?'PUNTO D’ORO':decider&&r.deuce==='star'&&r.deuces===3?'STAR POINT':null;
  return {...r,points,tie,call};
}
