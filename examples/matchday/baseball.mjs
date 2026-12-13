export const atBat = b => b.half==='top'?'away':'home';
export function createBaseball(innings=9){
  return {innings,inning:1,half:'top',balls:0,strikes:0,outs:0,
    bases:[false,false,false],inningsRuns:[{home:null,away:0}],runs:{home:0,away:0},phase:'ready',winner:null};
}
function finish(b){
  b.phase='final';b.winner=b.runs.home>b.runs.away?'home':'away';return b;
}
export function baseballChange(before, action, assert){
  const b=structuredClone(before), batting=atBat(b);
  b.phase='live';
  if(action.type==='ball'){
    assert(b.balls<4,'Conferma il nuovo battitore prima di continuare.');
    b.balls++;
  }else if(action.type==='strike'){
    assert(b.strikes<3,'Conferma l’esito prima di continuare.');
    b.strikes++;
  }else if(action.type==='foul'){
    if(b.strikes<2)b.strikes++;
  }else if(action.type==='batter'){
    b.balls=b.strikes=0;
  }else if(action.type==='base'){
    assert([1,2,3].includes(action.base),'Base non valida.');
    b.bases[action.base-1]=!b.bases[action.base-1];
  }else if(action.type==='run'){
    assert(b.runs[batting]<999,'Punteggio massimo raggiunto.');
    b.runs[batting]++;b.inningsRuns[b.inning-1][batting]++;
    if(b.half==='bottom'&&b.inning>=b.innings&&b.runs.home>b.runs.away)return finish(b);
  }else if(action.type==='out'){
    b.outs++;b.balls=b.strikes=0;
    if(b.outs===3){
      b.phase='break';b.outs=0;b.bases.fill(false);
      if(b.half==='top'){
        if(b.inning>=b.innings&&b.runs.home>b.runs.away)return finish(b);
        b.half='bottom';b.inningsRuns[b.inning-1].home=0;
      }else{
        if(b.inning>=b.innings&&b.runs.home!==b.runs.away)return finish(b);
        assert(b.inning<99,'Numero massimo di inning raggiunto.');
        b.half='top';b.inning++;b.inningsRuns.push({home:null,away:0});
      }
    }
  }else if(action.type==='toggle')b.phase=before.phase==='live'?'break':'live';
  return b;
}
