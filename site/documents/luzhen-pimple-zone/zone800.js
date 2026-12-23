import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
const el=id=>document.getElementById(id), host=el('scene');
const params=new URLSearchParams(location.search);
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,2050,6100);
scene.background=new T.Color(0xf4efeb);
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
render.setPixelRatio(Math.min(devicePixelRatio,2)); render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
host.appendChild(render.domElement);
const controls=new OrbitControls(camera,render.domElement);
controls.enableDamping=false;controls.minZoom=.5;controls.maxZoom=8;controls.maxPolarAngle=Math.PI*.5;controls.screenSpacePanning=true;
const paint=()=>render.render(scene,camera);
controls.addEventListener('change',paint);
const light=new T.DirectionalLight(0xfff5eb,1.75);light.position.set(-1700,3800,2400);light.castShadow=true;
Object.assign(light.shadow.camera,{left:-1800,right:1800,top:1900,bottom:-1000,near:100,far:7600});
light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=1;light.shadow.bias=-.00012;light.shadow.radius=3;
const fill=new T.DirectionalLight(0xffe9ef,.66);fill.position.set(900,1200,700);
if(!light.parent)scene.add(light,fill,new T.HemisphereLight(0xfffaf9,0xdac1ca,1.95));
const group=(name,parent=scene)=>{const g=new T.Group();g.name=name;parent.add(g);return g};
const artwork=group('artwork 800'),section=group('display section'),full=group('original cabinet');
const material=color=>new T.MeshStandardMaterial({color,roughness:.76});
const pink=material(0xed97b3),edge=material(0xffb6ca),back=material(0xffccdc),pale=material(0xfda4be);
function slab(parent,name,d,pos,mat,r=0){
 const m=new T.Mesh(r?new RoundedBoxGeometry(...d,2,r):new T.BoxGeometry(...d),mat);
 m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
// Origin at centre of 800 mm section, on the rear edge of its horizontal counter.
function stepped(g,w,x){
 slab(g,'upper step',[w,200,100],[x,300,-150],pink,1);
 slab(g,'lower step',[w,200,300],[x,100,-150],pink,1);
 slab(g,'desktop',[w,18,900],[x,-9,-150],pale,1.6);
}
stepped(section,800,0);stepped(full,1500,-350);
slab(full,'apron',[1500,164,840],[-350,-100,-150],pink,2);
slab(full,'edge',[1500,18,900],[-350,-191,-150],edge,2);
for(const x of [-950,250])slab(full,'support',[300,600,840],[x,-500,-150],pink,3);
const floor=new T.Mesh(new T.PlaneGeometry(24000,24000),new T.ShadowMaterial({opacity:.09}));floor.rotation.x=-Math.PI/2;floor.position.y=-800.2;floor.receiveShadow=true;full.add(floor);
// UVs sample the client-supplied JPG, preserving the original artwork without re-typesetting.
const img=await new T.TextureLoader().loadAsync('assets/layout-800.jpg');
img.colorSpace=T.SRGBColorSpace;img.anisotropy=render.capabilities.getMaxAnisotropy();
const {width:W,height:H}=img.image;
// The flat reference occludes the underside of the banner. Only the tonal triangle underlays behind the cards are continued using the original colours.
const records=[];
function face(name,w,h,x,y,z,rect,kind='paper',flat=false){
 const [x0,y0,x1,y1]=rect,geo=new T.PlaneGeometry(w,h),uv=geo.getAttribute('uv');
 for(let i=0;i<uv.count;i++)uv.setXY(i,(x0+(x1-x0)*uv.getX(i))/W,1-(y1-(y1-y0)*uv.getY(i))/H);
 const m=new T.MeshBasicMaterial({map:img,side:T.FrontSide,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:(name==="mat artwork"||name==="rednote")?-.65:-.02});
 const shaders={
  cut:'if(diffuseColor.r < 0.34) discard;',
  banner:'vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1478.,1386.); if (p.y>361.) { vec4 base=texture2D(map,vec2(.165,.765)), motif=texture2D(map,vec2(502./1478.,1.-340./1386.)); float halfW=17.5+.58*(p.y-296.); float a=min(abs(p.x-502.),abs(p.x-1080.))-halfW; float d=abs(p.x-798.)-(115.-.57*(p.y-252.)); diffuseColor=mix(motif,base,smoothstep(-1.,1.,min(a,d))); }',
  card:'vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1478.,1386.);if(p.y<383. && diffuseColor.b>0.2 && diffuseColor.g<0.17 && diffuseColor.r>.7)discard;'
 };
 if(shaders[kind]){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+shaders[kind])};m.customProgramCacheKey=()=>kind}
 const o=new T.Mesh(geo,m);o.name=name;o.position.set(x,y,z);if(flat)o.rotation.x=-Math.PI/2;artwork.add(o);
 records.push({name,w,h,x,y,z,flat});return o;
}

slab(artwork,'backing',[800,200,2],[0,300,-99],back);
face('banner',800,200,0,300,-97.8,[158,201,1438,521],'banner');
// The leftmost graphic protrudes 49 px beyond the board edge on the supplied sheet.
face('top contour',831.875,41.25,-15.9375,420.625,-97.7,[107,135,1438,201],'cut');
face('left contour',31.875,48,-415.9375,376,-97.7,[107,201,158,277.8],'cut');
face('vertical pink',800,200,0,100,.05,[247,742,702,833]);
face('counter pink',800,300,0,.09,150,[216,892,704,1259],'paper',true);
for(const [x,u,v,name] of [[-300,195,441,'designs'],[-131,466,711,'wear']]){
 slab(artwork,name+' mount',[152,216,2],[x,179,1.1],back,1.4);
 face(name,152,226,x,184,2.25,[u,366,v,728],'card');
}
slab(artwork,'hero mount',[420,297,2],[190,148.5,1.1],back,1);
face('hero',420,297,190,148.5,2.3,[763,366,1436,841]);
slab(artwork,'mat',[415,1,195],[192.5,.65,100],back,.4);
face('mat artwork',415,195,192.5,1.37,100,[774,842,1438,1154],'paper',true);
face('rednote',235,50,261.25,.45,249.375,[1028,1200,1405,1280],'paper',true);
const V={
 iso:[.19,.42,1,18,170,78,1130,798],
 front:[0,0,1,-10,196,10,966,620],
 top:[0,1,.00001,0,0,48,1020,725],
 side:[1,.23,.28,0,193,50,903,746],
 cabinet:[.38,.29,1,-350,-179,-150,2110,1790],
 close:[.05,.68,1,0,207,70,990,780]
};
let view=Object.hasOwn(V,params.get('view'))?params.get('view'):'iso';
function fit(reset=true){
 const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
 const a=w/h;render.setSize(w,h,false);
 const [x,y,z,tx,ty,tz,bw,bh]=V[view],e=Math.max(bh,bw/a);
 Object.assign(camera,{left:-e*a/2,right:e*a/2,top:e/2,bottom:-e/2});
 full.visible=view==='cabinet';section.visible=!full.visible;
 if(reset){camera.zoom=1;controls.target.set(tx,ty,tz);camera.position.set(x,y,z).normalize().multiplyScalar(4000).add(controls.target);controls.update()}
 camera.updateProjectionMatrix();paint();
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 el('state').textContent=full.visible?'右端 800 mm · 左侧仅示柜体':'拖动旋转 · 双指缩放';
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;fit()});
el('save').onclick=()=>{paint();const a=document.createElement('a');a.download='Crossland-800-'+view+'.png';a.href=render.domElement.toDataURL('image/png');a.click()};
fit();new ResizeObserver(()=>fit(false)).observe(host);
window.review={section,artwork,records,render,paint,full,get view(){return view},get size(){return new T.Box3().setFromObject(section).getSize(new T.Vector3()).toArray()}};
el('stage').classList.add('ready');window.modelReady=true;
