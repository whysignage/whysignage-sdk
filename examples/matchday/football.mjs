const rival=side=>side==='home'?'away':'home';
export const shootout=first=>({next:first,home:[],away:[],winner:null});
export function shoot(s,side,scored){
  const next=structuredClone(s);
  next[side].push(scored);
  next.next=rival(side);
  const a=next.home.filter(Boolean).length,b=next.away.filter(Boolean).length;
  const h=next.home.length,v=next.away.length;
  if (h<=5&&v<=5){
    if(a>b+5-v)next.winner='home';
    if(b>a+5-h)next.winner='away';
  } else if(h===v&&a!==b)next.winner=a>b?'home':'away';
  if(next.winner)next.next=null;
  return next;
}
