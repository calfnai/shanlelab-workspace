import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
// Dimensions in mm, customer on +Z. Shared centreline and width for each tray and print.
const A5=148, paperH=210, baseY=800, stepY=1020, crown=1250;
const id=x=>document.getElementById(x),host=id('scene'),scene=new T.Scene();
const camera=new T.OrthographicCamera(-1,1,1,-1,100,11000);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.setClearColor('#f3efec');host.appendChild(renderer.domElement);
const ctl=new OrbitControls(camera,renderer.domElement);
ctl.maxPolarAngle=Math.PI*.5;ctl.minZoom=.48;ctl.maxZoom=9;
const paint=()=>renderer.render(scene,camera);ctl.addEventListener('change',paint);
const key=new T.DirectionalLight(0xfffcf6,1.75);
key.position.set(-1200,3250,2000);key.target.position.set(0,730,0);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-1200,right:1200,top:1150,bottom:-1150,near:120,far:6000});
key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00008;key.shadow.normalBias=.52;key.shadow.radius=3;
const fill=new T.DirectionalLight(0xfff6f8,.69);fill.position.set(1100,850,1200);
scene.add(key,key.target,fill,new T.HemisphereLight(0xffffff,0xffe6ee,1.86));
const mat=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.64,...options});
const paper=mat('#fffdf7'),pink=mat('#eba3be'),lip=mat('#efabc4'),gold=mat('#d5a970',{metalness:.34}),steel=mat('#dfdce2',{metalness:.38});
const flat=(color,opt={})=>new T.MeshBasicMaterial({color,...opt});
const group=(p,name,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);g.name=name;return g};
function mesh(p,geo,m,x,y,z,shade=true){
 const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=shade;a.receiveShadow=shade;p.add(a);return a;
}
function block(p,m,w,h,d,x,y,z,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function face(p,m,w,h,x,y,z){return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z,false)}
const loader=new T.TextureLoader(),tex={};
const codes=['009','050','019','018','066','068'],pos=[-655,-495,-335,335,495,655],names=['purple','denim','retro','yellow'];
const paths=['brand-intro.png','SHANLE-LAB-white.png','POP-STICKER-white.png','purple.jpg','yellow.jpg',...names.map(s=>'life-'+s+'.jpg'),...codes.flatMap(k=>['SLL-POP-'+k+'.jpg','use-'+k+'.webp'])];
function good(t){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t}
const art=map=>flat('#fff',{map});
const graphic=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return good(new T.CanvasTexture(c))};
const shade=graphic(256,256,c=>{const g=c.createRadialGradient(128,128,3,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.53,'#ffffff9a');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,256)});
function shadow(p,w,d,x,y,z,alpha=.22){const a=face(p,flat('#612039',{map:shade,transparent:true,opacity:alpha,depthWrite:false}),w,d,x,y+.15,z);a.rotation.x=-Math.PI/2;return a}
function uv(t,u0,v0,u1,v1){const map=t.clone();map.repeat.set(u1-u0,v1-v0);map.offset.set(u0,1-v1);return good(map)}
function surround(p,w,h,r,d,m,x,y,z){
 const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.absarc(w/2-r,-h/2+r,r,-Math.PI/2,0);s.lineTo(w/2,h/2-r);s.absarc(w/2-r,h/2-r,r,0,Math.PI/2);s.lineTo(-w/2+r,h/2);s.absarc(-w/2+r,h/2-r,r,Math.PI/2,Math.PI);s.lineTo(-w/2,-h/2+r);s.absarc(-w/2+r,-h/2+r,r,Math.PI,Math.PI*1.5);s.closePath();
 const g=d?new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:16}):new T.ShapeGeometry(s,24);
 if(!d){const v=g.attributes.position;for(let i=0;i<v.count;i++)g.attributes.uv.setXY(i,v.getX(i)/w+.5,v.getY(i)/h+.5)}
 return mesh(p,g,m,x,y,z,!!d);
}
function rope(p,points,r,m){
 const curve=new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt)));return mesh(p,new T.TubeGeometry(curve,60,r,10,false),m,0,0,0);
}
const body=group(scene,'粉色阶梯柜'),upper=group(scene,'样包'),upperArt=group(scene,'上层海报'),lower=group(scene,'下层素包'),trays=group(scene,'六套独立陈列');
function cabinet(){
 block(body,pink,1500,799,900,0,399.5,0,3);
 block(body,lip,1500,5,900,0,797.5,0,2);
 block(body,pink,1500,220,300,0,910,0,2);
 block(body,pink,1500,230,100,0,1135,0,2);
 block(body,mat('#71cce3'),1500,5,100,0,crown+2.5,0,1);
 block(body,mat('#f28431'),1500,141,9,0,1325.5,0,2);
 const map=graphic(3000,282,(c,w,h)=>{
   c.fillStyle='#ff8836';c.fillRect(0,0,w,h);c.fillStyle='#70cce8';
   for(const x of [230,741,1252,1763,2274,2785]){c.beginPath();c.ellipse(x,h/2,194,98,0,0,2*Math.PI);c.fill()}
   const logo=tex['SHANLE-LAB-white.png'].image, lw=1650,lh=lw*logo.height/logo.width;c.drawImage(logo,(w-lw)/2,(h-lh)/2,lw,lh);
 });
 face(body,art(map),1499,140,0,1325.5,4.65);
 const floor=face(scene,new T.ShadowMaterial({opacity:.115}),10000,10000,0,-1,0);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
 shadow(scene,2200,1450,30,0,0,.26);
}
const price=graphic(480,222,(c,w,h)=>{
 c.fillStyle='#fffefb';c.fillRect(0,0,w,h);
 c.strokeStyle='#ef503a';c.lineWidth=9;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#df3926';c.font='bold 157px Arial';c.fillText('¥',45,166);c.fillStyle='#4e4645';c.fillRect(166,158,264,7);
});
function ticket(p,x,y,z){return surround(p,42,19.4,2,0,art(price),x,y,z)}
const bagColor={purple:'#b49bd5',white:'#efece6',yellow:'#ffce21'};
// UV cut-lines follow the decal outlines on the original SKU cards.
function decal(p,code,pts,width,x,y,z,rot){
 const t=tex['SLL-POP-'+code+'.jpg'],a=pts.map(q=>q[0]),b=pts.map(q=>q[1]),dx=(Math.max(...a)+Math.min(...a))/2,dy=(Math.max(...b)+Math.min(...b))/2,sc=width/(Math.max(...a)-Math.min(...a));
 const shape=new T.Shape(pts.map(([u,v])=>new T.Vector2((u-dx)*sc,(dy-v)*sc)));
 const g=new T.ShapeGeometry(shape),v=g.attributes.position;
 for(let i=0;i<v.count;i++)g.attributes.uv.setXY(i,(v.getX(i)/sc+dx)/t.image.width,1-(dy-v.getY(i)/sc)/t.image.height);
 const edge=mesh(p,g,flat('#b7a79b'),x+.75,y-1.3,z-.18,false);edge.rotation.z=rot;
 const cut=mesh(p,g,art(t),x,y,z,false);cut.rotation.z=rot;
}
function oval(p){
 const leather=mat(bagColor.white),trim=mat('#c6bfb8');
 surround(p,186,128,62,51,leather,0,64,-25.5);
 surround(p,183,125,61,3,trim,0,64,25);
 surround(p,180,122,60,3,leather,0,64,27);
 surround(p,184,126,61,4,steel,0,65,-4);
 for(const s of [-1,1]){block(p,leather,12,27,16,83*s,88,0,3);mesh(p,new T.TorusGeometry(7,1.9,8,24),steel,s*82,104,1)}
 rope(p,[[-82,104,1],[-68,145,-4],[-40,198,-6],[0,213,-6],[40,198,-6],[68,145,-4],[82,104,1]],3.6,trim);
 rope(p,[[-82,104,3],[-68,145,-2],[-40,198,-4],[0,213,-4],[40,198,-4],[68,145,-2],[82,104,3]],2.8,leather);

 decal(p,'068',[[543,228],[565,217],[583,237],[600,222],[594,180],[612,165],[636,169],[652,192],[694,193],[721,188],[740,210],[740,239],[751,243],[739,261],[727,272],[738,323],[727,339],[725,356],[756,388],[752,410],[730,420],[708,445],[682,440],[669,423],[616,414],[589,412],[566,383],[546,374],[552,334],[578,331],[562,300],[575,272],[547,262]],31,-34,88,30.5,.16);
 decal(p,'066',[[130,350],[145,310],[172,289],[196,290],[218,302],[236,270],[204,236],[172,211],[176,182],[210,175],[236,204],[251,192],[262,161],[279,156],[293,177],[318,180],[343,163],[360,182],[363,205],[380,215],[408,193],[427,211],[417,239],[356,287],[348,325],[366,341],[355,370],[310,365],[251,370],[210,395],[179,385],[204,333],[171,322],[149,359]],44,30,87,30.5,-.22);
 decal(p,'068',[[139,343],[158,330],[186,335],[187,301],[203,282],[188,265],[191,226],[213,199],[240,220],[263,166],[285,158],[309,181],[321,212],[344,207],[358,228],[414,191],[452,190],[481,235],[478,287],[454,317],[374,309],[348,368],[318,400],[283,396],[223,389],[184,399],[149,375]],43,26,39,30.5,-.1);
 decal(p,'009',[[70,187],[73,170],[95,164],[105,144],[109,134],[125,129],[137,140],[145,154],[140,174],[123,178],[106,176],[91,191],[78,189]],41,-35,40,30.5,-.25);
}
function phone(p,col,demo){
 const m=mat(bagColor[col]),band=mat(col==='purple'?'#9374b8':'#dea512'),w=116,h=176;
 block(p,m,w,h,46,0,h/2,0,12);
 block(p,band,w-1,69,8,0,140,22,4);block(p,m,w,68,9,0,142,24,4);
 for(const s of [-1,1])mesh(p,new T.TorusGeometry(6,1.7,8,24),gold,56*s,158,-6);
 rope(p,[[-56,158,-6],[-57,186,-9],[-33,208,-11],[0,214,-12],[33,208,-11],[57,186,-9],[56,158,-6]],3.25,band);
 if(demo){
  const t=tex[col+'.jpg'],v=col==='purple'?.408:.44;
  surround(p,114,68,6,0,art(uv(t,.02,.012,.98,v)),0,142,28.7);
  surround(p,112,108,10,0,art(uv(t,.026,v,.97,.984)),0,54,23.25);
 }else ticket(p,24,142,29);
}
function bag(col,x,demo){
 const p=group(demo?upper:lower,(demo?'贴饰 ':'价签 ')+col,x,demo?stepY:baseY,demo?101:326);
 shadow(p,col==='white'?245:169,87,0,0,1,.37);
 if(col==='white')oval(p);else phone(p,col,demo);
}
const frosted=mat('#fefcfe',{transparent:true,opacity:.53,depthWrite:false,roughness:.24}),rim=mat('#fffefe',{transparent:true,opacity:.82}),clear=mat('#fafcfe',{transparent:true,opacity:.24,depthWrite:false,roughness:.14});
const goods=[],pairs=[];
const intro=group(scene,'品牌介绍',0,baseY,338);
function brandCard(){
 const h=paperH,w=A5;
 shadow(intro,224,98,0,0,0,.23);
 block(intro,clear,w,4,63,0,2,0,1.2);
 block(intro,rim,w,1,60,0,.5,0,.4);
 block(intro,clear,w+2,h+2,5,0,h/2+4,0,1);
 block(intro,paper,w,h,1,0,h/2+4,2,.3);
 face(intro,art(tex['brand-intro.png']),w,h,0,h/2+4,2.6);
 block(intro,clear,w,6,4,0,6,4.8,1).castShadow=false;
}
function tray(code,x){
 const bay=group(trays,'SLL-POP-'+code,x,baseY,166),box=group(bay,'盒'),print=group(bay,'海报');
 const photo=tex['use-'+code+'.webp'],pack=tex['SLL-POP-'+code+'.jpg'],w=A5,d=225;
 const sheet=block(print,paper,w,paperH,2,0,paperH/2,0,.6);
 const image=photo.image,h=Math.min(paperH-11,w*image.height/image.width);
 const tone=['#8a6ab6','#cb5c79','#175645','#2471b0','#925336','#74619b'][codes.indexOf(code)];
 face(print,art(photo),w,h,0,paperH-h*.5,1.15);
 face(print,flat(tone),w,paperH-h+.03,0,(paperH-h)/2,1.16);
 face(print,flat('#ffffff',{transparent:true,map:tex['POP-STICKER-white.png']}),103,9.25,0,(paperH-h)/2,1.25);
 block(print,clear,w,paperH,1.5,0,paperH/2,-1.8,.5);
 const plate=block(box,paper,w,4,d,0,2,d/2+2,1.3);
 for(const s of [-1,1]){
   block(box,frosted,.42,42,d,s*(w/2-.21),24,d/2+2).castShadow=false;
   block(box,rim,.42,2,d,s*(w/2-.21),45,d/2+2);
 }
 block(box,rim,w,45,3,0,23,4);
 block(box,frosted,w,34,3,0,21,d+.5,1).castShadow=false;
 block(box,rim,w,2.6,3.3,0,38,d+.5,.75);
 shadow(bay,219,332,0,0,d*.55,.2);
 const units=group(box,'备货'),ink=mat(tone),label=art(pack),edge=mat('#eee8df');edge.color.lerp(ink.color,.40);goods.push(units);
 // Rounded package fronts use the original brand cards. Pack and wall depths are indicative.
 for(let k=0;k<20;k++){
   let z=32+k*9;
   surround(units,147,100,49.9,5.9,k===19?ink:edge,0,54,z);
   if(k===19)surround(units,147,100,49.9,0,label,0,54,z+6.1);
 }
 pairs.push({code,sheet,plate});
}
function upperPosters(){
 // Sample the original portrait prints inside each store photo. Corners in the reference display order TL, TR, BL, BR.
 const corners=[
   [[305,153],[407,153],[305,302],[408,302]],
   [[442,136],[595,138],[436,354],[589,358]],
   [[532,185],[660,185],[531,363],[658,363]],
   [[476,170],[635,170],[472,385],[630,385]]
 ];
 for(let i=0;i<4;i++){
   const im=tex['life-'+names[i]+'.jpg'];
   const g=group(upperArt,names[i],[-443,-218,218,443][i],stepY+114,56);
   const width=148,height=210;
   block(g,paper,width,height,3,0,0,0,1.3);
   const panel=face(g,art(im),width-3,height-3,0,0,1.6);
   corners[i].forEach(([x,y],j)=>panel.geometry.attributes.uv.setXY(j,x/700,1-y/466));
 }
}
let count=2,view='display';
function countChange(n){
 count=n;
 upperArt.children.forEach((p,i)=>{p.visible=n===2||i===0||i===3;p.position.x=(n===2?[-443,-218,218,443]:[-340,-218,218,340])[i]});
 document.querySelectorAll('[data-count]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.count)===count));paint()
}
const views={
 display:[7,11,1067,176,1700,915],iso:[-26,19,631,0,1980,1790],front:[0,0,1074,0,1650,780],
 stock:[0,15,903,290,1570,405],cards:[0,0,907,188,1560,345],
 thumb:[-15,12,1030,140,1840,1140],top:[0,58,879,145,1640,1030]
};
function fit(next=view){
 view=next;host.parentElement.dataset.mode=view;
 const w=host.clientWidth,h=host.clientHeight,ratio=w/h;
 const [az,el,focus,cz,sx,sy]=views[view],cy=focus-(['front','display'].includes(view)?Math.max(0,Math.min(347,(sx/ratio-970)*.32)):0),rad=Math.PI/180,u=az*rad,v=el*rad,hh=Math.max(sx/ratio,sy)*.5;
 renderer.setSize(w,h);Object.assign(camera,{left:-hh*ratio,right:hh*ratio,bottom:-hh,top:hh,zoom:1});
 camera.updateProjectionMatrix();
 ctl.target.set(0,cy,cz);camera.position.set(4500*Math.sin(u)*Math.cos(v),cy+4500*Math.sin(v),cz+4500*Math.cos(u)*Math.cos(v));ctl.update();
 lower.visible=view!=='cards';goods.forEach(o=>o.visible=lower.visible);
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));paint();
}
function audit(){
 scene.updateMatrixWorld();
 const line=[...trays.children,...lower.children,intro].sort((a,b)=>a.position.x-b.position.x).map(p=>[p.name,p.position.x]);
 return {line,topBags:upper.children.length,lowerBags:lower.children.length,upperPrints:upperArt.children.filter(g=>g.visible).length,
 pairs:pairs.map(p=>{const b=new T.Box3().setFromObject(p.plate),s=new T.Box3().setFromObject(p.sheet);return [p.code,s.max.x-s.min.x,b.max.x-b.min.x,s.min.x-b.min.x,s.max.z<b.min.z]})}
}
async function main(){
 await Promise.all(paths.map(async s=>tex[s]=good(await loader.loadAsync('./assets/'+s))));
 cabinet();upperPosters();
 ['purple','white','yellow'].forEach((col,i)=>bag(col,[-644,0,644][i],true));
 bag('purple',-168,false);brandCard();bag('yellow',168,false);
 codes.forEach((s,i)=>tray(s,pos[i]));
 const q=new URLSearchParams(location.search);
 countChange(q.get('posters')==='1'?1:2);fit(Object.hasOwn(views,q.get('view'))?q.get('view'):'display');
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>fit(b.dataset.view));
 document.querySelectorAll('[data-count]').forEach(b=>b.onclick=()=>{countChange(+b.dataset.count);if(['stock','cards'].includes(view))fit('display')});
 id('reset').onclick=()=>fit();new ResizeObserver(()=>fit()).observe(host);
 window.review={fit,paint,renderer,countChange,audit};window.modelReady=true;id('loading').hidden=true;id('cover').hidden=true;
}
main().catch(err=>{window.staticDisplay();console.error(err)});
