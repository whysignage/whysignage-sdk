export const rugbyPoints=Object.freeze({try:5,conversion:2,penaltyTry:7,penaltyGoal:3,drop:3});
export const elapsedSport=sport=>sport==='football'||sport==='rugby';
export const expiryMap=(arr,remaining)=>arr.map(p=>({...p,ms:remaining-p.threshold})).filter(p=>p.ms>0);
export const shiftPenalties=(arr,current,next)=>arr.filter(p=>p.threshold<current).map(p=>({...p,threshold:p.threshold+next-current}));
