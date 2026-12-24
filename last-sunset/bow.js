// Лук, тетива и стрелы слона. Всё строится кодом: плечи лука гнутся по натяжению, стрелы летят и остаются в цели.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const NS=30,NC=8,LEN=.345,V=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k in g.attributes)if(k!='position'&&k!='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const lin=h=>new T.Color(h).toArray();
// Система лука: +z вдоль плеч вверх, -y к цели, +y к стрелку
export class Bow{
  constructor(white){this.g=new T.Group();const C=this.C=white?{a:lin(0xd8c49a),b:lin(0xffffff),l:lin(0x8d6f4a)}:{a:lin(0x2b2220),b:lin(0xd9a24a),l:lin(0x4a3226)};
    this.mat=new T.MeshStandardMaterial({vertexColors:true,metalness:white?.25:.75,roughness:.36,envMapIntensity:1.3,side:T.DoubleSide});
    const lg=this.lg=new T.BufferGeometry(),n=2*NS*NC,x=[];lg.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));lg.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));const col=new Float32Array(n*3);
    for(let h=0;h<2;h++)for(let i=0;i<NS;i++)for(let k=0;k<NC;k++){const s=i/(NS-1),o=h*NS*NC,gold=s>.86||s<.16||(s>.5&&s<.535)||(k%4==0&&s<.86);col.set(gold?C.b:C.a,(o+i*NC+k)*3);if(i<NS-1){const q=(k+1)%NC;const A=o+i*NC+k,B=o+i*NC+q,C1=A+NC,D1=B+NC;h?x.push(A,C1,B,B,C1,D1):x.push(A,B,C1,B,D1,C1)}}
    lg.setAttribute('color',new T.BufferAttribute(col,3));lg.setIndex(x);const add=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=true;o.frustumCulled=false;this.g.add(o);return o};add(lg,this.mat);
    const G=[],cyl=(r,h,z,c,y=0)=>{const g=new T.CylinderGeometry(r,r,h,14);g.rotateX(Math.PI/2);g.translate(0,y,z);G.push(paint(g,c))};cyl(.0112,.072,0,C.l);for(let i=-3;i<=3;i++){const t=new T.TorusGeometry(.0112,.0011,6,16);t.translate(0,0,i*.0095);G.push(paint(t,C.l.map(v=>v*.6)))}for(const z of[-.038,.038])cyl(.0142,.006,z,C.b);
    // крылья у рукояти
    for(const s of[-1,1]){const p=new T.Shape();p.moveTo(0,0);p.quadraticCurveTo(-.03,.018,-.034,.055);p.quadraticCurveTo(-.017,.036,.004,.036);p.lineTo(0,0);const e=new T.ExtrudeGeometry(p,{depth:.004,bevelEnabled:true,bevelSize:.0012,bevelThickness:.0012,bevelSegments:1,curveSegments:8});e.translate(0,0,-.002);e.rotateZ(0);const m=new T.Matrix4().set(0,0,s*.8,0, .72,0,0,-.006, 0,s*.8,0,s*.036, 0,0,0,1);e.applyMatrix4(m);G.push(paint(e,C.b))}
    add(mergeGeometries(G),this.mat);
    const sg=new T.CylinderGeometry(.0013,.0013,1,6);sg.translate(0,.5,0);sg.rotateX(Math.PI/2);this.sm=new T.MeshStandardMaterial({color:0xf3e6cc,roughness:.6,emissive:0x40301c});this.st=[add(sg,this.sm),add(sg,this.sm)];this.shape(0)}
  curve(d){const P=[],D=[];let y=-.002,z=.03;const ds=LEN/(NS-1);for(let i=0;i<NS;i++){const s=i/(NS-1),a=.06+.62*Math.sin(Math.min(1,s/.72)*1.45)-1.55*Math.max(0,s-.70)/.30*1.05+d*(.18+.62*Math.pow(s,1.1));P.push([y,z]);D.push(a);y+=Math.sin(a)*ds;z+=Math.cos(a)*ds}return[P,D]}
  shape(d){const[P,D]=this.curve(d),p=this.lg.attributes.position,n=this.lg.attributes.normal;for(let h=0;h<2;h++){const f=h?-1:1;for(let i=0;i<NS;i++){const s=i/(NS-1),w=(.0118*(1-s)**.6+.0042)*(s>.9?1-(s-.9)*3:1),th=.0076*(1-.45*s)+(s>.86?.003*(1-(s-.86)/.14):0),c=Math.cos(D[i]),q=Math.sin(D[i]);for(let k=0;k<NC;k++){const a=k/NC*6.2832,u=Math.cos(a),v=Math.sin(a),j=(h*NS+i)*NC+k;p.setXYZ(j,u*w,P[i][0]+v*th*c,f*(P[i][1]-v*th*q));n.setXYZ(j,u*.6,v*c,-f*v*q)}}}p.needsUpdate=n.needsUpdate=true;this.tip=P[NS-3];this.d=d}
  rest(){return V(0,this.curve(0)[0][NS-3][0],0)}
  // nock: точка тетивы в системе лука
  step(nock,buzz=0){const r=this.r0??=this.rest();const q=nock||r.clone().add(V(0,buzz,0)),pull=cl((q.y-r.y)/.27,-.05,1.15);this.shape(pull);[1,-1].forEach((f,i)=>{const a=V(0,this.tip[0]+.004,f*this.tip[1]),m=this.st[i],e=q.clone().sub(a);m.position.copy(a);m.scale.set(1,1,e.length());m.quaternion.setFromUnitVectors(V(0,0,1),e.normalize())})}}
export const AL=.49; // длина стрелы, начало в пятке, остриё по +z
function arrowGeo(white){const G=[],a=white?lin(0xe6d6b4):lin(0x3a2a22),b=white?lin(0xffffff):lin(0xd9a24a),f=white?lin(0xcdb58a):lin(0x8f2f1c);let g=new T.CylinderGeometry(.0032,.0032,AL-.03,8);g.rotateX(Math.PI/2);g.translate(0,0,(AL-.03)/2);G.push(paint(g,a));
  g=new T.ConeGeometry(.0105,.042,4);g.rotateX(Math.PI/2);g.scale(1,.42,1);g.translate(0,0,AL-.018);G.push(paint(g,b));g=new T.CylinderGeometry(.0046,.0046,.012,8);g.rotateX(Math.PI/2);g.translate(0,0,AL-.042);G.push(paint(g,b));
  for(let i=0;i<3;i++){const s=new T.Shape();s.moveTo(.012,.003);s.lineTo(.004,.0165);s.lineTo(.040,.0150);s.lineTo(.066,.003);const e=new T.ShapeGeometry(s);e.applyMatrix4(new T.Matrix4().set(0,0,1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1));e.rotateZ(i*2.094+.5);G.push(paint(e,f))}return mergeGeometries(G)}
export class Arrows{
  constructor(sc,white,col){const N=this.N=52,g=arrowGeo(white);this.m=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.45,side:T.DoubleSide,envMapIntensity:1.2}),N);this.e=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0x000000,emissive:new T.Color(...col),emissiveIntensity:1.15,side:T.DoubleSide}),N);
    const h=new T.CylinderGeometry(.011,.002,AL*1.02,8,1,true);h.rotateX(Math.PI/2);h.translate(0,0,AL/2);this.h=new T.InstancedMesh(h,new T.MeshBasicMaterial({color:new T.Color(...col),transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),N);
    for(const o of[this.m,this.e,this.h]){o.frustumCulled=false;o.castShadow=o==this.m;sc.add(o)}this.Z=new T.Matrix4().makeScale(0,0,0);this.clear()}
  clear(){for(let i=0;i<this.N;i++)for(const o of[this.m,this.e,this.h])o.setMatrixAt(i,this.Z);this.up()}
  up(){for(const o of[this.m,this.e,this.h])o.instanceMatrix.needsUpdate=true}
  set(i,M,glow){this.m.setMatrixAt(i,M&&!glow?M:this.Z);this.e.setMatrixAt(i,M&&glow?M:this.Z);this.h.setMatrixAt(i,M&&glow?M:this.Z)}
  vis(v){for(const o of[this.m,this.e,this.h])o.visible=v}}
