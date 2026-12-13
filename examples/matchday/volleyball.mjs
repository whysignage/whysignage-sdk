const pair=()=>({home:0,away:0});
export function createVolley(bestOf=5){
  return {bestOf,points:pair(),sets:pair(),timeouts:pair(),history:[],phase:'ready',winner:null};
}
export function volleyTarget(v){return v.sets.home+v.sets.away===v.bestOf-1?15:25;}
export function volleyChange(v,side,type){
  const next=structuredClone(v),other=side==='home'?'away':'home';
  if(type==='timeout'){
    next.timeouts[side]++;
    next.phase='break';
    return next;
  }
  next.phase='live';
  if(++next.points[side]>=volleyTarget(v)&&next.points[side]-next.points[other]>=2){
    next.history.push({...next.points});
    next.sets[side]++;
    next.points=pair();
    next.timeouts=pair();
    if(next.sets[side]>next.bestOf/2){next.phase='final';next.winner=side;}
    else next.phase='break';
  }
  return next;
}
