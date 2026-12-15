const pair=()=>({home:0,away:0});
export function createVolley(bestOf=5,first='home'){
  return {bestOf,first,server:first,points:pair(),sets:pair(),timeouts:pair(),subs:pair(),fouls:pair(),yellow:pair(),red:pair(),history:[],phase:'ready',winner:null};
}
export function volleyTarget(v){return v.sets.home+v.sets.away===v.bestOf-1?15:25;}
export function volleyChange(v,side,type){
  const next=structuredClone(v),other=side==='home'?'away':'home';
  if(!next.first)next.first='home';
  if(!next.server)next.server=next.first;
  if(!next.subs)next.subs=pair();
  if(!next.fouls)next.fouls=pair();
  if(!next.yellow)next.yellow=pair();
  if(!next.red)next.red=pair();
  if(type==='timeout'){
    next.timeouts[side]++;
    next.phase='break';
    return next;
  }
  next.phase='live';
  next.server=side;
  if(++next.points[side]>=volleyTarget(v)&&next.points[side]-next.points[other]>=2){
    next.history.push({...next.points});
    next.sets[side]++;
    next.points=pair();
    next.timeouts=pair();
    next.subs=pair();
    next.fouls=pair();
    const nextFirst=next.first==='home'?'away':'home';
    next.first=nextFirst;next.server=nextFirst;
    if(next.sets[side]>next.bestOf/2){next.phase='final';next.winner=side;}
    else next.phase='break';
  }
  return next;
}
export function volleyView(v){
  let call=null,callSide=null;
  if(v.phase!=='final'){
    for(const s of ['home','away']){
      const next=volleyChange(v,s,'point');
      if(next.winner===s){call='MATCH POINT';callSide=s;break;}
      if(next.sets[s]>v.sets[s]){call='SET POINT';callSide=s;}
    }
  }
  return {first:v.first||'home',server:v.server||v.first||'home',subs:v.subs||pair(),fouls:v.fouls||pair(),yellow:v.yellow||pair(),red:v.red||pair(),...v,target:volleyTarget(v),call,callSide};
}
