import * as THREE from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

// Metres, Y-up. Only envelope, quantity and tube diameter are dimensioned in the supplied sheet.
export const SPEC=Object.freeze({width:1.5,depth:.9,height:1.6,quantity:1,tubeDiameter:.025,baseTop:.52,plinth:.08,ridge:1.15,middleRidge:.90,pitch:20*Math.PI/180});
const WOOD_COLOR='#c7a47e';
function oakTexture(){
 const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#c9aa85';ctx.fillRect(0,0,1024,256);
 let seed=402;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let n=0;n<135;n++){const y=random()*256,drift=(random()-.5)*12;ctx.strokeStyle=`rgba(111,77,42,${.02+random()*.04})`;ctx.lineWidth=.35+random()*1.2;ctx.beginPath();ctx.moveTo(-10,y);ctx.bezierCurveTo(270,y+drift,700,y-drift,1034,y+drift*.5);ctx.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
export function createMaterials(){
 return {
  oak:new THREE.MeshStandardMaterial({map:oakTexture(),color:'#fff8ef',roughness:.57}),
  oakEdge:new THREE.MeshStandardMaterial({color:WOOD_COLOR,roughness:.6}),
  red:new THREE.MeshStandardMaterial({color:'#d96955',roughness:.42}),
  pink:new THREE.MeshStandardMaterial({color:'#eab2c7',roughness:.42}),
  yellow:new THREE.MeshStandardMaterial({color:'#f5dc8d',roughness:.43}),
  steel:new THREE.MeshPhysicalMaterial({color:'#e2e4e3',metalness:1,roughness:.15,envMapIntensity:1.1}),
  star:new THREE.MeshStandardMaterial({color:'#f3d77d',roughness:.4}),
  inside:new THREE.MeshStandardMaterial({color:'#bc9771',roughness:.7}),
 };
}
function label(mesh,name,parent){mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function block(parent,mat,name,w,h,d,x,y,z,r=.002){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/5,h/5,d/5)),mat);m.position.set(x,y,z);return label(m,name,parent)}
function cylinder(parent,mat,name,r,h,x,y,z){let m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24),mat);m.position.set(x,y,z);return label(m,name,parent)}
function handle(parent,mat,x,y,horizontal){
 const bar=cylinder(parent,mat,'wood_handle',.005,.072,x,y,.442);
 if(horizontal)bar.rotation.z=Math.PI/2;
 for(const v of [-.025,.025]){let m=cylinder(parent,mat,'handle_mount',.004,.019,x+(horizontal?v:0),y+(horizontal?0:v),.433);m.rotation.x=Math.PI/2}
}
function sidePanel(parent,mat,x,pitch=SPEC.pitch){
 const shape=new THREE.Shape();shape.moveTo(-.25,.52);shape.lineTo(.25,.52);shape.lineTo(.25,1.15-.25*Math.tan(pitch));shape.lineTo(0,1.15);shape.lineTo(-.25,1.15-.25*Math.tan(pitch));shape.closePath();
 const g=new THREE.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:false,curveSegments:1});g.computeVertexNormals();let m=new THREE.Mesh(g,mat);m.rotation.y=Math.PI/2;m.position.x=x;label(m,'continuous_side_cheek',parent);
}
function rail(parent,mat){
 const r=.045,x=.6875,top=1.5875,corner=top-r,k=.55228475;
 const curve=new THREE.CurvePath();const v=(x,y)=>new THREE.Vector3(x,y,0);
 curve.add(new THREE.LineCurve3(v(-x,1.15),v(-x,corner)));
 curve.add(new THREE.CubicBezierCurve3(v(-x,corner),v(-x,corner+k*r),v(-x+r-k*r,top),v(-x+r,top)));
 curve.add(new THREE.LineCurve3(v(-x+r,top),v(x-r,top)));
 curve.add(new THREE.CubicBezierCurve3(v(x-r,top),v(x-r+k*r,top),v(x,corner+k*r),v(x,corner)));
 curve.add(new THREE.LineCurve3(v(x,corner),v(x,1.15)));
 label(new THREE.Mesh(new THREE.TubeGeometry(curve,150,.0125,16,false),mat),'25mm_mirror_stainless_rounded_rail',parent);
 cylinder(parent,mat,'center_25mm_post',.0125,.4375,0,1.36875,0);
 for(const xx of [-x,0,x])cylinder(parent,mat,'post_foot',.021,.005,xx,1.1525,0);
}
function star(parent,mat,x){
 const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2===0?.0575:.026;const xx=Math.cos(a)*r,yy=Math.sin(a)*r;if(i===0)s.moveTo(xx,yy);else s.lineTo(xx,yy)}s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:1});let m=new THREE.Mesh(g,mat);m.position.set(x,1.405,-.006);label(m,'yellow_star',parent);
}
export function createCabinet(materials=createMaterials(), options={}){
 const pitch=options.pitch??SPEC.pitch;
 const g=new THREE.Group();g.name='Luzhen_1500x900x1600';g.userData.spec={...SPEC,pitch};const m=materials;
 block(g,m.oak,'recessed_plinth',1.424,.08,.824,0,.04,0,.003);
 block(g,m.inside,'bottom_panel',1.464,.018,.864,0,.089,0);
 block(g,m.oak,'cabinet_top',1.5,.018,.9,0,.511,0);
 for(const x of [-.741,.741])block(g,m.oak,'cabinet_side',.018,.422,.9,x,.3,0);
 block(g,m.inside,'storage_center_back',1.464,.404,.018,0,.3,0);
 for(const x of [-.3,.3])block(g,m.inside,'storage_divider',.018,.404,.864,x,.3,0);
 for(const side of [1,-1]){
  const f=new THREE.Group();f.name=side===1?'front_storage':'rear_storage';if(side===-1)f.rotation.y=Math.PI;g.add(f);
  block(f,m.oak,'bottom_face_rail',1.464,.025,.026,0,.0975,.436);
  block(f,m.oak,'top_face_rail',1.464,.02,.026,0,.501,.436);
  for(const x of [-.739,-.3,.3,.739])block(f,m.oak,'face_stile',.018,.393,.026,x,.3,.436);
  for(const x of [-.625,-.410])block(f,m.red,'red_pair_door',.209,.383,.018,x,.3,.42,.002);
  handle(f,m.oakEdge,-.541,.32,false);handle(f,m.oakEdge,-.494,.32,false);
  for(const y of [.203,.397]){block(f,m.pink,'pink_drawer',.577,.185,.018,0,y,.42,.002);handle(f,m.oakEdge,0,y+.018,true)}
  block(f,m.yellow,'yellow_door',.422,.383,.018,.520,.3,.42,.002);handle(f,m.oakEdge,.339,.32,false);
 }
 sidePanel(g,m.oak,-.75,pitch);sidePanel(g,m.oak,.732,pitch);
 block(g,m.oak,'central_shelf_back',1.464,.615,.015,0,.8275,0);
 const shelves=[];
 for(const side of [1,-1])for(const [name,height,projection] of [['upper',1.15,.35],['middle',.90,.40]]){
  const y=height-projection/2*Math.tan(pitch),z=side*projection/2;
  const shelf=block(g,m.oak,`${name}_sloped_shelf_${side}`,1.464,.015,projection/Math.cos(pitch),0,y,z);
  shelf.rotation.x=side*pitch;
  const outerY=height-projection*Math.tan(pitch);
  block(g,m.oak,`${name}_front_lip_${side}`,1.485,.032,.015,0,outerY+.017,side*(projection-.003),.0015);
  shelves.push({name,side,ridge:height,projection,outerHeight:outerY});
 }
 rail(g,m.steel);for(const x of [-.6875,.6875])star(g,m.star,x);
 g.userData.shelves=shelves;return g;
}
