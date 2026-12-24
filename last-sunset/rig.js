// Скелет бойца: по позе (куда поставить ступни, кисти, клинок) считает поворот каждой кости.
import * as T from 'three';
const v=(a)=>new T.Vector3(a[0],a[1],a[2]);
const sub=(a,b)=>a.clone().sub(b),E=new T.Euler(),M=new T.Matrix4();
const eul=(a)=>new T.Quaternion().setFromEuler(E.set(a[0],a[1],a[2],'YXZ'));
function frame(a,n){a=a.clone().normalize();n=n.clone().addScaledVector(a,-n.dot(a)).normalize();return new T.Quaternion().setFromRotationMatrix(M.makeBasis(a,n,a.clone().cross(n)))}
/* J точки модели в исходной стойке; dual: клинок и в левой руке */
export function makeRig(J0,dual){const J={};for(const k in J0)if(k!='sole'&&k!='fax'&&k!='soft'&&k!='kr')J[k]=v(J0[k]);const fx=J0.fax?{R:v(J0.fax.R),L:v(J0.fax.L)}:FAX;const SO=J0.sole&&Object.fromEntries(['R','L'].map(s=>[s,J0.sole[s].map(a=>v(a).sub(J['foot'+s]))]));
const limb=(A,B,C)=>{const p=sub(J[B],J[A]),q=sub(J[C],J[B]),n=p.clone().cross(q);return{l1:p.length(),l2:q.length(),f1:frame(p,n).invert(),f2:frame(q,n).invert()}};
const L={armR:limb('armR','foreR','handR'),armL:limb('armL','foreL','handL'),...(J.thighR&&{legR:limb('thighR','shinR','footR'),legL:limb('thighL','shinL','footL')})};
const yaw0=(a,b)=>{const d=sub(J[b],J[a]);return Math.atan2(d.x,d.z)},fy=J.thighR&&{R:yaw0('footR','toeR'),L:yaw0('footL','toeL')};
const SB={R:sub(J.tip,J.grip).normalize(),L:dual?sub(J.tipL,J.gripL).normalize():null},hl0=dual?null:frame(sub(J.palmL,J.handL),new T.Vector3(0,0,1)).invert();
function ik(l,a,t,pole,ext=.985,kx=0){ // двухзвенная конечность
  const d=sub(t,a);let r=d.length();const mx=(l.l1+l.l2)*ext,mn=Math.abs(l.l1-l.l2)+.03;const u=d.normalize();r=Math.min(mx,Math.max(mn,r));
  let sg=1;if(kx>0){const Lm=l.l1+l.l2;r+=kx;if(r>Lm){r=2*Lm-r;sg=-1}} // сетка колена согнута чуть сильнее кости: на прямой ноге доразгибаем
  const x=(l.l1**2-l.l2**2+r*r)/(2*r),h=sg*Math.sqrt(Math.max(0,l.l1**2-x*x)),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();
  const mid=a.clone().addScaledVector(u,x).addScaledVector(p,h),end=a.clone().addScaledVector(u,r),e1=sub(mid,a),e2=sub(end,mid),n=p.clone().cross(u);
  return{mid,end,q1:frame(e1,n).multiply(l.f1),q2:frame(e2,n).multiply(l.f2)}}
// Кисть с клинком: направление клинка точное, а выворот делят предплечье (скручивание), запястье и поворот рукояти в кулаке
const SLD=Symbol(),BLN=Symbol(),TWR=Symbol(),TWL=Symbol(),HWR=Symbol(),HWL=Symbol(),SWR=Symbol(),SWL=Symbol();
const FA={R:sub(J.handR,J.foreR).normalize(),L:sub(J.handL,J.foreL).normalize()},UA={R:sub(J.foreR,J.armR).normalize(),L:sub(J.foreL,J.armL).normalize()},I=new T.Quaternion(),MAXW=.62,MAXT=1.25;
const ang=q=>2*Math.acos(Math.min(1,Math.abs(q.w)));
function split(rel,fa){const k=rel.x*fa.x+rel.y*fa.y+rel.z*fa.z;let a=2*Math.atan2(k,rel.w);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;const tw=new T.Quaternion().setFromAxisAngle(fa,a);return{a,sw:rel.clone().multiply(tw.clone().invert())}}
// Плечо: сустав только наклоняется (наплечник цел), скручивание нарастает к локтю на кости up
const near=(b,K,a)=>{const o=b[K];if(o!==undefined){while(a-o>Math.PI)a-=2*Math.PI;while(o-a>Math.PI)a+=2*Math.PI;if(Math.abs(a)>4.2)a-=Math.sign(a)*2*Math.PI}return b[K]=a}; // угол без перескока через полный оборот
function upper(b,W,q,A,s){const rel=W.chest.clone().invert().multiply(q),x=split(rel,UA[s]);x.a=near(b,s=='R'?TWR:TWL,x.a);const sw=x.sw.multiply(new T.Quaternion().setFromAxisAngle(UA[s],x.a*.2));
  b[A].quaternion.copy(sw);W[A]=W.chest.clone().multiply(sw);b['up'+s].quaternion.copy(sw.clone().invert().multiply(rel))}
// Локоть: анатомическое направление, отводим его, если плечо пришлось бы перекрутить
function elbow(b,W,s,a,t,d,hug,pl){let pole;const ax=sub(t,a).normalize(),inv=W.chest.clone().invert(),c=ax.clone().applyQuaternion(inv),g=s=='R'?-1:1;
  pole=new T.Vector3(g*.5,-c.z-.15-(hug?1.1*Math.max(0,-g*c.x):0),c.y-.15).applyQuaternion(W.chest);const fw=pl?pl[3]:0;if(fw>0)pole.normalize().lerp(v(pl).normalize(),fw); // рука вперёд: локоть вниз, вниз: назад, вверх: вперёд
  const K=s=='R'?SWR:SWL,go=f=>ik(L['arm'+s],a,t,pole.clone().applyAxisAngle(ax,f));let bf=0,bc=1e9;
  for(let i=-14;i<=14;i++){const f=i*.12,o=go(f),tw=split(inv.clone().multiply(o.q1),UA[s]).a,wr=d?SB[s].clone().applyQuaternion(o.q2).angleTo(d):0,c=(.5+6*fw)*f*f+3*Math.max(0,Math.abs(tw)-1.2)**2+2.5*Math.max(0,wr-.45)**2; // и чтобы запястье не ломалось
    if(c<bc){bc=c;bf=f}}
  const o=b[K];b[K]=o===undefined?bf:o+Math.max(-.12,Math.min(.12,(bf-o)*.5));return go(b[K])}
function sword(b,W,d,F,H,s,roll){const fa=FA[s],q=new T.Quaternion().setFromUnitVectors(SB[s].clone().applyQuaternion(W[F]),d).multiply(W[F]);if(roll)q.premultiply(new T.Quaternion().setFromAxisAngle(d,roll)); // кратчайший поворот от предплечья к нужному направлению клинка
  const x=split(W[F].clone().invert().multiply(q),fa),a=MAXT*Math.tanh(near(b,s=='R'?HWR:HWL,x.a)/MAXT),w=ang(x.sw),lim=w<1e-4?0:Math.min(w,MAXW+.25*Math.max(0,w-MAXW))/w;
  const hand=I.clone().slerp(x.sw,lim).multiply(new T.Quaternion().setFromAxisAngle(fa,a));
  b['twist'+s].quaternion.setFromAxisAngle(fa,a*.8);b[H].quaternion.copy(hand);W[H]=W[F].clone().multiply(hand);W['sword'+s]=q;b['sword'+s].quaternion.copy(W[H].clone().invert().multiply(q))}
// Двуручный хват: левый кулак ищет своё место на древке ниже правого (sl расстояние между кулаками)
function hold(b,W,pos,p,two,A,F,H,set,free){const d=v(p.s).normalize(),g0=sub(J.grip,J.handR).applyQuaternion(W.handR).add(pos.handR),q=new T.Vector3();let bs=.2,bc=1e9;
  for(let s=.075;s<.29;s+=.01){const o=q.copy(g0).addScaledVector(d,-s).distanceTo(pos[A]),c=(s-p.sl[0])**2+60*Math.max(0,o-.305)**2+30*Math.max(0,.13-o)**2;if(c<bc){bc=c;bs=s}}
  b[SLD]=b[SLD]===undefined?bs:b[SLD]+Math.max(-.012,Math.min(.012,bs-b[SLD]));q.copy(g0).addScaledVector(d,-b[SLD]); // кулак скользит туда, куда достаёт рука
  const h=v(p.hL),dir=free.clone().lerp(d,two).normalize(),off=new T.Vector3();
  let t=h.clone().lerp(q,two),g;for(let i=0;i<4;i++){const k=elbow(b,W,'L',pos[A],t,dir,true);upper(b,W,k.q1,A,'L');set(F,k.q2,A);pos[H]=k.end;sword(b,W,dir,F,H,'L');g=sub(J.gripL,J.handL).applyQuaternion(W[H]).add(k.end);if(i<3)t.addScaledVector(q.clone().sub(g),two)}p.gap=g.distanceTo(q)*two}
const Lr=Object.fromEntries(['R','L'].filter(()=>J.thighR).map(s=>[s,L['leg'+s].l1+L['leg'+s].l2])),La=J.thighR?(Lr.R+Lr.L)/2:0;
applyPose.leg=La;
// Поза из снятого движения: мировые повороты костей q по списку names, h таз; w сила
const FKK=Symbol();
applyPose.fk=(b,names,q,h,w,key)=>{const K=['hips','spine','chest','head','armR','upR','foreR','twistR','handR','armL','upL','foreL','twistL','handL','thighR','shinR','footR','thighL','shinL','footL','swordR'].filter(k=>b[k]&&(k!='swordR'||names.includes(k))),old=w<1?K.map(k=>b[k].quaternion.clone()):null,G={},W={};names.forEach((n,i)=>G[n]=q[i]);
  const set=(n,g,par)=>{W[n]=g;b[n].quaternion.copy(par?W[par].clone().invert().multiply(g):g)};set('hips',G.hips);set('spine',G.spine,'hips');set('chest',G.chest,'spine');set('head',G.head,'chest');
  for(const s of['R','L']){upper(b,W,G['arm'+s],'arm'+s,s);if(G['sh'+s]){b['arm'+s].quaternion.copy(W.chest.clone().invert().multiply(G['sh'+s]));b['up'+s].quaternion.copy(G['sh'+s].clone().invert().multiply(G['arm'+s]));W['arm'+s]=G['sh'+s]}set('fore'+s,G['fore'+s],'arm'+s);b['twist'+s]?.quaternion.identity();b['hand'+s].quaternion.identity();set('thigh'+s,G['thigh'+s],'hips');set('shin'+s,G['shin'+s],'thigh'+s);set('foot'+s,G['foot'+s],'shin'+s)}
  if(G.handR&&J0.fax)for(const s of['R','L'])b['hand'+s].quaternion.copy(W['fore'+s].clone().invert().multiply(G['hand'+s]));if(G.swordR){for(const s of['R','L']){const o=W['fore'+s].clone().invert().multiply(G['hand'+s]),x=split(o,sub(J['hand'+s],J['fore'+s]).normalize());b['hand'+s].quaternion.copy(o);b['twist'+s]?.quaternion.setFromAxisAngle(sub(J['hand'+s],J['fore'+s]).normalize(),Math.atan2(Math.sin(x.a),Math.cos(x.a))*.7)}b.swordR.quaternion.copy(G.handR.clone().invert().multiply(G.swordR))}if(old){const kp=key===undefined?null:b[FKK]?.key===key?b[FKK]:(b[FKK]={key,s:{}});K.forEach((k,i)=>{const z=b[k].quaternion.clone(),o=old[i],d=o.dot(z);if(!kp)return b[k].quaternion.copy(o.slerp(z,w));
    const g=kp.s[k]??=d<0?-1:1,c=Math.min(1,Math.max(-1,d*g)),a=Math.acos(c),n=Math.sin(a);const x=n<1e-3?1-w:Math.sin((1-w)*a)/n,y=(n<1e-3?w:Math.sin(w*a)/n)*g;b[k].quaternion.set(o.x*x+z.x*y,o.y*x+z.y*y,o.z*x+z.z*y,o.w*x+z.w*y).normalize()})};b.hips.position.lerp(h,w)};
return applyPose;function applyPose(b,p){
  const W={},pos={},set=(n,q,par)=>{W[n]=q;b[n].quaternion.copy(par?W[par].clone().invert().multiply(q):q)};
  const at=(n,par)=>pos[n]=sub(J[n],J[par]).applyQuaternion(W[par]).add(pos[par]);
  const qh=eul(p.H),qc=eul(p.T),qf=(s,f)=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),f[3]).multiply(eul([f[4],0,0])).multiply(eul([0,-fy[s],0])),ank={};
  const w0=p.wk||0,wk=J0.soft?w0:1,kap={},LG={};
  for(const s of J.thighR?['R','L']:[]){const l=L['leg'+s],k=kap[s]=1+(La/(l.l1+l.l2)-1)*w0;LG[s]={...l,l1:l.l1*k,l2:l.l2*k}} // на ходу обе ноги одной длины
  if(SO&&wk>0){let dn=0,S0=0,S1=0;const hh={};for(const[i,s]of['R','L'].entries()){const f=p['f'+s],q=qf(s,f);let m=9;for(const a of SO[s])m=Math.min(m,a.clone().applyQuaternion(q).y);let y=f[1]-m;if(p.ya)y=Math.max(y,y+(J['foot'+s].y+p.ya[i]-y)*w0);y=ank[s]=wk*y+(1-wk)*(f[1]+J['foot'+s].y);
      const l=LG[s],h=hh[s]=sub(J['thigh'+s],J.hips).applyQuaternion(qh).add(v(p.P)),d=Math.hypot(h.x-f[0],h.z-f[2]);
      if(p.kf){const a=Math.max(.05,p.kf[i]-(J0.kr||0)),r2=l.l1**2+l.l2**2+2*l.l1*l.l2*Math.cos(a);S0+=p.sup[i];S1+=p.sup[i]*(y+Math.sqrt(Math.max(.01,r2-d*d))-h.y)}} // высота таза: колено опорной ноги согнуто как в образце
    if(p.kf&&S0>0){const up=S1/S0*w0;p.P=[p.P[0],p.P[1]+up,p.P[2]];for(const s of['R','L'])hh[s].y+=up;for(const k of['hR','hL'])p[k]=[p[k][0],p[k][1]+up*.6,p[k][2]]}
    for(const s of['R','L']){const f=p['f'+s],l=LG[s],h=hh[s],mx=(l.l1+l.l2)*(.98+.015*w0),r=Math.min(mx*.97,Math.hypot(h.x-f[0],h.z-f[2]));dn=Math.max(dn,h.y-ank[s]-Math.sqrt(mx*mx-r*r))}
    dn*=wk;if(dn>0){p.P=[p.P[0],p.P[1]-dn,p.P[2]];for(const k of['hR','hL'])p[k]=[p[k][0],p[k][1]-dn,p[k][2]]}} // нога не достаёт до доски: таз опускается, а не стопа повисает
  pos.hips=v(p.P);b.hips.position.copy(pos.hips);
  set('hips',qh);at('spine','hips');set('spine',qh.clone().slerp(qc,.5),'hips');at('chest','spine');set('chest',qc,'spine');at('head','chest');set('head',eul(p.D),'chest');
  for(const s of['R','L']){
    const g=s=='R'?-1:1,A='arm'+s,F='fore'+s,H='hand'+s,two=s=='L'&&p.two?p.two[0]:0;let dir=s=='R'?v(p.s).normalize():dual?v(p.sL).normalize():null;at(A,'chest');
    if(two>.01){hold(b,W,pos,p,two,A,F,H,set,dir)}else{
    let k=elbow(b,W,s,pos[A],v(p['h'+s]),dir,false,p['p'+s]);if(dir){const w=SB[s].clone().applyQuaternion(k.q2).angleTo(dir);p.wrist=s=='R'?w:Math.max(w,p.wrist)}upper(b,W,k.q1,A,s);set(F,k.q2,A);pos[H]=k.end;
    if(dir)sword(b,W,dir,F,H,s,s=='R'?p.w?.[0]:p.wL?.[0]);
    else set(H,frame(sub(k.end,k.mid).normalize().lerp(new T.Vector3(0,-.4,.3),.3),new T.Vector3(-.3,0,1)).multiply(hl0),F)}
    if(p.fg){const f=p.fg[s=='R'?0:1];b['fing'+s].quaternion.setFromAxisAngle(fx[s],f*.8);b['fin2'+s].quaternion.setFromAxisAngle(fx[s],f);b['thm'+s]?.quaternion.setFromAxisAngle(fx[s],-f*.42)}if(!J.thighR)continue; // парит, ног нет
    const f=p['f'+s],Th='thigh'+s,S='shin'+s,Ft='foot'+s;at(Th,'hips');const y=f[3];
    const k=ik(LG[s],pos[Th],new T.Vector3(f[0],ank[s]!==undefined?ank[s]:f[1]+J['foot'+s].y,f[2]),new T.Vector3(Math.sin(y)+g*.12,.1,Math.cos(y)),.985+.012*(p.wk||0));b[S].position.copy(sub(J[S],J[Th]).multiplyScalar(kap[s]));b[Ft].position.copy(sub(J[Ft],J[S]).multiplyScalar(kap[s]));set(Th,k.q1,'hips');set(S,k.q2,Th);
    set(Ft,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),y).multiply(eul([f[4],0,0])).multiply(eul([0,-fy[s],0])),S);
  }
  if(J.flat&&p.e){const d=sub(J.tip,J.grip).applyQuaternion(W.swordR).normalize(),n0=J.flat.clone().applyQuaternion(W.swordR),n=v(p.e);n.addScaledVector(d,-n.dot(d));
    if(n.length()>.05){n.normalize();if(n.dot(b[BLN]||n0)<0)n.negate();b[BLN]=n;W.swordR=new T.Quaternion().setFromAxisAngle(d,Math.atan2(n0.clone().cross(n).dot(d),n0.dot(n))).multiply(W.swordR);b.swordR.quaternion.copy(W.handR.clone().invert().multiply(W.swordR))}} // топор повёрнут лезвием по ходу удара (e: ось, вокруг которой идёт замах)
  p.grip=sub(J.grip,J.handR).applyQuaternion(W.handR).add(pos.handR);p.tip=sub(J.tip,J.grip).applyQuaternion(W.swordR).add(p.grip);
  if(dual){p.gripL=sub(J.gripL,J.handL).applyQuaternion(W.handL).add(pos.handL);p.tipL=sub(J.tipL,J.gripL).applyQuaternion(W.swordL).add(p.gripL)}
}}
export const PAWN={hips:[-.046,.51,-.10],spine:[-.052,.6,-.10],chest:[-.055,.69,-.095],head:[-.055,.80,-.085],
 armR:[-.145,.765,-.11],foreR:[-.25,.714,-.034],handR:[-.128,.658,.085],armL:[.07,.772,-.085],foreL:[.1772,.6913,-.0855],handL:[.2485,.6041,-.0133],
 thighR:[-.1,.475,-.115],shinR:[-.2098,.3197,-.1297],footR:[-.175,.07,-.235],thighL:[.012,.475,-.07],shinL:[.1246,.3013,.0591],footL:[.205,.07,.01],
 toeR:[-.27,.02,-.19],toeL:[.22,.02,.14],grip:[-.103,.6349,.0967],tip:[.212,.59,.267],palmL:[.267,.534,.032]};

export const QUEEN={hips:[0.004,0.52,-0.005],spine:[0.004,0.6,-0.01],chest:[0.004,0.68,-0.015],head:[0.003,0.8,-0.005],headtop:[0.003,0.95,0.045],armR:[-0.155,0.765,-0.02],foreR:[-0.197,0.64,-0.035],handR:[-0.236,0.5,0.005],armL:[0.163,0.765,-0.02],foreL:[0.214,0.64,-0.035],handL:[0.258,0.5,0.01],thighR:[-0.075,0.5,-0.02],shinR:[-0.163,0.288,-0.035],footR:[-0.195,0.062,-0.075],thighL:[0.083,0.5,0.0],shinL:[0.171,0.285,0.045],footL:[0.223,0.062,0.005],toeR:[-0.215,0.02,0.0],toeL:[0.24,0.02,0.105],fistR:[-0.233,0.445,0.02],fistL:[0.255,0.445,0.03],grip:[-0.2325,0.4492,0.0247],tip:[-0.141,0.175,0.432],gripL:[0.2512,0.4525,0.0337],tipL:[0.293,0.094,0.346]};
// Плащ и полотнище: узлы цепочек в исходной стойке
export const QCLOTH={chest:{"cape0": [[-0.1323, 0.72, -0.1234], [-0.1558, 0.57, -0.1676], [-0.1987, 0.43, -0.2561], [-0.2539, 0.29, -0.2488], [-0.1888, 0.15, -0.2737]], "cape1": [[0.004, 0.72, -0.1318], [0.004, 0.57, -0.1543], [0.004, 0.43, -0.2396], [0.004, 0.29, -0.2979], [0.004, 0.15, -0.3129]], "cape2": [[0.1403, 0.72, -0.1237], [0.1638, 0.57, -0.1712], [0.2067, 0.43, -0.2754], [0.2619, 0.29, -0.2479], [0.1968, 0.15, -0.2621]]},
 hips:{"tab0": [[0.004, 0.47, 0.0429], [0.004, 0.37, 0.0233], [0.004, 0.27, 0.0483], [0.004, 0.16, 0.0401]]}};

// Ткань: цепочки узлов тянутся за телом с запаздыванием, держат длину и не проходят сквозь ноги
const up=new T.Vector3(0,1,0);
export class Cloth{
  constructor(b,J,def,root){this.b=b;this.root=root;this.c=[];for(const par in def)for(const n in def[par]){const N=def[par][n].map(v),h=v(J[par]);this.c.push({n,par,back:par=='chest',bk:n.startsWith('bk'),rel:N.map(x=>x.clone().sub(h)),d:N.slice(1).map((x,i)=>x.clone().sub(N[i])),x:null,o:null})}}
  reset(){for(const c of this.c)c.x=null}
  step(dt){const sc=this.root.scale.x,q=new T.Quaternion(),pw=new T.Quaternion(),rp=this.root.position,ry=new T.Euler(),legs=['R','L'].map(s=>['thigh','shin','foot'].map(k=>this.b[k+s].getWorldPosition(new T.Vector3())));
    for(const c of this.c){const P=this.b[c.par];P.getWorldQuaternion(pw);const rest=c.rel.map(x=>P.localToWorld(x.clone()));
      const f=new T.Vector3(0,0,1).applyQuaternion(pw).setY(0).normalize();
      if(!c.x||c.x[0].distanceTo(rest[0])>.35){c.x=rest.map(x=>x.clone());c.o=rest.map(x=>x.clone())}
      const n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n;
      for(let k=0;k<n&&dt>0;k++){const a=k==n-1?1:1/(n-k);c.x[0].lerp(rest[0],a);
        for(let i=1;i<c.x.length;i++){const x=c.x[i],o=c.o[i],vx=x.clone().sub(o).multiplyScalar(Math.exp(-(c.back?4.2:6)*h));const vm=(c.back?2.6:c.bk||c.n[0]=='f'?1.3:2)*h;if(vx.length()>vm)vx.setLength(vm);o.copy(x);
          x.add(vx).addScaledVector(rest[i].clone().sub(x),(c.back?34:70)*h*h);x.y-=(c.back?5:3)*h*h}
        for(let m=0;m<4;m++)for(let i=1;i<c.x.length;i++){const x=c.x[i],p=c.x[i-1];
          if(c.back){const r=x.clone().sub(rp),z=r.dot(f)/sc,y=r.y/sc,lim=-.12-.05*Math.max(0,.7-y);if(z>lim&&y>.1)x.addScaledVector(f,(lim-z)*sc);x.y=Math.min(x.y,Math.min(rest[i].y+.16*sc,c.x[i-1].y+.03*sc))}
          if(c.bk){const r=x.clone().sub(rp),z=r.dot(f)/sc,o=rest[i].clone().sub(rp).dot(f)/sc;if(z>o+.015)x.addScaledVector(f,(o+.015-z)*sc)}
          for(const l of legs)for(let g=0;g<2;g++){const s=l[g],e=l[g+1].clone().sub(s),t=Math.min(1,Math.max(0,x.clone().sub(s).dot(e)/e.lengthSq())),w=x.clone().sub(s.clone().addScaledVector(e,t)),D=w.length(),R=(c.back?.095:.075)*sc;if(D<R){if(!c.back)w.copy(f).multiplyScalar(c.bk?-1:1);x.addScaledVector(w.normalize(),(R-D)*(c.back?1:.3))}}
          x.y=Math.max(.02,x.y);const dl=c.d[i-1].length()*sc,e=x.clone().sub(p);x.copy(p).addScaledVector(e.normalize(),dl)}}
      let par=pw.clone();for(let i=0;i<c.d.length;i++){const bd=c.d[i].clone().normalize().applyQuaternion(par),cd=c.x[i+1].clone().sub(c.x[i]).normalize();q.setFromUnitVectors(bd,cd);const w=q.clone().multiply(par);{const B=this.b[c.n+i].quaternion,N=par.clone().invert().multiply(w);if(c.back||c.fresh)B.copy(N);else B.rotateTowards(N,Math.max(.02,dt*13))}par=w}}}
}

// Колдунья: tip/tipL это костяшки, направление s/sL ведёт кисть; fg сгиб пальцев [правые,левые]
export const KING={"hips": [-0.005, 0.56, 0.065], "spine": [-0.008, 0.63, 0.07], "chest": [-0.01, 0.7, 0.07], "head": [-0.005, 0.8, 0.045], "headtop": [-0.002, 0.97, 0.04], "armR": [-0.1, 0.765, 0.0], "foreR": [-0.122, 0.64, 0.005], "handR": [-0.088, 0.583, 0.125], "knR": [-0.068, 0.562, 0.15], "tpR": [-0.04, 0.53, 0.168], "armL": [0.092, 0.765, 0.06], "foreL": [0.112, 0.645, 0.078], "handL": [0.022, 0.597, 0.148], "knL": [-0.015, 0.577, 0.158], "tpL": [-0.045, 0.556, 0.165], "grip": [-0.088, 0.583, 0.125], "tip": [-0.068, 0.562, 0.15], "gripL": [0.022, 0.597, 0.148], "tipL": [-0.015, 0.577, 0.158]};
const FAX={R:v([0.5798, 0.7899, 0.1997]).normalize(),L:v([0.0767, -0.5558, -0.8278]).normalize()};
export const SKIRT=[[[0.0, 0.64, 0.131], [0.0, 0.52, 0.1632], [0.0, 0.41, 0.1762], [0.0, 0.3, 0.1991], [0.0, 0.19, 0.2103], [0.0, 0.05, 0.2206]], [[0.076, 0.64, 0.1316], [0.0802, 0.52, 0.139], [0.0889, 0.41, 0.1539], [0.1016, 0.3, 0.1759], [0.1093, 0.19, 0.1893], [0.1358, 0.05, 0.2353]], [[0.1381, 0.64, 0.0797], [0.1263, 0.52, 0.0729], [0.1361, 0.41, 0.0786], [0.166, 0.3, 0.0958], [0.1879, 0.19, 0.1085], [0.2304, 0.05, 0.133]], [[0.1503, 0.64, 0.0], [0.172, 0.52, 0.0], [0.1938, 0.41, 0.0], [0.2211, 0.3, 0.0], [0.2211, 0.19, 0.0], [0.2778, 0.05, 0.0]], [[0.0721, 0.64, -0.0416], [0.1027, 0.52, -0.0593], [0.1366, 0.41, -0.0789], [0.1783, 0.3, -0.1029], [0.2104, 0.19, -0.1215], [0.2978, 0.05, -0.1719]], [[0.0276, 0.64, -0.0477], [0.0463, 0.52, -0.0802], [0.0676, 0.41, -0.1172], [0.085, 0.3, -0.1472], [0.1136, 0.19, -0.1967], [0.153, 0.05, -0.2649]], [[0.0, 0.64, -0.0469], [0.0, 0.52, -0.0835], [0.0, 0.41, -0.112], [0.0, 0.3, -0.1608], [0.0, 0.19, -0.2164], [0.0, 0.05, -0.2861]], [[-0.0288, 0.64, -0.0499], [-0.0468, 0.52, -0.0811], [-0.0647, 0.41, -0.1121], [-0.0853, 0.3, -0.1477], [-0.1085, 0.19, -0.1879], [-0.1336, 0.05, -0.2314]], [[-0.093, 0.64, -0.0537], [-0.1128, 0.52, -0.0651], [-0.1342, 0.41, -0.0775], [-0.1616, 0.3, -0.0933], [-0.1977, 0.19, -0.1142], [-0.2842, 0.05, -0.1641]], [[-0.1407, 0.64, -0.0], [-0.1236, 0.52, -0.0], [-0.1665, 0.41, -0.0], [-0.2039, 0.3, -0.0], [-0.2218, 0.19, -0.0], [-0.3152, 0.05, -0.0]], [[-0.1143, 0.64, 0.066], [-0.1232, 0.52, 0.0711], [-0.1385, 0.41, 0.08], [-0.1644, 0.3, 0.0949], [-0.1835, 0.19, 0.106], [-0.2746, 0.05, 0.1585]], [[-0.0628, 0.64, 0.1087], [-0.082, 0.52, 0.142], [-0.0746, 0.41, 0.1293], [-0.0812, 0.3, 0.1407], [-0.0937, 0.19, 0.1622], [-0.1097, 0.05, 0.19]]];
// Парящая юбка: цепочки по кругу держат колокол, волнуются и отстают от движения
export class Skirt{
  constructor(b,J,N,root){this.b=b;this.root=root;const h=v(J.hips);this.c=N.map((n,i)=>{const x=n.map(v);return{rel:x.map(p=>p.clone().sub(h)),d:x.slice(1).map((p,j)=>p.clone().sub(x[j])),n:'s'+i+'_'}});this.x=null;this.t=0;this.fl=0}
  reset(){this.x=null}
  step(dt){const H=this.b.hips,sc=this.root.scale.x,pw=new T.Quaternion(),q=new T.Quaternion();this.t+=dt;H.getWorldQuaternion(pw);const t=this.t,m=this.c.length;
    const rest=this.c.map((c,i)=>c.rel.map((r,j)=>{const w=j/5,p=r.clone();if(j){const a=1+w*(.05*Math.sin(t*1.7+i*1.57+j*.9)+.03*Math.sin(t*2.9-i*2.1+j*.6)+this.fl);p.x*=a;p.z*=a;p.y+=w*(.012*Math.sin(t*1.3+i*1.05)+.10*this.fl)}return H.localToWorld(p)}));
    if(!this.x||this.x[0][0].distanceTo(rest[0][0])>.4){this.x=rest.map(r=>r.map(p=>p.clone()));this.o=rest.map(r=>r.map(p=>p.clone()))}
    const X=this.x,O=this.o,n=Math.max(1,Math.ceil(dt/.009)),h=dt/n;
    for(let k=0;k<n&&dt>0;k++){for(let i=0;i<m;i++){X[i][0].lerp(rest[i][0],1/(n-k));for(let j=1;j<6;j++){const x=X[i][j],vx=x.clone().sub(O[i][j]).multiplyScalar(Math.exp(-3.6*h));if(vx.length()>3*h)vx.setLength(3*h);O[i][j].copy(x);x.add(vx).addScaledVector(rest[i][j].clone().sub(x),(58-j*7)*h*h)}}
      for(let it=0;it<3;it++)for(let i=0;i<m;i++)for(let j=1;j<6;j++){const x=X[i][j],y=X[(i+1)%m][j],L=rest[i][j].distanceTo(rest[(i+1)%m][j]),e=y.clone().sub(x),D=e.length()||1e-6;e.multiplyScalar((D-L)/D*.18);x.add(e);y.sub(e);
        const p=X[i][j-1],g=x.clone().sub(p);x.copy(p).addScaledVector(g.normalize(),this.c[i].d[j-1].length()*sc);x.y=Math.max(this.low??.015,x.y)}}
    for(let i=0;i<m;i++){let par=pw.clone();const c=this.c[i];for(let j=0;j<5;j++){q.setFromUnitVectors(c.d[j].clone().normalize().applyQuaternion(par),X[i][j+1].clone().sub(X[i][j]).normalize());const w=q.clone().multiply(par);this.b[c.n+j].quaternion.copy(par.invert().multiply(w));par=w}}}
}

// Ладья: топор жёстко на правом кулаке, левый догоняет по древку
export const ROOK={"hips": [0.0, 0.52, 0.0], "spine": [0.0, 0.6, 0.0], "chest": [0.0, 0.69, 0.0], "head": [-0.003, 0.855, 0.005], "armR": [-0.148, 0.775, -0.01], "foreR": [-0.175, 0.637, -0.035], "handR": [-0.198, 0.49, -0.035], "armL": [0.154, 0.78, -0.01], "foreL": [0.194, 0.655, 0.0], "handL": [0.225, 0.622, 0.142], "thighR": [-0.073, 0.5, 0.0], "shinR": [-0.111, 0.255, 0.002], "footR": [-0.14, 0.065, -0.025], "thighL": [0.072, 0.5, 0.0], "shinL": [0.112, 0.25, 0.002], "footL": [0.15, 0.06, -0.015], "toeR": [-0.163, 0.02, 0.08], "toeL": [0.182, 0.02, 0.075], "grip": [-0.1965, 0.4246, -0.029], "tip": [-0.1368, 0.4576, 0.426], "gripL": [0.227, 0.613, 0.207], "tipL": [0.1618, 1.0622, 0.2818], "flat": [-0.9753, 0.1888, 0.1143]};
// точки подошвы: по ним стопа ставится точно на доску
ROOK.sole={R:[[-.1757,.0032,.0987],[-.1364,.0061,.0572],[-.0985,.0089,-.0311],[-.1223,.009,-.062],[-.2013,.0043,.0296],[-.1843,.0031,.095]],L:[[.1978,.0006,.0989],[.2061,.0009,.0946],[.2182,.0026,.0299],[.1368,.0038,-.0573],[.1138,.0006,-.0271],[.1557,0,.0622]]};
export const RCLOTH={hips:{"fr0": [[-0.0045, 0.505, 0.0687], [-0.0048, 0.43, 0.072], [0.0012, 0.36, 0.0785], [0.0038, 0.29, 0.076], [-0.0017, 0.22, 0.0758]], "bk0": [[-0.0086, 0.505, -0.0761], [-0.005, 0.43, -0.0766], [0.0016, 0.35, -0.0773], [-0.005, 0.27, -0.0752], [0.0047, 0.19, -0.0772]]}};

export const ARCHER={"hips": [0.0, 0.52, 0.0], "spine": [0.0, 0.6, 0.0], "chest": [0.0, 0.69, 0.0], "head": [0.0, 0.825, -0.005], "headtop": [0.0, 0.96, 0.0], "armR": [-0.109, 0.756, -0.025], "armL": [0.109, 0.756, -0.025], "foreR": [-0.143, 0.613, -0.02], "foreL": [0.143, 0.613, -0.02], "handR": [-0.1765, 0.496, 0.0], "handL": [0.1765, 0.496, 0.0], "fistR": [-0.18, 0.44, 0.015], "fistL": [0.18, 0.44, 0.015], "thighR": [-0.05, 0.51, 0.0], "thighL": [0.05, 0.51, 0.0], "shinR": [-0.088, 0.286, 0.01], "shinL": [0.088, 0.286, 0.01], "footR": [-0.134, 0.067, -0.01], "footL": [0.134, 0.067, -0.01], "toeR": [-0.145, 0.02, 0.06], "toeL": [0.145, 0.02, 0.06], "gripL": [0.172, 0.4475, 0.018], "tip": [-0.172, 0.4475, 0.318], "tipL": [0.172, 0.4475, 0.318], "grip": [-0.172, 0.4475, 0.018]};
ARCHER.sole={"R": [[-0.1646, 0.0022, 0.0853], [-0.1449, 0.0021, 0.0757], [-0.1019, 0.0021, -0.0327], [-0.1063, 0.003, -0.0396], [-0.1172, 0.0028, -0.0439], [-0.1294, 0.0026, -0.0402], [-0.1849, 0.0015, 0.0576], [-0.1789, 0.0018, 0.076]], "L": [[0.1628, 0.0002, 0.0859], [0.1796, 0.0017, 0.0776], [0.1856, 0.002, 0.0631], [0.1392, 0.0023, -0.0302], [0.1148, 0.0028, -0.0433], [0.1062, 0.0019, -0.0364], [0.1023, 0.002, -0.0268], [0.1468, 0.0012, 0.0758]]};ARCHER.fax={R:[0,0,1],L:[0,0,-1]};
PAWN.sole={"R": [[-0.2627, 0.0045, -0.1704], [-0.1772, 0.0173, -0.2202], [-0.1884, 0.0094, -0.2429], [-0.2322, 0.0037, -0.2483], [-0.2918, 0.0061, -0.2], [-0.2979, 0.0102, -0.1849], [-0.2971, 0.0102, -0.1801]], "L": [[0.2155, 0.0108, 0.1623], [0.2381, 0.0044, 0.1338], [0.2439, 0.003, 0.0928], [0.2195, 0.0013, 0.016], [0.1882, 0.0035, 0.0415], [0.177, 0.0046, 0.1036], [0.1836, 0.004, 0.1263]]};PAWN.soft=1;PAWN.kr=.30; // подошвы: только для ходьбы
QUEEN.sole={"R": [[-0.264, 0.0034, 0.0343], [-0.1876, 0.0014, -0.0171], [-0.1812, 0.0015, -0.0685], [-0.2587, 0.0013, -0.049], [-0.2788, 0.0026, 0.0094], [-0.2761, 0.0032, 0.0212]], "L": [[0.2622, 0.0025, 0.126], [0.29, 0.0025, 0.1006], [0.292, 0.0027, 0.087], [0.2801, 0.0031, 0.0272], [0.2037, 0.0189, 0.015], [0.2033, 0.0024, 0.0534], [0.2066, 0.0023, 0.0615]]};QUEEN.soft=1;QUEEN.kr=.2; // подошвы: только для ходьбы
ROOK.kr=.1;ARCHER.kr=.08;
