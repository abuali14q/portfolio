/* نماذج المشاريع ثلاثية الأبعاد — كل مشروع له دالة باسم id داخل builders() */
const G=window.THREE;
const RMAT={white:'#f3f1ec',red:'#b8473a',flag:'#1e7a3c',grass:'#8fb36a',concrete:'#e9e4da',glass:'#8fb9cf',water:'#3f95c2',mud:'#c69c71',wood:'#7d4f2c',bronze:'#b3783a',block:'#f4f4f2',tree:'#6b9a58',base:'#d9c7a5',road:'#3b4252',gold:'#c9a24a'};
function builders(){
 const ring=(r1,r2,a0,a1,h,y=0)=>{const s=new G.Shape(),full=a1-a0>=Math.PI*2-1e-3;
  if(full){s.absarc(0,0,r2,0,Math.PI*2,false);const hp=new G.Path();hp.absarc(0,0,r1,0,Math.PI*2,true);s.holes.push(hp)}
  else{s.absarc(0,0,r2,a0,a1,false);s.absarc(0,0,r1,a1,a0,true)}
  const g=new G.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:64});g.rotateX(-Math.PI/2);g.translate(0,y,0);return g};
 const box=(w,h,d,x=0,y=0,z=0)=>new G.BoxGeometry(w,h,d).translate(x,y+h/2,z);
 const cyl=(rt,rb,h,x=0,y=0,z=0,s=32)=>new G.CylinderGeometry(rt,rb,h,s).translate(x,y+h/2,z);
 const tri=(w,h,t,x,y,z)=>{const s=new G.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();return new G.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}).translate(x,y,z-t/2)};
 const beam=(r,len,ax,x,y,z)=>{const g=new G.CylinderGeometry(r,r,len,12);ax==='x'?g.rotateZ(Math.PI/2):g.rotateX(Math.PI/2);return g.translate(x,y,z)};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 return{
 d9(a){a(ring(6,13.5,0,Math.PI,1.8),'concrete');
  for(let f=0;f<14;f++){const y=1.8+f,a0=.25+f*.04,a1=Math.PI-.25-f*.04,w=Math.sin(f*.9)*.4;a(ring(8.3,11.2+w,a0,a1,.75,y),'glass');a(ring(8.1,11.9+w,a0-.02,a1+.02,.2,y+.75),'white')}
  a(ring(11.9,12.9,1.3,1.85,.14,1.8),'water');const cy=new G.CylinderGeometry(1,1,.08,48);cy.scale(3,1,1.3);cy.translate(0,.04,-2.8);a(cy,'water');a(ring(14,14.3,0,Math.PI,.4),'concrete')},
 rail(a){a(box(32,.2,16,0,0,0),'concrete');a(box(28,.6,1.8,0,.2,0),'concrete');a(box(28,.6,1.4,0,.2,-3.8),'concrete');a(box(28,.6,1.4,0,.2,3.8),'concrete');
  for(const z of[-2,2])for(const d of[-.4,.4])a(box(30,.1,.1,0,.2,z+d),'wood');a(box(13,1.5,1.2,3,.4,2),'white');a(box(9,1.5,1.2,-6,.4,-2),'white');
  const v=new G.CylinderGeometry(5.6,5.6,26,48,1,true,0,Math.PI);v.rotateZ(Math.PI/2);v.scale(1,.6,1);v.translate(0,.8,0);const vi=new G.CylinderGeometry(5.6,5.6,26,12,6,true,0,Math.PI);vi.rotateZ(Math.PI/2);vi.scale(1,.6,1);vi.translate(0,.8,0);a(v,'white',vi);
  a(box(11,5,6,-5,.2,-11),'glass');a(box(12,.4,7,-5,5.2,-11),'white');a(box(2.4,.5,3.6,-5,4.4,-6.6),'white')},
 midan(a){a(cyl(9,9,.3,0,0,0,96),'concrete');
  for(let i=0;i<3;i++)a(ring(6+i*.95,6.28+i*.95,0,Math.PI*2,.6+i*.35,.3),'bronze');
  for(let i=0;i<3;i++){const g=new G.TorusGeometry(3.3,.34,20,120);g.rotateX(Math.PI/2-.62);g.rotateY(i*Math.PI*2/3);g.translate(0,4.3,0);
   const w=new G.TorusGeometry(3.3,.34,6,28);w.rotateX(Math.PI/2-.62);w.rotateY(i*Math.PI*2/3);w.translate(0,4.3,0);a(g,'bronze',w)}
  a(cyl(.35,.5,1.2,0,.3,0),'concrete')},
 jish(a){seed=5;
  a(ring(3.2,3.7,.5,Math.PI*2-.5,.3),'red');a(cyl(.07,.07,7.5),'concrete');a(box(1.7,1,.04,.85,6.3,0),'flag');a(cyl(1.3,1.3,.25,0,0,0,48),'concrete');
  [[9,-7,-5,.45],[8,6.5,-7,-.3],[7,8.5,4,.25],[6,-8,5,-.4],[5,0,-10.5,0],[6,-2,9.5,.1]].forEach(([w,x,z,r])=>{const g=new G.BoxGeometry(w,1.5,2.6);g.translate(0,.75,0);g.rotateY(r);g.translate(x,0,z);a(g,'white');const rf=new G.BoxGeometry(w+.4,.15,3);rf.translate(0,1.58,0);rf.rotateY(r);rf.translate(x,0,z);a(rf,'white')});
  for(const[x,z]of[[-3.5,-3],[3.5,-3.5],[4,3],[-4,3.2]]){a(box(2.6,.1,2.6,x,1.7,z),'wood');for(const[dx,dz]of[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])a(cyl(.06,.06,1.7,x+dx,0,z+dz,8),'wood')}
  const cv=new G.CatmullRomCurve3([new G.Vector3(-15,2.4,10),new G.Vector3(-8,2.6,6),new G.Vector3(-3,2.6,4.6),new G.Vector3(3,2.6,4.6),new G.Vector3(9,2.5,8),new G.Vector3(15,2.4,12)]);
  a(new G.TubeGeometry(cv,120,.35,10),'red',new G.TubeGeometry(cv,24,.35,4));for(const t of[.12,.3,.5,.7,.88]){const p=cv.getPoint(t);a(cyl(.1,.1,p.y-.3,p.x,0,p.z,8),'concrete')}
  for(let k=0;k<14;k++){const x=(rnd()-.5)*26,z=(rnd()-.5)*22;if(Math.hypot(x,z)<5)continue;a(new G.SphereGeometry(.6,12,8).translate(x,1.1,z),'tree');a(cyl(.08,.08,.7,x,0,z,6),'wood')}},
 madar(a){seed=3;[[-7,-3,3.2],[1.5,2.5,2.8],[9,-2,3]].forEach(([cx,cz,r],i)=>{a(cyl(r,r,.12,cx,0,cz,64),'grass');a(cyl(r*.35,r*.35,.16,cx,0,cz,48),'water');
   const n=7;for(let k=0;k<n;k++){const an=k/n*Math.PI*2+i*.4;if(k===2&&i<2)continue;const h=2+Math.floor(rnd()*4)*.9,g=new G.BoxGeometry(1.8,h,2.6);g.translate(0,h/2,0);g.rotateY(-an);g.translate(cx+Math.cos(an)*(r+2),0,cz+Math.sin(an)*(r+2));a(g,'white')}});
  a(box(9,.06,1.2,-2.8,0,-.2),'concrete');a(box(8,.06,1.2,5.2,0,.2),'concrete')},
 theater(a){a(cyl(13,13,.08,0,0,0,96),'water');a(ring(8.6,9.6,0,Math.PI*2,.5),'concrete');
  const sh=new G.SphereGeometry(1,64,24,0,Math.PI*2,0,Math.PI/2);sh.scale(8,2.8,5.4);sh.translate(0,.5,0);const iso=new G.SphereGeometry(1,16,5,0,Math.PI*2,0,Math.PI/2);iso.scale(8,2.8,5.4);iso.translate(0,.5,0);a(sh,'white',iso);
  const t=new G.CatmullRomCurve3([new G.Vector3(7.6,.8,0),new G.Vector3(10.5,1,1.2),new G.Vector3(13,1.6,.4),new G.Vector3(15,2.4,-1)]);a(new G.TubeGeometry(t,60,.14,8),'white',new G.TubeGeometry(t,12,.14,4));
  a(box(4,.3,2.4,-9.6,0,4),'concrete')},
 mosque(a){a(box(15,.1,11),'concrete');a(box(8,3.4,7,1,0,-.5),'white');
  const d=new G.SphereGeometry(1,48,16,0,Math.PI*2,0,Math.PI/2);d.scale(3.2,1.1,2.8);d.translate(1,3.4,-.5);const di=new G.SphereGeometry(1,12,4,0,Math.PI*2,0,Math.PI/2);di.scale(3.2,1.1,2.8);di.translate(1,3.4,-.5);a(d,'white',di);
  a(box(.6,11.5,1.5,-5.6,0,-2.6),'white');a(box(.6,10,1.5,-4.8,0,-2.6),'white');
  a(box(15,1.6,.4,0,0,5.3),'white');a(box(2.6,3.6,1.8,5,0,4.6),'white');for(const x of[-2,0,2])a(new G.SphereGeometry(.7,12,8).translate(x,1.2,2.6),'tree')},
 community(a){seed=9;a(box(18,.1,13),'concrete');a(box(9,2.6,5,0,.1,-1),'glass');a(box(10,.25,6.4,0,2.7,-1),'white');
  for(let i=0;i<5;i++)a(tri(2,1.1,6.4,-4+i*2,2.95,-1),'white');a(box(7,.14,3.2,0,.1,4.2),'water');
  for(let k=0;k<10;k++){const x=(rnd()-.5)*16,z=(rnd()-.5)*11;if(Math.abs(x)<5.6&&z<2.4&&z>-4.4)continue;if(Math.abs(x)<4&&z>2)continue;a(new G.SphereGeometry(.65,12,8).translate(x,1.1,z),'tree')}},
 door(a){const ox=-5.5;
  a(box(3.2,6,1,ox-3.4),'mud');a(box(3.2,6,1,ox+3.4),'mud');a(box(3.6,1.6,1,ox,4.4),'mud');a(box(10,.6,1.1,ox,6),'mud');
  for(let i=-4;i<=4;i++)a(tri(.9,1.1,1,ox+i*1.1,6.6,0),'mud');
  for(const s of[-1,1]){a(box(1.75,4.35,.2,ox+s*.9,0,.1),'wood');for(const y of[.8,2.2,3.6])a(box(1.75,.14,.08,ox+s*.9,y,.24),'wood');a(tri(.6,.6,.06,ox+s*.9,3.75,.26),'bronze')}
  const qx=6;a(box(.45,6.4,1.2,qx-2),'concrete');a(box(.45,6.4,1.2,qx+2),'concrete');a(box(4.45,.45,1.2,qx,6.4),'concrete');
  a(box(3.55,6.3,.12,qx,.05,0),'glass');for(let k=0;k<5;k++)a(tri(1.4,1,.3,qx,.5+k*1.15,.25),'bronze');
  for(let i=-1;i<=1;i++)a(tri(1.2,1.5,1.2,qx+i*1.45,6.85,0),'concrete')},
 struct(a){a(box(10,4.5,.8,0,0,-3.6),'mud');a(box(10,4.5,.8,0,0,3.6),'mud');a(box(.8,4.5,6.4,-4.6),'mud');a(box(.8,4.5,6.4,4.6),'mud');
  for(const x of[-2,2]){a(cyl(.32,.42,3.8,x),'mud');a(box(1.1,.4,1.1,x,3.8),'wood')}
  a(beam(.17,9.2,'x',0,4.35,0),'wood');for(let i=-5;i<=5;i++)a(beam(.1,7.2,'z',i*.8,4.62,0),'wood');
  a(box(10,.3,2.6,0,4.75,-2.4),'mud');for(let i=-4;i<=4;i++)a(tri(.8,.9,.8,i*1.1,4.5,3.6),'mud')},
 }}
function buildModel(id,lineMat,shMat){const g=new G.Group(),meshes=[],lines=[],real=window.real&&window.real.ready(id);
 const add=(geo,key,iso,ln)=>{const m=new G.Mesh(geo,shMat);m.userData.key=key;m.castShadow=m.receiveShadow=true;g.add(m);meshes.push(m);
  const l=new G.LineSegments(ln||(iso?new G.WireframeGeometry(iso):new G.EdgesGeometry(geo,28)),lineMat);g.add(l);lines.push(l)};
 if(real)window.real.build(id,add);else builders()[id](add);
 return{g,meshes,lines}}
