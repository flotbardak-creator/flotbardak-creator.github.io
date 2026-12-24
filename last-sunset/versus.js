// Бои старших фигур между собой. Удар берётся готовый, а реакция, падение и время пепла свои для каждой жертвы
import {SCENES,QSCENES,KSCENES,RSCENES,BSCENES,NSCENES,POSES as P} from './moves.js';
import {KSCENES as KS,KG,kpose,D} from './moves.js';
import {VI,FALLS,BK,HURT,idle} from './react.js';
const ALL={queen:QSCENES,king:KSCENES,rook:RSCENES,bishop:BSCENES,knight:NSCENES};
// K решающий удар, hit удары до него, blk удар приходится в подставленное оружие
export const RX={queen:{cross:{K:1.92},whirl:{K:2.33,hit:[1.84]}},king:{lift:{K:3.66,up:1},crown:{K:2.52}},rook:{split:{K:2.59},ram:{K:2.49},bat:{K:2.11},leap:{K:2.70},hew:{K:3.32,blk:2.35}},bishop:{snipe:{K:3.62},rain:{K:5.42}},knight:{gallop:{K:2.81},hoof:{K:2.62,hit:[2.22]},vault:{K:4.02},chop:{K:3.13,hit:[2.29],blk:1.57}}};
// коня не бьют сзади и не проходят сквозь него
const NOT={knight:['ram','vault']};
export const moves=(a,v)=>Object.keys(RX[a]).filter(n=>!NOT[v]?.includes(n));
const ONE=['A','ra','ev','act','cam','cm','pw','cr','fl','gl','cx','cf','ck','dk','wd','lift','ad'],TWO=['walk','slow'],SH=.17,memo={};
export function vs(a,n,v){return memo[a+n+v]??=(()=>{const S=ALL[a][n],r=RX[a][n],K=r.K,kn=v=='knight',I=VI[v],o={...S,imp:null,tum:null,ds:null,vw:null,wd:S.wd};
  const own=S.fc&&!kn,cut=!S.fc&&!r.up;
  // когда рассыпаться и на сколько позже после этого идти на клетку
  const d0=r.up?S.dV[0][0]:Math.max(S.dV?.[0][0]||0,K+(kn?2.5:own?2.0:2.3)),d1=d0+(r.up?1.04:1.1),W=S.walk[S.walk.length-1],Wt=S.walk.findLast(w=>w[2]!='t'),w0=n=='gallop'||n=='vault'?S.walk[S.walk.length-2][0]:W[0],dl=Math.max(0,d0+.75-(n=='gallop'||n=='vault'?W[0]:w0));
  if(dl>0){for(const q of ONE)if(o[q])o[q]=o[q].map(k=>k[0]>=w0-1e-6?[+(k[0]+dl).toFixed(3),...k.slice(1)]:k);for(const q of TWO)if(o[q])o[q]=o[q].map(k=>k[0]>=w0-1e-6?[k[0]+dl,k[1]+dl,...k.slice(2)]:k);if(o.af)o.af=o.af.map(x=>x+dl);o.end=S.end+dl}
  o.dV=[[d0,0],[d1,1]];
  let ev=o.ev.filter(e=>e[1]!='ash').map(e=>['xcut','cut','vsplit'].includes(e[1])?[e[0],'dhit2']:e[1]=='grind2'?[e[0],'swish2']:e);if(!r.up)ev.push([d0,'ash']);
  if(kn||cut)ev=ev.filter(e=>e[1]!='thud');if(cut&&!kn)ev.push([K+(FALLS[v][0]=='grand'?.95:.75),'thud']);if(kn)ev.push([K+.06,'neigh'],...(r.up?[]:[[K+.55,'thud'],[K+1.55,'thud'],[K+1.57,'dustV']]));o.ev=ev;
  const V=[[0,I]],B=r.blk,T=x=>+x.toFixed(3);
  if(kn){const at=[];if(B)V.push([T(B-.55),I],[T(B-.15),BK.knight],[T(B+.12),BK.knight]);
    if(r.up)V.push([1.3,I],[2.1,HURT.knight],[2.7,P.nweak],[3.3,HURT.knight],[K,HURT.knight],[K+.3,P.nf1],[20,P.nf1]);
    else{for(const h of r.hit||[])V.push(...(B&&h-B<1?[]:[[T(h),I]]),[T(h+.10),HURT.knight,'o']);if(!r.hit&&!B)V.push([K,I]);else V.push([K,B&&!r.hit?BK.knight:HURT.knight]);V.push([T(K+.14),P.nf1,'o'],[T(K+.55),P.nf2],[T(K+.9),P.nf3],[T(K+1.35),P.nf4],[T(K+1.55),P.nf5],[20,P.nf5])}
    o.vact=[idle('knight',0),[T((B?B-.55:r.up?1.3:(r.hit?.[0]??K))-.16),null,0,0,.15]];if(o.cm)o.cm=o.cm.map(k=>k[0]>K-.1&&k[0]<d1?[k[0],1.12,k[2],Math.max(k[3],2.0),...k.slice(4)]:k);o.fc=null;o.vds=K+(r.up?.05:.15);
    o.rv=(S.rv||[[0,0,0,0,0]]).map(k=>[k[0],k[1]-SH,k[2],k[3]||0,k[4]||0]);if(S.fc&&!r.up)o.rv=[[0,-SH,0,0,0],[K,-SH,0,0,0],[K+.3,-SH-.07,0,0,0]]}
  else{const L=[idle(v,0)];
    if(B){if(v=='rook')L.push([T(B-.6),'rblock',0,1,.38]);else{L.push([T(B-.55),null,0,0,.3]);V.push([T(B-.5),I],[T(B-.15),BK[v]],[T(B+.2),BK[v]],[T(B+.6),I])}}
    if(r.up)L.push([1.4,'rhurt',.10,.16,.5]);else for(const h of r.hit||[])L.push([T(h-.01),'rhurt',.10,1,.09]);
    V.push([20,I]);o.vact=L;o.fc=own?S.fc.filter(f=>f[0]>=K-.02||n=='whirl'):r.up?null:[[K,...FALLS[v],.10]];if(n=='whirl')o.fc=[[K,'hit1',.42,1.1,.10]];
    if(o.fc&&n=='split')o.fc=[[K,'hit1',.42,1.0,.09]];o.vds=r.up?K+.05:T(K+.1);if(v=='rook'&&B&&!r.hit)L.push([T(B+.45),'ridle',1,.8,.4]);if(cut)o.rv=[[0,0,0,0,0],[K,0,0,0,0],[K+.3,-.08,0,0,0]]}
  o.V=V.sort((x,y)=>x[0]-y[0]);o.vs=kn?SH:0;return o})()}

// Мат: королева победителя выходит из дыма перед проигравшей и открывает бездну. Корона уходит последней
export function mateScene(){const S=KS.abyss,dn=kpose({T:[.16,0,0],D:[.38,0,0],hR:[-.28,.64,.12],s:[-.5,-.1,.8],hL:[.28,.64,.12],sL:[.5,-.1,.8],fg:[.15,.15]}),u1=kpose({T:[-.14,.25,.08],D:[-.10,.25,0],hR:[-.24,.96,.06],s:[-.25,.95,.1],hL:[.32,.76,.12],sL:[.6,.6,.5],fg:[.1,.1]}),u2=kpose({T:[-.14,-.25,-.08],D:[-.10,-.25,0],hR:[-.32,.76,.12],s:[-.6,.6,.5],hL:[.24,.96,.06],sL:[.25,.95,.1],fg:[.1,.1]}),sq=kpose({T:[-.24,0,0],D:[-.38,0,0],hR:[-.10,.68,.13],s:[.3,.6,.7],hL:[.10,.68,.13],sL:[-.3,.6,.7],fg:[.9,.9]});
 return{...S,name:'mate',end:8.4,V:[[0,KG],[1.1,KG],[1.7,dn],[2.5,dn],[2.95,u1],[3.45,u2],[3.95,u1],[4.45,u2],[4.82,u1],[4.98,sq],[20,sq]],vact:[],
  rv:[[0,0,0,0,0],[2.4,0,0,0,0],[2.95,0,0,.15,-.20],[4.75,0,0,-.1,-.30],[5,0,0,0,-.22],[5.25,0,0,.1,-.28],[5.95,0,0,.4,-1.75],[6.2,0,0,.4,-1.8]],dV:[[5.95,0],[6.12,1]],
  vcr:[[0,0,0,0,0,0,0,1],[4.85,0,0,0,0,0,0,1],[5.2,1,D,0,1.18,.1,.3,1.1],[5.62,1,D,0,1.02,.25,.7,1.1],[6.02,1,D,0,-.25,.9,1,.9],[9,1,D,0,-3,.9,1,.9]],
  ra:[[0,0,0,0,0],[1,0,0,0,0],[2,0,0,0,.16],[4.6,0,0,0,.18],[5.8,0,0,0,.05],[6.8,0,0,0,0],[9,0,0,0,0]],walk:[],dA:[[0,0],[7.5,0],[8.2,1]],ev:[...S.ev,[7.45,'smokeA'],[7.8,'smokeA']]}}
export {KG};
