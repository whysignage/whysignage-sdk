export const gridPoints=Object.freeze({touchdown:6,fieldGoal:3,safety:2,extra:1,two:2,defensiveTwo:2});
export const emptyDrive=()=>({team:null,down:null,distance:null});
export const gridState=()=>({drive:emptyDrive(),tryTeam:null,flag:false});
