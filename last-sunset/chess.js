// Правила шахмат и мысли соперника. Доска 0x88: клетка = ряд*16+столбец, ряд 0 это первая горизонталь. Фигуры 1..6 (п к с л ф кр), чёрные +8
export const P=1,N=2,B=3,R=4,Q=5,K=6;
const DN=[33,31,18,14,-33,-31,-18,-14],DB=[17,15,-17,-15],DR=[16,1,-16,-1],DK=[...DB,...DR],DIR=[,,DN,DB,DR,DK,DK];
const CR=new Uint8Array(128).fill(15);CR[0]=13;CR[7]=14;CR[4]=12;CR[112]=7;CR[119]=11;CR[116]=3;
let sd=20260101;const r32=()=>{sd^=sd<<13;sd^=sd>>>17;sd^=sd<<5;return sd|0};
const ZA=new Int32Array(16*128).map(r32),ZB=new Int32Array(16*128).map(r32),ZC=new Int32Array(32).map(r32),ZD=new Int32Array(32).map(r32);
// ход: from | to<<7 | взятая<<14 | превращение<<18 | вид<<21 (1 двойной, 2 на проходе, 3 рокировка)
export const mv={f:m=>m&127,t:m=>m>>7&127,c:m=>m>>14&15,p:m=>m>>18&7,s:m=>m>>21&3};
export class Game{
  constructor(fen){this.b=new Uint8Array(128);this.h=[];this.load(fen||'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')}
  load(fen){const[a,s,c,e,h]=fen.split(' ');this.b.fill(0);let r=7,f=0;for(const x of a){if(x=='/'){r--;f=0}else if(x>'0'&&x<'9')f+=+x;else{const p=' pnbrqk'.indexOf(x.toLowerCase());this.b[r*16+f++]=p|(x==x.toLowerCase()?8:0)}}
    this.s=s=='w'?0:8;this.c=0;for(const x of c)this.c|={K:1,Q:2,k:4,q:8}[x]||0;this.e=e&&e!='-'?(+e[1]-1)*16+e.charCodeAt(0)-97:-1;this.r=+h||0;this.h=[];this.k=[];for(let i=0;i<128;i++)if((this.b[i]&7)==K)this.k[this.b[i]>>3]=i;this.key()}
  key(){let a=0,b=0;for(let i=0;i<128;i++){const p=this.b[i];if(p){a^=ZA[p*128+i];b^=ZB[p*128+i]}}this.a=a^ZC[this.c]^(this.s?ZC[16]:0)^(this.e>=0?ZC[17+(this.e&7)]:0);this.d=b^ZD[this.c]^(this.s?ZD[16]:0)^(this.e>=0?ZD[17+(this.e&7)]:0)}
  fen(){let o='';for(let r=7;r>=0;r--){let n=0;for(let f=0;f<8;f++){const p=this.b[r*16+f];if(!p){n++;continue}if(n){o+=n;n=0}const c=' pnbrqk'[p&7];o+=p&8?c:c.toUpperCase()}if(n)o+=n;if(r)o+='/'}return`${o} ${this.s?'b':'w'} ${['K','Q','k','q'].filter((_,i)=>this.c>>i&1).join('')||'-'} ${this.e<0?'-':'abcdefgh'[this.e&7]+((this.e>>4)+1)} ${this.r} ${1+(this.h.length>>1)}`}
  hit(q,by){const b=this.b,d=by?-16:16;for(const x of[-1,1]){const i=q-d+x;if(!(i&136)&&b[i]==(P|by))return true}for(const x of DN){const i=q+x;if(!(i&136)&&b[i]==(N|by))return true}for(const x of DK){const i=q+x;if(!(i&136)&&b[i]==(K|by))return true}
    for(let j=0;j<8;j++){const x=DK[j],w=j<4?B:R;let i=q+x;while(!(i&136)){const p=b[i];if(p){if((p&8)==by&&((p&7)==w||(p&7)==Q))return true;break}i+=x}}return false}
  check(s=this.s){return this.hit(this.k[s>>3],s^8)}
  gen(cap){const o=[],b=this.b,s=this.s,add=(f,t,sp=0,c=b[t])=>o.push(f|t<<7|c<<14|sp<<21);
    for(let f=0;f<120;f++){if(f&136){f+=7;continue}const p=b[f];if(!p||(p&8)!=s)continue;const k=p&7;
      if(k==P){const d=s?-16:16,last=s?0:7,put=(t,c,sp)=>{if(t>>4==last)for(const q of[Q,N,R,B])o.push(f|t<<7|c<<14|q<<18);else o.push(f|t<<7|c<<14|sp<<21)};let t=f+d;
        if(!b[t]){if(!cap||t>>4==last)put(t,0,0);if(!cap&&f>>4==(s?6:1)&&!b[t+d])put(t+d,0,1)}for(const x of[-1,1]){t=f+d+x;if(t&136)continue;if(b[t]&&(b[t]&8)!=s)put(t,b[t],0);else if(t==this.e)put(t,P|(s^8),2)}continue}
      for(const x of DIR[k]){let t=f+x;while(!(t&136)){const c=b[t];if(c){if((c&8)!=s)add(f,t);break}if(!cap)add(f,t);if(k==N||k==K)break;t+=x}}
      if(k==K&&!cap){const q=s?this.c>>2:this.c;if(q&3&&!this.hit(f,s^8)){if(q&1&&!b[f+1]&&!b[f+2]&&!this.hit(f+1,s^8))add(f,f+2,3,0);if(q&2&&!b[f-1]&&!b[f-2]&&!b[f-3]&&!this.hit(f-1,s^8))add(f,f-2,3,0)}}}
    return o}
  make(m){const b=this.b,f=m&127,t=m>>7&127,sp=m>>21&3,s=this.s,p=b[f],c=m>>14&15;this.h.push([m,this.c,this.e,this.r,this.a,this.d]);const x=(q,p)=>{this.a^=ZA[p*128+q];this.d^=ZB[p*128+q]};
    this.a^=ZC[this.c];this.d^=ZD[this.c];if(this.e>=0){this.a^=ZC[17+(this.e&7)];this.d^=ZD[17+(this.e&7)]}
    if(c){const q=sp==2?t+(s?16:-16):t;b[q]=0;x(q,c)}b[f]=0;x(f,p);const n=(m>>18&7)?(m>>18&7)|s:p;b[t]=n;x(t,n);if((p&7)==K)this.k[s>>3]=t;
    if(sp==3){const a=t>f?t+1:t-2,z=t>f?t-1:t+1;b[a]=0;b[z]=R|s;x(a,R|s);x(z,R|s)}
    this.c&=CR[f]&CR[t];this.e=sp==1&&((!((t-1)&136)&&b[t-1]==(P|(s^8)))||(!((t+1)&136)&&b[t+1]==(P|(s^8))))?(f+t)>>1:-1;this.r=c||(p&7)==P?0:this.r+1;this.a^=ZC[this.c]^ZC[16];this.d^=ZD[this.c]^ZD[16];if(this.e>=0){this.a^=ZC[17+(this.e&7)];this.d^=ZD[17+(this.e&7)]}this.s^=8;
    if(this.hit(this.k[s>>3],s^8)){this.undo();return false}return true}
  undo(){const[m,c,e,r,a,d]=this.h.pop(),b=this.b,f=m&127,t=m>>7&127,sp=m>>21&3,x=m>>14&15;this.s^=8;const s=this.s,p=(m>>18&7)?P|s:b[t];b[t]=0;b[f]=p;if((p&7)==K)this.k[s>>3]=f;if(x)b[sp==2?t+(s?16:-16):t]=x;if(sp==3){const a=t>f?t+1:t-2,z=t>f?t-1:t+1;b[z]=0;b[a]=R|s}this.c=c;this.e=e;this.r=r;this.a=a;this.d=d;return m}
  nul(){this.h.push([0,this.c,this.e,this.r,this.a,this.d]);if(this.e>=0){this.a^=ZC[17+(this.e&7)];this.d^=ZD[17+(this.e&7)]}this.e=-1;this.s^=8;this.a^=ZC[16];this.d^=ZD[16];this.r++}
  unnul(){const[,c,e,r,a,d]=this.h.pop();this.s^=8;this.c=c;this.e=e;this.r=r;this.a=a;this.d=d}
  moves(){return this.gen().filter(m=>this.make(m)&&(this.undo(),true))}
  rep(){let n=0;for(let i=this.h.length-2;i>=0&&i>=this.h.length-this.r;i-=2)if(this.h[i][4]==this.a&&this.h[i][5]==this.d)n++;return n}
  thin(){let n=0,bi=[],o=0;for(let i=0;i<128;i++){const p=this.b[i];if(!p||i&136)continue;const k=p&7;if(k==K)continue;if(k==P||k==R||k==Q)return false;if(k==B)bi.push((i+(i>>4))&1);else o++;n++}return n<2||(!o&&bi.every(x=>x==bi[0]))}
  // null идёт игра; иначе mate, stale, rep, fifty, thin
  over(){if(!this.moves().length)return this.check()?'mate':'stale';if(this.rep()>=2)return'rep';if(this.r>=100)return'fifty';if(this.thin())return'thin';return null}
  perft(d){if(!d)return 1;let n=0;for(const m of this.gen())if(this.make(m)){n+=this.perft(d-1);this.undo()}return n}
}
// Оценка: материал и место, плавно от начала к концу партии (таблицы PeSTO)
const VM=[0,82,337,365,477,1025,0],VE=[0,94,281,297,512,936,0],PH=[0,0,1,1,2,4,0];
const TM=[,'0 0 0 0 0 0 0 0 98 134 61 95 68 126 34 -11 -6 7 26 31 65 56 25 -20 -14 13 6 21 23 12 17 -23 -27 -2 -5 12 17 6 10 -25 -26 -4 -4 -10 3 3 33 -12 -35 -1 -20 -23 -15 24 38 -22 0 0 0 0 0 0 0 0','-167 -89 -34 -49 61 -97 -15 -107 -73 -41 72 36 23 62 7 -17 -47 60 37 65 84 129 73 44 -9 17 19 53 37 69 18 22 -13 4 16 13 28 19 21 -8 -23 -9 12 10 19 17 25 -16 -29 -53 -12 -3 -1 18 -14 -19 -105 -21 -58 -33 -17 -28 -19 -23','-29 4 -82 -37 -25 -42 7 -8 -26 16 -18 -13 30 59 18 -47 -16 37 43 40 35 50 37 -2 -4 5 19 50 37 37 7 -2 -6 13 13 26 34 12 10 4 0 15 15 15 14 27 18 10 4 15 16 0 7 21 33 1 -33 -3 -14 -21 -13 -12 -39 -21','32 42 32 51 63 9 31 43 27 32 58 62 80 67 26 44 -5 19 26 36 17 45 61 16 -24 -11 7 26 24 35 -8 -20 -36 -26 -12 -1 9 -7 6 -23 -45 -25 -16 -17 3 0 -5 -33 -44 -16 -20 -9 -1 11 -6 -71 -19 -13 1 17 16 7 -37 -26','-28 0 29 12 59 44 43 45 -24 -39 -5 1 -16 57 28 54 -13 -17 7 8 29 56 47 57 -27 -27 -16 -16 -1 17 -2 1 -9 -26 -9 -10 -2 -4 3 -3 -14 2 -11 -2 -5 2 14 5 -35 -8 11 2 8 15 -3 1 -1 -18 -9 10 -15 -25 -31 -50','-65 23 16 -15 -56 -34 2 13 29 -1 -20 -7 -8 -4 -38 -29 -9 24 2 -16 -20 6 22 -22 -17 -20 -12 -27 -30 -25 -14 -36 -49 -1 -27 -39 -46 -44 -33 -51 -14 -14 -22 -46 -44 -30 -15 -27 1 7 -8 -64 -43 -16 9 8 -15 36 12 -54 8 -28 24 14'];
const TE=[,'0 0 0 0 0 0 0 0 178 173 158 134 147 132 165 187 94 100 85 67 56 53 82 84 32 24 13 5 -2 4 17 17 13 9 -3 -7 -7 -8 3 -1 4 7 -6 1 0 -5 -1 -8 13 8 8 10 13 0 2 -7 0 0 0 0 0 0 0 0','-58 -38 -13 -28 -31 -27 -63 -99 -25 -8 -25 -2 -9 -25 -24 -52 -24 -20 10 9 -1 -9 -19 -41 -17 3 22 22 22 11 8 -18 -18 -6 16 25 16 17 4 -18 -23 -3 -1 15 10 -3 -20 -22 -42 -20 -10 -5 -2 -20 -23 -44 -29 -51 -23 -15 -22 -18 -50 -64','-14 -21 -11 -8 -7 -9 -17 -24 -8 -4 7 -12 -3 -13 -4 -14 2 -8 0 -1 -2 6 0 4 -3 9 12 9 14 10 3 2 -6 3 13 19 7 10 -3 -9 -12 -3 8 10 13 3 -7 -15 -14 -18 -7 -1 4 -9 -15 -27 -23 -9 -23 -5 -9 -16 -5 -17','13 10 18 15 12 12 8 5 11 13 13 11 -3 3 8 3 7 7 7 5 4 -3 -5 -3 4 3 13 1 2 1 -1 2 3 5 8 4 -5 -6 -8 -11 -4 0 -5 -1 -7 -12 -8 -16 -6 -6 0 2 -9 -9 -11 -3 -9 2 3 -1 -5 -13 4 -20','-9 22 22 27 27 19 10 20 -17 20 32 41 58 25 30 0 -20 6 9 49 47 35 19 9 3 22 24 45 57 40 57 36 -18 28 19 47 31 34 39 23 -16 -27 15 6 9 17 10 5 -22 -23 -30 -16 -16 -23 -36 -32 -33 -28 -22 -43 -5 -32 -20 -41','-74 -35 -18 -18 -11 15 4 -17 -12 17 14 17 17 38 23 11 10 17 23 15 20 45 44 13 -8 22 24 27 26 33 26 3 -18 -4 21 24 27 23 9 -11 -19 -3 11 21 23 16 7 -9 -27 -11 4 13 14 4 -5 -17 -53 -34 -21 -11 -28 -14 -24 -43'];
const MG=new Int16Array(16*128),EGt=new Int16Array(16*128);for(let k=1;k<7;k++){const a=TM[k].split(' ').map(Number),e=TE[k].split(' ').map(Number);for(let i=0;i<64;i++){const r=i>>3,f=i&7;MG[k*128+(7-r)*16+f]=a[i]+VM[k];EGt[k*128+(7-r)*16+f]=e[i]+VE[k];MG[(k|8)*128+r*16+f]=a[i]+VM[k];EGt[(k|8)*128+r*16+f]=e[i]+VE[k]}}
const PF=[new Uint8Array(10),new Uint8Array(10)];
function evalu(g){let m=0,e=0,ph=0,bw=0,bb=0;const b=g.b;PF[0].fill(0);PF[1].fill(0);for(let i=0;i<120;i++){if(i&136){i+=7;continue}const p=b[i];if(!p)continue;const j=p*128+i,k=p&7;ph+=PH[k];if(p&8){m-=MG[j];e-=EGt[j];if(k==P)PF[1][(i&7)+1]++;if(k==B)bb++}else{m+=MG[j];e+=EGt[j];if(k==P)PF[0][(i&7)+1]++;if(k==B)bw++}}
  for(let f=1;f<9;f++)for(let s=0;s<2;s++){const n=PF[s][f],q=s?-1:1;if(n>1){m-=q*9*(n-1);e-=q*18*(n-1)}if(n&&!PF[s][f-1]&&!PF[s][f+1]){m-=q*11;e-=q*10}}
  for(let i=0;i<120;i++){if(i&136){i+=7;continue}if((b[i]&7)==R){const s=b[i]>>3,f=(i&7)+1;if(!PF[s][f]){const v=PF[1-s][f]?10:22;m+=s?-v:v;e+=s?-6:6}}}
  if(bw>1){m+=24;e+=40}if(bb>1){m-=24;e-=40}ph=Math.min(24,ph);const v=(m*ph+e*(24-ph))/24|0;return(g.s?-v:v)+10}
// Поиск
const TT=1<<18,tk=new Int32Array(TT),tv=new Int32Array(TT),tm=new Int32Array(TT),td=new Int8Array(TT),tf=new Uint8Array(TT),INF=30000,HV=[0,1,3,3,5,9,20];
export function think(g,{ms=1000,depth=30,noise=0,rnd=Math.random}={}){const t0=Date.now(),kill=Array.from({length:64},()=>[0,0]),hist=new Int32Array(16*128);let n=0,stop=false;tf.fill(0);const base=g.h.length;
  const score=(m,h,p)=>m==h?1e9:m>>14&15?1e7+HV[m>>14&7]*100-HV[g.b[m&127]&7]+(m>>18&7)*50:m>>18&7?9e6+(m>>18&7):kill[p]?.[0]==m?8e6:kill[p]?.[1]==m?7e6:hist[g.b[m&127]*128+(m>>7&127)];
  const ord=(l,h,p)=>{const s=l.map(m=>score(m,h,p));for(let i=1;i<l.length;i++){const a=l[i],b=s[i];let j=i-1;while(j>=0&&s[j]<b){s[j+1]=s[j];l[j+1]=l[j];j--}s[j+1]=b;l[j+1]=a}return l};
  const tick=()=>{if((++n&1023)==0&&Date.now()-t0>ms)stop=true};
  function qs(a,b,p){tick();if(stop)return 0;const v=evalu(g);if(v>=b||p>40)return v;if(v>a)a=v;for(const m of ord(g.gen(true),0,63)){if(v+VM[m>>14&7]+200+(m>>18&7?800:0)<a)continue;if(!g.make(m))continue;const s=-qs(-b,-a,p+1);g.undo();if(stop)return 0;if(s>=b)return s;if(s>a)a=s}return a}
  function ab(d,a,b,p,nl){if(p&&(g.r>=100||g.rep()))return 0;const ch=g.check();if(ch)d++;if(d<=0||p>50)return qs(a,b,p);tick();if(stop)return 0;const i=g.a&(TT-1);let h=0;if(tf[i]&&tk[i]==g.d){h=tm[i];if(p&&td[i]>=d){let v=tv[i];if(v>INF-200)v-=p;else if(v<-INF+200)v+=p;if(tf[i]==3||(tf[i]==1&&v>=b)||(tf[i]==2&&v<=a))return v}}
    if(nl&&!ch&&d>=3&&p&&evalu(g)>=b){let big=0;for(let q=0;q<120;q++){if(q&136){q+=7;continue}const x=g.b[q];if(x&&(x&8)==g.s&&(x&7)>1&&(x&7)<6){big=1;break}}if(big){g.nul();const v=-ab(d-3,-b,-b+1,p+1,false);g.unnul();if(stop)return 0;if(v>=b)return b}}
    let best=-INF,bm=0,a0=a,c=0;for(const m of ord(g.gen(),h,p)){const piece=g.b[m&127];if(!g.make(m))continue;c++;let v;const quiet=!(m>>14&15)&&!(m>>18&7);if(c==1)v=-ab(d-1,-b,-a,p+1,true);else{const r=quiet&&!ch&&d>=3&&c>4?(c>12?2:1):0;v=-ab(d-1-r,-a-1,-a,p+1,true);if(v>a&&(r||v<b))v=-ab(d-1,-b,-a,p+1,true)}g.undo();if(stop)return 0;
      if(v>best){best=v;bm=m}if(v>a)a=v;if(a>=b){if(quiet){const k=kill[p];if(k&&k[0]!=m){k[1]=k[0];k[0]=m}hist[piece*128+(m>>7&127)]+=d*d}break}}
    if(!c)return ch?-INF+p:0;tk[i]=g.d;tm[i]=bm;td[i]=d;tf[i]=best>=b?1:best<=a0?2:3;tv[i]=best>INF-200?best+p:best<-INF+200?best-p:best;return best}
  let L=g.moves().map(m=>({m,v:0}));if(!L.length)return null;let D=0;
  if(noise){for(const x of L){g.make(x.m);x.v=g.over()=='mate'?INF:-ab(depth-1,-INF,INF,1,true);if(stop){stop=false}g.undo()}for(const x of L)x.w=x.v+(rnd()-.5)*2*noise;L.sort((a,b)=>b.w-a.w);return{m:L[0].m,v:L[0].v,d:depth,n}}
  for(const x of L)x.w=rnd()*.9;L.sort((a,b)=>b.w-a.w);
  for(let d=1;d<=depth;d++){let a=-INF,bm=null;for(let i=0;i<L.length;i++){const x=L[i];g.make(x.m);let v=i?-ab(d-1,-a-1,-a,1,true):-ab(d-1,-INF,INF,1,true);if(i&&!stop&&v>a)v=-ab(d-1,-INF,-a,1,true);g.undo();if(stop)break;x.v=v;if(v>a){a=v;bm=x}}
    if(bm){L.splice(L.indexOf(bm),1);L.unshift(bm)}if(stop)break;D=d;if(Math.abs(a)>INF-100||Date.now()-t0>ms*.55)break}
  while(g.h.length>base)g.undo();return{m:L[0].m,v:L[0].v,d:D,n}}
export const LV=[{n:'Юнга',o:{depth:1,noise:170,ms:400}},{n:'Матрос',o:{depth:2,noise:45,ms:900}},{n:'Штурман',o:{depth:4,ms:900}},{n:'Капитан',o:{ms:2600}}];
