const pair=()=>({home:0,away:0});
const rival=side=>side==='home'?'away':'home';
export const rallySport = sport => sport==='tabletennis'||sport==='badminton';
export function createRally(sport,{bestOf=3,target=21,first='home'}={}){
  return {sport,bestOf,target:sport==='tabletennis'?11:target,first,server:first,
    points:pair(),games:pair(),timeouts:pair(),fouls:pair(),yellow:pair(),red:pair(),history:[],phase:'ready',winner:null};
}
export function rallyPoint(r,side) {
  const next=structuredClone(r),other=rival(side);
  if(!next.timeouts)next.timeouts=pair();
  if(!next.fouls)next.fouls=pair();
  if(!next.yellow)next.yellow=pair();
  if(!next.red)next.red=pair();
  next.phase='live';
  const p=++next.points[side],o=next.points[other];
  const cap=next.sport==='badminton'?(next.target===21?30:21):Infinity;
  if((p>=next.target&&p-o>=2)||p>=cap){
    next.history.push({...next.points});next.games[side]++;
    next.phase='break';next.points=pair();
    if(next.sport==='badminton')next.timeouts=pair();
    next.first=next.sport==='tabletennis'?rival(r.first):side;
    next.server=next.first;
    if(next.games[side]>next.bestOf/2){next.phase='final';next.winner=side;}
  }else if(next.sport==='badminton'){
    next.server=side;
  }else{
    const total=p+o;
    next.server=(total>=20?(total-20)%2:Math.floor(total/2)%2)?rival(next.first):next.first;
  }
  return next;
}
export function rallyView(r){
  let call=null,callSide=null;
  if(r.phase!=='final'){
    for(const s of ['home','away']){
      const next=rallyPoint(r,s);
      if(next.winner===s){call='MATCH POINT';callSide=s;break;}
      if(next.games[s]>r.games[s]){call='GAME POINT';callSide=s;}
    }
  }
  return {timeouts:r.timeouts||pair(),fouls:r.fouls||pair(),yellow:r.yellow||pair(),red:r.red||pair(),...r,call,callSide};
}
