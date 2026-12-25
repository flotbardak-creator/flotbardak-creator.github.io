// Распаковка сеток: из сжатого файла собирается точно та же раскладка байтов, что была раньше
import {MeshoptDecoder as M0} from './meshopt.js';
let MD=null;const rdy=(async()=>{try{if(!M0.supported)throw 0;await M0.ready;MD=M0}catch{MD=(await import('./meshopt_slow.js')).MeshoptDecoder}})(); // если браузер запрещает WebAssembly, распаковывает обычный скрипт
export async function mz(B){await rdy;const jl=new Uint32Array(B,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,jl))),b=new ArrayBuffer(h.size),O=new Uint8Array(b),W=new DataView(b);let p=4+jl;for(const c of h.c){const s=new Uint8Array(B,p,c.len);p+=c.len;
 if(c.k=='r')O.set(s,c.o);
 else if(c.k=='x'){const t=new Uint8Array(c.n*4);MD.decodeIndexBuffer(t,c.n,4,s);new Uint16Array(b,c.o,c.n).set(new Uint32Array(t.buffer))}
 else if(c.k=='b'){const t=new Uint8Array(c.n*4);MD.decodeVertexBuffer(t,c.n,4,s);if(c.s==4)O.set(t,c.o);else for(let i=0,q=c.o;i<c.n;i++,q+=c.s)for(let k=0;k<4;k++)O[q+k]=t[i*4+k]}
 else if(c.k=='t'){const t=new Uint8Array(c.nb*c.F*16);MD.decodeVertexBuffer(t,c.nb*c.F,16,s);for(let j=0;j<c.nb;j++)for(let i=0;i<c.F;i++){const a=(j*c.F+i)*16;O.set(t.subarray(a,a+14),c.o+(i*c.nb+j)*14)}}
 else{const t=new Uint8Array(c.n*16);MD.decodeVertexBuffer(t,c.n,16,s);const u=new Uint16Array(t.buffer),v=new Int16Array(t.buffer),f=new Float32Array(b,0,b.byteLength>>2),st=c.s/4;for(let i=0,q=c.o/4,a=0;i<c.n;i++,q+=st,a+=8){for(let k=0;k<3;k++)f[q+k]=u[a+k]/65535*c.rg[k]+c.mn[k];let x=v[a+3]/2047,y=v[a+4]/2047,z=1-Math.abs(x)-Math.abs(y);if(z<0){const g=x;x=(1-Math.abs(y))*(g>=0?1:-1);y=(1-Math.abs(g))*(y>=0?1:-1)}const l=Math.hypot(x,y,z);f[q+3]=x/l;f[q+4]=y/l;f[q+5]=z/l;f[q+6]=u[a+5]/65535*c.rg[3]+c.mn[3];f[q+7]=u[a+6]/65535*c.rg[4]+c.mn[4]}}}
 return{b,g:h.g}}
