// Кентавр: торс и руки ведёт общий скелет бойца, конское тело и четыре ноги считаются здесь
import * as T from 'three';
import {makeRig} from './rig.js';
export const CENT={"hips": [0.0, 0.47, 0.06], "spine": [0.0, 0.565, 0.15], "chest": [0.0, 0.69, 0.145], "head": [0.0, 0.85, 0.135], "headtop": [0.0, 0.97, 0.15], "rump": [0.0, 0.47, -0.12], "armR": [-0.132, 0.775, 0.095], "foreR": [-0.165, 0.655, 0.1], "handR": [-0.222, 0.525, 0.125], "fistR": [-0.222, 0.47, 0.125], "armL": [0.132, 0.775, 0.095], "foreL": [0.165, 0.655, 0.1], "handL": [0.224, 0.525, 0.125], "fistL": [0.224, 0.47, 0.125], "faR": [-0.082, 0.4, 0.155], "fbR": [-0.066, 0.215, 0.23], "fcR": [-0.065, 0.095, 0.245], "ftR": [-0.068, 0.012, 0.288], "faL": [0.082, 0.4, 0.155], "fbL": [0.078, 0.225, 0.235], "fcL": [0.042, 0.156, 0.156], "ftL": [0.038, 0.121, 0.072], "haR": [-0.085, 0.42, -0.245], "hbR": [-0.088, 0.3, -0.185], "hcR": [-0.062, 0.195, -0.345], "hdR": [-0.062, 0.085, -0.325], "htR": [-0.068, 0.012, -0.318], "haL": [0.085, 0.42, -0.245], "hbL": [0.088, 0.3, -0.165], "hcL": [0.08, 0.2, -0.295], "hdL": [0.086, 0.085, -0.235], "htL": [0.09, 0.012, -0.215], "tl0": [0.0, 0.505, -0.325], "tl1": [0.0, 0.45, -0.41], "tl2": [0.0, 0.33, -0.43], "tl3": [0.0, 0.21, -0.435], "tl4": [0.0, 0.1, -0.44], "tl5": [0.0, 0.02, -0.45], "grip": [-0.2195, 0.4956, 0.0988], "tip": [-0.0987, 0.2297, 0.579], "gripL": [0.2195, 0.4956, 0.0988], "tipL": [0.1335, 0.3063, 0.4406], "palmL": [0.205, 0.462, 0.125], "flat": [-0.969, 0.0056, 0.247]};
const v=a=>new T.Vector3(a[0],a[1],a[2]),M=new T.Matrix4,E=new T.Euler,X=new T.Vector3(1,0,0);
const eul=a=>new T.Quaternion().setFromEuler(E.set(a[0],a[1],a[2]||0,'YXZ'));
const frame=(a,n)=>{a=a.clone().normalize();n=n.clone().addScaledVector(a,-n.dot(a)).normalize();return new T.Quaternion().setFromRotationMatrix(M.makeBasis(a,n,a.clone().cross(n)))};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const J={};for(const k in CENT)J[k]=v(CENT[k]);const d=(a,b)=>J[b].clone().sub(J[a]);
const up=makeRig(Object.fromEntries(['hips','spine','chest','head','headtop','armR','foreR','handR','armL','foreL','handL','palmL','grip','tip','flat'].map(k=>[k,CENT[k]])));
// Нога: копыто задано центром подошвы [x,y,z] и наклоном (плюс: носок вниз). off от бабки до подошвы, одинаково для левой и правой
const G0=.0075,OFF={f:new T.Vector3(0,-.0795,.043),h:new T.Vector3(0,-.0705,.010)},LEG={};
for(const s of['R','L']){const g=s=='R'?-1:1;
  LEG['f'+s]={b:['fa','fb','fc'].map(k=>k+s),par:'hips',piv:J['fa'+s],l:[d('fa'+s,'fb'+s).length(),d('fb'+s,'fc'+s).length()],r:[['fa','fb'],['fb','fc'],['fc','ft']].map(([a,b])=>frame(d(a+s,b+s),X).invert()),off:OFF.f,g};
  LEG['b'+s]={b:['ha','hb','hc','hd'].map(k=>k+s),par:'rump',piv:J['ha'+s],l:[d('ha'+s,'hb'+s).length(),d('hb'+s,'hc'+s).length(),d('hc'+s,'hd'+s).length()],r:[['ha','hb'],['hb','hc'],['hc','hd'],['hd','ht']].map(([a,b])=>frame(d(a+s,b+s),X).invert()),off:OFF.h,g}}
for(const k of['f','b']){const R=LEG[k+'R'],Lf=LEG[k+'L'];Lf.pos=R.l.map((l,i)=>[Lf.b[i+1],d(Lf.b[i],Lf.b[i+1]).multiplyScalar(l/Lf.l[i])]);Lf.l=R.l} // левые ноги той же длины, что правые
// задняя нога: бедро вперёд, голень назад, плюсна почти отвесно; f насколько сложена
const HA=f=>[.42+f*.95,-.78-f*1.05,-.02+f*.95],chain=(l,a)=>{let z=0,y=0;return a.map((t,i)=>[z+=Math.sin(t)*l[i],y-=Math.cos(t)*l[i]])};
export const reach={f:LEG.fR.l[0]+LEG.fR.l[1]};
function leg(b,W,pos,L,t,lf=0){const front=L.par=='hips',par=W[L.par],q=eul([0,t[4]||0,0]).premultiply(new T.Quaternion().slerp(W.hips,lf)),off=L.off.clone().applyQuaternion(eul([t[3],0,0])).applyQuaternion(q),foot=new T.Vector3(t[0],t[1]+G0,t[2]);if(lf>0)foot.lerp(foot.clone().sub(J.hips).applyQuaternion(W.hips).add(pos.hips),lf);foot.sub(off); // центр сустава над копытом
  const p0=J[L.par],rel=L.piv.clone().sub(p0),inv=par.clone().invert();let piv=rel.clone().applyQuaternion(par).add(pos[L.par]);
  // лопатка и таз немного скользят вслед за копытом
  const loc=foot.clone().sub(piv).applyQuaternion(inv),sl=new T.Vector3(0,clamp((front?.29:.33)+loc.y,-.02,.045)*.0,clamp(loc.z*(front?.38:.2),-.06,.065));const D=foot.clone().sub(piv).length(),mx=L.l.reduce((a,x)=>a+x,0)*(front?.995:.965);
  piv.add(sl.clone().applyQuaternion(par));let r=foot.clone().sub(piv),R=Math.min(mx,r.length());L.over=r.length()-mx;
  const ax=X.clone().applyQuaternion(par),side=ax,dir=r.clone().normalize();const n=side.clone().addScaledVector(dir,-side.dot(dir)).normalize(),fw=n.clone().cross(dir).negate().normalize(); // fw: вперёд в плоскости ноги
  let S;if(front){const[l1,l2]=L.l,x=(l1*l1-l2*l2+R*R)/(2*R),h=Math.sqrt(Math.max(0,l1*l1-x*x));S=[dir.clone().multiplyScalar(x).addScaledVector(fw,h),dir.clone().multiplyScalar(R-x).addScaledVector(fw,-h)]}
  else{let a=-.55,c=1.25;for(let i=0;i<22;i++){const m=(a+c)/2,e=chain(L.l,HA(m))[2];Math.hypot(...e)>R?a=m:c=m}const A=HA((a+c)/2),e=chain(L.l,A)[2],b0=Math.atan2(e[0],-e[1]);S=A.map((t,i)=>dir.clone().multiplyScalar(Math.cos(t-b0)*L.l[i]).addScaledVector(fw,Math.sin(t-b0)*L.l[i]))}
  if(L.pos)for(const[k,x]of L.pos)b[k].position.copy(x);let Pq=par;S.forEach((s,i)=>{const w=frame(s,n).multiply(L.r[i]),B=b[L.b[i]];B.quaternion.copy(Pq.clone().invert().multiply(w));if(i==0)B.position.copy(rel).add(sl);Pq=w});
  const hd=L.off.clone().normalize().applyQuaternion(eul([t[3],0,0])).applyQuaternion(q),hn=X.clone().applyQuaternion(q),w=frame(hd,hn).multiply(L.r[L.r.length-1]);
  b[L.b[L.b.length-1]].quaternion.copy(Pq.invert().multiply(w))}
const REST=J.spine.clone();
/* Поза: P место корпуса, H его наклон, R круп относительно корпуса, T торс, D голова, руки hR/hL и клинок s/e в осях торса, fR fL bR bL копыта [x,y,z,наклон] */
export function centaur(b,p){const qh=eul(p.H),qt=eul(p.T),sp=REST.clone().sub(J.hips).applyQuaternion(qh).add(v(p.P)),m=a=>{const x=v(a).sub(REST).applyQuaternion(qt).add(sp);return[x.x,x.y,x.z]},dr=a=>{const x=v(a).applyQuaternion(qt);return[x.x,x.y,x.z]};
  const W={hips:qh},qr=eul(p.R);b.rump.quaternion.copy(qr);W.rump=qh.clone().multiply(qr);const legs=()=>{const pos={hips:v(p.P)};pos.rump=d('hips','rump').applyQuaternion(qh).add(pos.hips);let o=0;for(const k of['fR','fL','bR','bL']){leg(b,W,pos,LEG[k],p[k],p.lf?.[0]||0);if(p[k][1]<.05&&!(p.lf?.[0]>.3))o=Math.max(o,LEG[k].over*(1-p[k][1]/.05))}return o};
  for(let i=0;i<3;i++){const o=legs();if(o<.001)break;p.P=[p.P[0],p.P[1]-o*1.05,p.P[2]];sp.y-=o*1.05} // нога не достаёт до доски: корпус опускается, а не копыто повисает
  const u={...p,hR:m(p.hR),hL:m(p.hL),s:dr(p.s)};if(p.e)u.e=dr(p.e);if(p.pR)u.pR=[...dr(p.pR),p.pR[3]];if(p.pL)u.pL=[...dr(p.pL),p.pL[3]];up(b,u);p.grip=u.grip;p.tip=u.tip}
centaur.legs=LEG;
// Верх из снятого движения: корпус, голова, руки и меч; конское тело остаётся за позой. key держит сторону перехода
const UPB=['spine','chest','head','armR','upR','foreR','twistR','handR','armL','upL','foreL','twistL','handL','swordR'],SG=Symbol(),TWS=Symbol();
centaur.fk=(b,names,q,h,w,key,yaw=0)=>{const old=w<1?UPB.map(k=>b[k].quaternion.clone()):null,G={},hq=b.hips.quaternion,ry=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),lean=new T.Quaternion().slerp(hq,.4).multiply(ry);names.forEach((n,i)=>G[n]=lean.clone().multiply(q[i]));const set=(k,par,g)=>b[k].quaternion.copy(par.clone().invert().multiply(g));
  set('spine',hq,G.spine);set('chest',G.spine,G.chest);set('head',G.chest,G.head);
  for(const s of['R','L']){set('arm'+s,G.chest,G['sh'+s]);set('up'+s,G['sh'+s],G['arm'+s]);b['fore'+s].quaternion.copy(G['sh'+s].clone().invert().multiply(G['fore'+s]));const o=G['fore'+s].clone().invert().multiply(G['hand'+s]),fa=d('fore'+s,'hand'+s).normalize(),a=2*Math.atan2(o.x*fa.x+o.y*fa.y+o.z*fa.z,o.w);b['hand'+s].quaternion.copy(o);let tw=Math.atan2(Math.sin(a),Math.cos(a));const pt=b[TWS]?.[s];if(pt!==undefined){while(tw-pt>Math.PI)tw-=2*Math.PI;while(pt-tw>Math.PI)tw+=2*Math.PI}(b[TWS]??={})[s]=tw;b['twist'+s].quaternion.setFromAxisAngle(fa,tw*.7)}
  set('swordR',G.handR,G.swordR);
  if(old){const kp=b[SG]?.key===key?b[SG]:(b[SG]={key,s:{}});UPB.forEach((k,i)=>{const z=b[k].quaternion.clone(),o=old[i],dd=o.dot(z),g=kp.s[k]??=dd<0?-1:1,a=Math.acos(clamp(dd*g,-1,1)),n=Math.sin(a),x=n<1e-3?1-w:Math.sin((1-w)*a)/n,y=(n<1e-3?w:Math.sin(w*a)/n)*g;b[k].quaternion.set(o.x*x+z.x*y,o.y*x+z.y*y,o.z*x+z.z*y,o.w*x+z.w*y).normalize()})}};
// Хвост: цепочка тянется за крупом, качается и хлещет
export class Tail{constructor(b,J_,def,root){this.b=b;this.root=root;const h=J.rump;this.rel=[0,1,2,3,4,5].map(i=>J['tl'+i].clone().sub(h));this.dv=[0,1,2,3,4].map(i=>d('tl'+i,'tl'+(i+1)));this.t=Math.random()*9;this.x=null}
  reset(){this.x=null}
  step(dt){const B=this.b.rump,sc=this.root.scale.x,pw=B.getWorldQuaternion(new T.Quaternion()),up=new T.Vector3(0,1,0),yq=this.root.quaternion;this.t+=dt;const t=this.t,back=new T.Vector3(0,0,-1).applyQuaternion(pw),sd=new T.Vector3(1,0,0).applyQuaternion(pw);
    const sw=.05*Math.sin(t*1.7)+.05*Math.sin(t*.63)*Math.sin(t*2.9);const base=B.localToWorld(this.rel[0].clone());
    // покой: хвост отходит назад и свисает вниз
    const len=this.dv.map(q=>q.length()*sc),ang=[.95,.34,.12,.06,.04],rest=[base];{let p=base;const bk=back.clone();bk.y*=.35;bk.normalize();for(let i=0;i<5;i++){p=p.clone().addScaledVector(bk,Math.sin(ang[i])*len[i]).addScaledVector(up,-Math.cos(ang[i])*len[i]).addScaledVector(sd,sw*sc*i*.35);rest.push(p)}}
    if(!this.x||this.x[0].distanceTo(base)>.5){this.x=rest.map(p=>p.clone());this.o=rest.map(p=>p.clone())}
    const n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n,x=this.x,o=this.o,x0=x[0].clone();for(let k=0;k<n&&dt>0;k++){x[0].lerpVectors(x0,base,(k+1)/n);for(let i=1;i<6;i++){const vx=x[i].clone().sub(o[i]).multiplyScalar(Math.exp(-5*h)),vm=3.4*h;if(vx.length()>vm)vx.setLength(vm);o[i].copy(x[i]);x[i].add(vx).addScaledVector(rest[i].clone().sub(x[i]),(i<2?160:i<3?70:34)*h*h);x[i].y-=2.2*h*h}
      for(let m=0;m<4;m++)for(let i=1;i<6;i++){const q=x[i].clone().sub(x[0]);const f=q.dot(back);const mn=(.05+.012*i)*sc;if(f<mn)x[i].addScaledVector(back,mn-f);x[i].y=Math.max(.03,x[i].y);const dv=x[i].clone().sub(x[i-1]).normalize(),pd=i>1?x[i-1].clone().sub(x[i-2]).normalize():back.clone().multiplyScalar(.8).addScaledVector(up,-.6);let c=dv.dot(pd);if(c<.5){dv.addScaledVector(pd,.62-c).normalize();o[i].lerp(x[i],.5)}if(dv.y>.35){dv.y=.35;dv.normalize()}x[i].copy(x[i-1]).addScaledVector(dv,len[i-1])}}
    let par=pw.clone();const q=new T.Quaternion();for(let i=0;i<5;i++){const bd=this.dv[i].clone().normalize().applyQuaternion(par),cd=x[i+1].clone().sub(x[i]).normalize();q.setFromUnitVectors(bd,cd);const w=q.clone().multiply(par);this.b['tl'+i].quaternion.copy(par.clone().invert().multiply(w));par=w}}}
// ===== Ход. ph фаза, C длина цикла в долях модели, m 'g' галоп
const frc=x=>x-Math.floor(x),sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
export const CW={walk:{C:.50,duty:.62,o:{bL:0,fL:.23,bR:.5,fR:.73},lift:[.055,.05]},gallop:{C:1.42,duty:.22,o:{bL:.0,bR:.10,fL:.36,fR:.48},lift:[.15,.13]}};
export const HX={fR:[-.072,.255],fL:[.072,.255],bR:[-.075,-.27],bL:[.075,-.27]}; // копыта в стойке
export function step4(p,ph,m,w,C,Y=0){if(w<=0)return;const g=m=='g',c=CW[g?'gallop':'walk'],S=(C??c.C)*c.duty,Yd=Y*c.duty;const bob=TAU=>Math.sin(TAU*6.2832);
  for(const k in HX){const f=k[0]=='f',u=frc(ph-c.o[k]),[x,z0]=HX[k],zc=z0+(g?(f?.0:-.0):f?-.03:.02);let z,y=0,a=0,yw=0;
    if(u<c.duty){const q=u/c.duty;z=S*(.5-q);yw=Yd*(.5-q);a=q>.62?(q-.62)/.38*(g?.55:.42):0;y=a>0?Math.max(0,Math.sin(a)*.040):0} // пятка отрывается первой
    else{const q=(u-c.duty)/(1-c.duty),e=sm(q);yw=Yd*(-.5+e);z=S*(-.5+e)+(g?(f?.10:.05)*Math.sin(Math.PI*Math.min(1,q*1.12))*q:0);const L=c.lift[f?0:1];y=L*Math.pow(Math.sin(Math.PI*Math.min(1,q*.96+.04)),1.15)+(1-q)**3*.026;a=mix(g?.55:.42,0,sm(clamp(q*1.05,0,1)))+(g?1.35:.95)*Math.sin(Math.PI*Math.pow(q,.8))*(f?1:.75)}
    const X0=x*(g?.82:.93),Z0=zc+z,cs=Math.cos(yw),sn=Math.sin(yw),t=[X0*cs+Z0*sn,y,Z0*cs-X0*sn,a,yw];p[k]=t.map((q,i)=>mix(p[k][i]||0,q,w))}
  if(g){const s=Math.sin((ph-.12)*6.2832),q=Math.sin((ph-.62)*6.2832);p.P[1]+=w*(.012+.030*Math.sin((ph+.02)*6.2832));p.H[0]+=w*(.03+.115*Math.sin((ph+.33)*6.2832));p.R[0]+=w*.20*Math.sin((ph+.30)*6.2832);p.T[0]+=w*(.16-.05*s)}
  else{const s=Math.sin(ph*12.566);p.P[1]+=w*(.004*s-.006);p.P[0]+=w*.008*Math.sin(ph*6.2832);p.H[2]=(p.H[2]||0)+w*.022*Math.sin(ph*6.2832+.6);p.H[1]+=w*.03*Math.sin(ph*6.2832);p.T[1]-=w*.05*Math.sin(ph*6.2832);p.T[0]+=w*.012*s;p.R[1]+=w*.05*Math.sin(ph*6.2832+3.1)}}
// удары копыт о доску для звука и пыли
export const beats=m=>Object.values(CW[m=='g'?'gallop':'walk'].o);
