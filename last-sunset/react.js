// Защита: получение удара, блок и падение для любой фигуры. Снятые движения переводятся на чужой скелет постоянным поворотом каждой кости
import * as T from 'three';
import {PAWN,QUEEN,ROOK,ARCHER} from './rig.js';
import {CENT} from './centaur.js';
import {SCENES,POSES,GS,QS,D,BR,QG,KG,NG,NP,kpose,qpose,npose} from './moves.js';
const v=a=>new T.Vector3(...a),M=new T.Matrix4,fr=(a,n)=>{a=a.clone().normalize();n=n.clone().addScaledVector(a,-n.dot(a)).normalize();return new T.Quaternion().setFromRotationMatrix(M.makeBasis(a,n,a.clone().cross(n)))};
const RIG={pawn:PAWN,queen:QUEEN,rook:ROOK,bishop:ARCHER,knight:CENT},RS={};
function rest(k){if(RS[k])return RS[k];const J=RIG[k],R={},d=(a,b)=>v(J[b]).sub(v(J[a]));for(const s of['R','L']){for(const[a,b,c]of[['arm','fore','hand'],['thigh','shin','foot']]){if(!J[a+s])continue;const p=d(a+s,b+s),q=d(b+s,c+s),n=p.clone().cross(q);R[a+s]=fr(p,n);R[b+s]=fr(q,n)}
    const g=s=='R'?'':'L',sb=J['tip'+g]&&J['grip'+g]?d('grip'+g,'tip'+g):new T.Vector3(0,0,1);R['hand'+s]=fr(d('fore'+s,'hand'+s),sb);if(J['toe'+s]){const t=d('foot'+s,'toe'+s);R['foot'+s]=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(t.x,t.z))}}
  R.leg=J.thighR?['R','L'].reduce((a,s)=>a+d('thigh'+s,'shin'+s).length()+d('shin'+s,'foot'+s).length(),0)/2:0;return RS[k]=R}
const CV={};
// как повернуть кость фигуры b, если движение снято на фигуру a
export function conv(a,b){return CV[a+b]??=(()=>{const A=rest(a),B=rest(b),C={k:B.leg&&A.leg?B.leg/A.leg:1};for(const n in A)if(n!='leg'&&B[n])C[n]=A[n].clone().multiply(B[n].clone().invert());return C})()}
// ===== Сцены: нападает пешка, reach где она останавливается
const G=POSES.G,p=(o,b=G)=>({...b,...o}),{charge,pd,pb}=POSES;
const FALLS={pawn:['hit1',.42,1.05],queen:['arrow',.40,1.05],rook:['grand',.12,1.25],bishop:['back',.92,1.15]};
const pw2=p({P:[0,.49,-.02],H:[.02,-.35,0],T:[.05,-.75,0],D:[.0,.6,0],fL:[.09,0,.12,.1,0],fR:[-.09,0,-.17,-.6,.2],hR:[-.30,.70,-.02],s:[-.55,.45,-.70],hL:[.10,.70,.22]});
const pcut=p({P:[0,.475,.06],H:[.05,.1,0],T:[.22,.45,0],D:[-.05,-.3,0],fL:[.09,0,.19,.1,0],fR:[-.09,0,-.17,-.6,.3],hR:[.02,.69,.30],s:[.45,.02,.9],hL:[.24,.6,-.02]}),pend=p({T:[.24,.75,0],D:[-.05,-.55,0],hR:[.20,.62,.20],s:[.92,-.05,.35],hL:[.26,.55,-.06]},pcut);
const poff=p({P:[0,.485,-.12],H:[-.05,-.1,0],T:[-.30,-.3,0],D:[.1,.1,0],fL:[.09,0,.10,.1,0],fR:[-.10,0,-.26,-.6,.3],hR:[-.33,.88,-.04],s:[-.45,.75,-.48],hL:[.30,.72,.10]});
const IDL={rook:'ridle',bishop:'aidle',knight:'nidle'};
export const VI={pawn:G,queen:QS,rook:POSES.RG,bishop:POSES.BG,king:KG,knight:NG};
const base=k=>({reach:k=='knight'?.29:k=='king'?.40:.42});
const idle=(k,t,b=.4)=>IDL[k]?[t,IDL[k],t%3,.8,b]:[t,null,0,0,b];
// блок: чем и как встречает удар
const BK={pawn:p({P:[0,.485,-.05],T:[-.05,-.2,0],hR:[-.17,.62,.25],s:[.88,.34,.16],hL:[.15,.73,.27]}),
 queen:qpose({P:[0,.475,-.03],T:[-.03,0,0],D:[.08,0,0],hR:[-.13,.52,.27],s:[.62,.76,.18],hL:[.13,.51,.29],sL:[-.62,.76,.16]}),
 bishop:POSES.bblock,king:kpose({P:[0,.555,-.03],T:[-.06,0,0],D:[.12,0,0],hR:[-.10,.78,.24],s:[-.1,.95,.3],hL:[.10,.78,.24],sL:[.1,.95,.3],fg:[.05,.05]}),
 knight:npose({T:[.02,.12,0],D:[.05,-.05,0],hR:[-.20,.62,.38],s:[.95,.22,.10],hL:[.17,.72,.40],fR:[-.075,0,.24,0,0],fL:[.08,0,.29,0,0]})};
const HURT={queen:qpose({P:[0,.49,-.05],T:[-.25,.3,.05],D:[-.1,.2,0],hR:[-.33,.66,.08],hL:[.30,.70,.12],s:[-.5,.2,.8],sL:[.5,.5,.7]}),
 king:kpose({P:[0,.545,-.05],H:[-.22,.1,0],T:[-.34,.35,.10],D:[.25,.25,.1],hR:[-.05,.70,.16],s:[.6,.4,.6],hL:[.27,.66,.05],sL:[.7,.2,.5],fg:[.9,.3]}),king2:kpose({P:[0,.555,.0],H:[.05,0,0],T:[.22,-.1,0],D:[.25,-.1,0],hR:[-.04,.69,.16],s:[.5,.4,.7],hL:[.07,.66,.17],sL:[-.5,.4,.7],fg:[.8,.8]}),
 knight:POSES.nhurt};
const A0=[[0,GS],[.5,GS],[1.0,charge],[1.24,charge],[1.40,pd,'i'],[1.52,pd]],EV={pawn:.66,queen:.76,rook:.84,bishop:.76,king:.80,knight:.62};
export const DEF={};
for(const k of['pawn','queen','rook','bishop','king','knight']){const I=VI[k],{reach:r}=base(k),R0=[[0,0,0,0],[.2,0,0,0],[1.02,r-.10,0,0],[1.24,r-.10,0,0],[1.40,r,0,0]],W0=[[.2,1.04]],mc=!['king','knight'].includes(k),cam=[[0,2.0,.9,.1],[1.2,1.7,.78,.1],[1.6,1.6,.75,.14],[3.4,1.9,.85,.2]];
  const rb=r-{pawn:.12,queen:.17,rook:.10,bishop:.14,king:.33,knight:.10}[k];
  DEF[k]={
   hit:{end:4.0,A:[...A0,[1.75,G],[2.6,GS]],V:[[0,I],[1.36,I],...(k=='king'?[[1.50,HURT.king,'o'],[1.75,HURT.king],[2.3,HURT.king2],[2.6,HURT.king2],[3.3,I]]:k=='knight'?[[1.52,POSES.nhurt,'o'],[1.8,POSES.nhurt],[2.5,I]]:[[4,I]])],vact:mc?[idle(k,0),[1.35,'rhurt',.10,1,.09],idle(k,2.75,.5)]:[idle(k,0),...(k=='knight'?[[1.36,null,0,0,.12],idle(k,2.3,.6)]:[])],
    ra:[...R0,[1.8,r,0,0],[2.5,r-.22,0,0]],walk:[...W0,[1.8,2.52,'c']],rv:[[0,0,0,0,0],[1.38,0,0,0,0],[1.62,-.09,0,0,0]],slow:[[1.33,1.5,.35]],ev:[[1.3,'swish2'],[1.40,'dhit']],trail:[1.2,1.55],cam},
   block:{end:4.4,A:[...A0.slice(0,5),[1.54,pd],[1.72,poff,'o'],[2.1,poff],[2.8,GS]],V:[[0,I],[.85,I],[1.2,BK[k]||I],[1.55,BK[k]||I],[1.95,BK[k]||I],[k=='knight'?2.35:2.6,I]],vact:k=='rook'?[idle(k,0),[.8,'rblock',0,1,.38],idle(k,2.1,.5)]:[idle(k,0),[.8,null,0,0,.32],idle(k,k=='knight'?2.3:2.05,.5)],
    ra:[[0,0,0,0],[.2,0,0,0],[1.02,rb-.10,0,0],[1.24,rb-.10,0,0],[1.40,rb,0,0],[1.54,rb,0,0],[1.80,rb-.18,0,0],[2.3,rb-.24,0,0]],walk:[...W0,[1.8,2.32,'c']],rv:[[0,0,0,0,0],[1.40,0,0,0,0],[1.58,-.04,0,0,0]],slow:[[1.34,1.52,.35]],ev:[[1.3,'swish2'],[1.40,'dblock']],trail:[1.2,1.55],sh:k=='king'?[[0,0],[.95,0],[1.25,1],[1.40,1],[1.44,2.6],[1.7,1.1],[2.1,.9],[2.6,0]]:null,cam},
   fall:{end:8.4,A:[[0,GS],[.5,GS],[1.0,G],[3.3,G],[4.0,GS]],act:[[0,null],[.70,'pcombo',.30,1,.32],[1.5,'pcombo',1.10,.40,.02],[2.42,'pcombo',1.468,1,.02],[3.55,null,0,0,.42]],V:[[0,I],[1.36,I],...(k=='king'?[[1.50,HURT.king,'o'],[1.8,HURT.king],[2.2,HURT.king2],[2.56,HURT.king2],[2.72,POSES.kfall1],[3.15,POSES.kfall2],[3.5,POSES.kfall3],[8,POSES.kfall3]]:k=='knight'?[[1.52,POSES.nhurt,'o'],[1.85,POSES.nhurt],[2.3,POSES.nweak],[2.56,POSES.nweak],[2.72,POSES.nf1],[3.15,POSES.nf2],[3.5,POSES.nf3],[3.95,POSES.nf4],[4.15,POSES.nf5],[8,POSES.nf5]]:[[8,I]])],
    vact:mc?[idle(k,0),[1.35,'rhurt',.10,.95,.09]]:[idle(k,0),...(k=='knight'?[[1.36,null,0,0,.12]]:[])],fc:mc?[[2.58,...FALLS[k],.12]]:null,vds:k=='king'?null:2.66,
    ra:[...R0,[1.9,r,0,0],[2.42,r+.02,0,0],[2.58,r+.10,0,0],[5.9,r+.10,0,0],[7.2,D,0,0]],walk:[...W0,[5.9,7.25]],rv:[[0,0,0,0,0],[1.38,0,0,0,0],[1.62,-.06,0,0,0],[2.56,-.06,0,0,0],...(k=='king'?[[2.75,-.10,0,0,.02],[3.15,-.22,0,0,-.10],[3.5,-.26,0,0,-.13]]:[[2.8,-.10,0,0,0]])],
    slow:[[1.33,1.5,.4],[2.5,2.68,.3]],ev:[[1.27,'swish'],[1.40,'dhit'],[2.46,'swish'],[2.58,'dhit2'],[k=='rook'?4.4:k=='knight'?3.12:3.5,'thud'],...(k=='knight'?[[2.6,'neigh'],[4.1,'thud'],[4.12,'dustV']]:[]),[5.3,'ash']],trail:[1.2,1.55],trail2:[2.4,2.8],dV:[[5.3,0],[6.4,1]],
    cr:k=='king'?null:undefined,vcr:k=='king'?[[0,0,0,0,0,0,0,1],[2.56,0,0,0,0,0,0,1],[2.75,1,D+.22,.05,.95,.5,.2,1],[3.15,1,D+.60,.20,.10,1.3,.4,1],[3.35,1,D+.72,.26,.22,1.5,.4,1],[3.6,1,D+.84,.32,.05,1.57,.1,1],[4,1,D+.86,.33,.05,1.57,0,1]]:null,cam:[[0,2.0,.9,.1],[1.2,1.7,.78,.1],[2.6,1.65,.75,.16],[3.6,1.9,.8,.22],[5.4,2.0,.85,.2],[7.2,1.95,.95,.3]]}}}
// ===== Удар из тени по старшим фигурам: пешка исчезает в дыму. Остальных бьёт в спину, коня сбоку: сзади у него круп, до всадника не достать
{const S=SCENES.shadow,H=2.34,kf1=kpose({P:[0,.55,.03],T:[.30,.05,0],D:[.2,.1,0],hR:[-.26,.62,.22],s:[-.3,.0,.9],hL:[.25,.60,.24],sL:[.3,.0,.9],fg:[.2,.2],X:[.25,0]}),kf2=kpose({P:[0,.52,.03],T:[.22,.05,0],D:[-.1,.2,0],hR:[-.26,.74,.28],s:[-.2,.6,.8],hL:[.26,.72,.28],sL:[.2,.6,.8],fg:[.1,.1],X:[.85,.04]}),kf3=kpose({P:[0,.50,.02],T:[.02,.05,0],D:[-.05,.7,0],hR:[-.33,.78,.06],s:[-.4,.9,.1],hL:[.34,.66,.05],sL:[.8,.3,.1],fg:[.4,.5],X:[1.50,.03]});
 const fast=[[0,.45,1.35],[.45,1.3,1.7],[1.3,2.2,1.5],[2.26,2.47,.26],[2.47,2.8,.7]];
 for(const k of['queen','rook','bishop','king']){const I=VI[k],b=k=='rook'?.10:k=='queen'?.08:k=='king'?.10:.03;
  DEF[k].shadow={...S,end:8.2,V:k=='king'?[[0,I],[H,I],[H+.12,HURT.king,'o'],[H+.35,HURT.king],[3.0,HURT.king2],[3.45,HURT.king2],[3.75,kf1],[4.15,kf2],[4.45,kf3,'i'],[9,kf3]]:[[0,I],[9,I]],vact:k=='king'?[]:[idle(k,0)],
   ra:S.ra.map(a=>[a[0]>4?a[0]+.8:a[0],a[1]>D+.1?a[1]+b:a[1],0,a[3]]),walk:[[5.4,6.32],[6.3,7.0,'t']],rv:[[0,0,0,0,0],[1.45,0,0,0,0],[1.75,0,0,.22,0],[2.15,0,0,-.16,0],[2.3,0,0,0,0],...(k=='king'?[[H,0,0,0,0],[H+.15,.05,0,0,0],[3.45,.05,0,0,0],[4.15,.10,0,0,-.05],[4.45,.12,0,0,-.11]]:[])],
   fc:k=='king'?null:[[H,'belly',.35,.7,.12],[3.5,'belly',1.162,1.45]],ds:null,vds:k=='king'?null:3.2,cr:k=='king'?null:undefined,
   vcr:k=='king'?[[0,0,0,0,0,0,0,1],[3.6,0,0,0,0,0,0,1],[3.8,1,D-.25,.05,.95,.5,.2,1],[4.2,1,D-.66,.22,.10,1.3,.4,1],[4.4,1,D-.80,.30,.22,1.5,.4,1],[4.65,1,D-.92,.36,.05,1.57,.1,1],[5,1,D-.94,.37,.05,1.57,0,1]]:null,
   slow:fast,ev:[[.45,'smokeA'],[1.35,'smokeA'],[2.2,'swish'],[H,'hit'],[H,'shake'],[k=='rook'?4.2:k=='king'?4.45:4.0,'thud'],[5.0,'ash']],dV:[[4.9,0],[6.0,1]],
   cam:S.cam.map(a=>[a[0]>3.5?a[0]+.8:a[0],a[1]*1.08,a[2]*1.08,a[3]])}}
 // конь: пешка выходит из дыма сбоку, у самого корпуса, и колет под рёбра
 const w=-1,I=NG,a0=D-.20,l0=.66,l1=.50,y=Math.PI/2,P=POSES;
 DEF.knight.shadow={...S,end:9.6,V:[[0,I],[H,I],[H+.13,P.nhurt,'o'],[H+.45,P.nhurt],[3.25,P.nweak],[3.75,P.nweak],[3.91,P.nf1],[4.34,P.nf2],[4.69,P.nf3],[5.14,P.nf4],[5.34,P.nf5],[10,P.nf5]],vact:[idle('knight',0),[H,null,0,0,.12]],
  ra:[[0,0,0,0],[1.29,0,0,0],[1.3,a0,w*(l0+.12),y],[2.13,a0,w*(l0+.10),y],[H,a0,w*l1,y],[3.3,a0,w*l1,y],[3.75,a0,w*(l0+.10),y],[7.0,a0,w*(l0+.10),y],[8.0,D,0,y],[8.7,D,0,0]],walk:[[3.3,3.77,'c'],[7.0,8.02],[8.0,8.7,'t']],rv:[[0,0,0,0,0],[H,0,0,0,0],[H+.2,0,.05,0,0]],
  fc:null,ds:null,vds:3.95,slow:fast,ev:[[.45,'smokeA'],[1.35,'smokeA'],[2.2,'swish'],[H,'hit'],[H,'shake'],[2.5,'neigh'],[3.55,'swish2'],[4.31,'thud'],[5.29,'thud'],[5.31,'dustV'],[6.3,'ash']],dV:[[6.2,0],[7.2,1]],
  cam:[[0,2.0,.9,.1],[.9,1.6,.9,-.3],[1.35,.95,1.05,-.95],[2.1,.62,.95,-1.0],[3.2,.62,.95,-.98],[4.2,.85,1.1,-1.05],[6.2,1.0,1.1,-1.0],[7.6,1.7,1.0,-.3],[8.6,2.0,.95,.1]]}}
export {EV,FALLS,BK,HURT,idle};
