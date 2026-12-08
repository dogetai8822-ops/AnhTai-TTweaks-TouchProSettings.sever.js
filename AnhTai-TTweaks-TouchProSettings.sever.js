unction rlyxHash(input){
  let h = 0x811c9dc5;
  for(let i=0;i<input.length;i++){
    h ^= input.charCodeAt(i);
    h = (h*0x01000193)>>>0;
  }
  return h.toString(16).toUpperCase();
}

const PRXD_BUFFER = new Uint8Array(512);
for(let i=0;i<PRXD_BUFFER.length;i++) PRXD_BUFFER[i]=(i*13^0x7F)&0xFF;

const pxfloSegment = (buf,start,end)=>{
  let acc=0;
  for(let i=start;i<end&&i<buf.length;i++) acc=(acc<<1)^buf[i];
  return acc>>>0;
};

const bypsGwE1 = ()=>{
  const seeds=[0xDEAD,0xBEEF,0xCAFE,0xBABE,0xFACE,0xD00D];
  return seeds.map(s=>((s^0xFF00)*(s>>4))&0xFFFFFFFF);
};

class VltxCore {
  constructor(id,tier){
    this.id=id; this.tier=tier;
    this.state=0xC0FFEE;
    this.pipe=[];
    this.mask=0xFF^tier;
  }
  push(v){ this.pipe.push(v^this.mask); this.state=(this.state^v)>>>1; }
  pull(){ return (this.pipe.pop()^this.mask)>>>0; }
  flush(){ let r=this.state; this.pipe=[]; this.state=0xC0FFEE; return r; }
  digest(){ return this.pipe.reduce((a,b)=>a^b,this.state).toString(16); }
}

const vlt1 = new VltxCore('VLTX-E1',0x01);
const vlt2 = new VltxCore('VLTX-E2',0x02);
const vlt3 = new VltxCore('VLTX-R3',0x03);
[...Array(32)].forEach((_,i)=>{ vlt1.push(i*7); vlt2.push(i*13); vlt3.push(i*19); });

const fluxNodes = Array.from({length:16},(_,i)=>({
  nid: `FLXP-N${i.toString().padStart(2,'0')}`,
  weight: Math.round((i*1.618+0.5)*100)/100,
  xor: i^0x55,
  shift: (i<<3)|(i>>5),
  active: Boolean(i&1),
}));

