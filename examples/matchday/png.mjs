import {inflateSync,crc32} from 'node:zlib';
const signature=Buffer.from('89504e470d0a1a0a','hex');
// Accept the bounded non-interlaced, 8-bit RGB/gray canvas subset, and strip metadata.
export function cleanPng(raw){
  if(raw.length<45||raw.length>250000||!raw.subarray(0,8).equals(signature))return null;
  let start=8,header,width,height,channels,done=false,hadData=false,idatEnded=false;
  const data=[],out=[signature];
  while(start+12<=raw.length){
    const len=raw.readUInt32BE(start),end=start+12+len;
    if(end>raw.length)return null;
    const type=raw.toString('ascii',start+4,start+8),payload=raw.subarray(start+8,end-4);
    if(!/^[A-Za-z]{4}$/.test(type)||crc32(raw.subarray(start+4,end-4))!==raw.readUInt32BE(end-4))return null;
    if(!header&&type!=='IHDR')return null;
    if(type==='IHDR'){
      if(header||len!==13)return null;
      width=payload.readUInt32BE(0);height=payload.readUInt32BE(4);
      channels=new Map([[0,1],[2,3],[4,2],[6,4]]).get(payload[9]);
      if(!width||width>512||!height||height>512||!channels||payload[8]!==8||payload[10]||payload[11]||payload[12])return null;
      header=true;out.push(raw.subarray(start,end));
    }else if(type==='IDAT'){
      if(idatEnded||!len)return null;
      hadData=true;data.push(payload);out.push(raw.subarray(start,end));
    }else if(type==='IEND'){
      if(!hadData||len!==0||end!==raw.length)return null;
      out.push(raw.subarray(start,end));done=true;break;
    }else{
      if(type[0]===type[0].toUpperCase())return null;
      if(hadData)idatEnded=true;
    }
    start=end;
  }
  if(!done)return null;
  const row=width*channels+1,expected=row*height;
  try {
    const raster=inflateSync(Buffer.concat(data),{maxOutputLength:expected});
    if(raster.length!==expected)return null;
    for(let i=0;i<raster.length;i+=row)if(raster[i]>4)return null;
  }catch{return null;}
  return Buffer.concat(out);
}
