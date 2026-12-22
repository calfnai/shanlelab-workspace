import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
const el=id=>document.getElementById(id), host=el('scene');
const params=new URLSearchParams(location.search);
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,1,16000);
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
scene.add(light,fill,new T.HemisphereLight(0xfffaf9,0xdac1ca,1.95));
const floor=new T.Mesh(new T.PlaneGeometry(36000,36000),new T.ShadowMaterial({opacity:.108}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.position.y=-.1;scene.add(floor);
const group=(name,parent=scene)=>{const o=new T.Group();o.name=name;parent.add(o);return o};
const frame=group('cabinet'),art=group('artwork'),sign=group('header',art),boxes=group('packs');
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.7});
const body=mat(0xec91b1),lighter=mat(0xf9acc5),edge=mat(0xef97b4),paper=mat(0xffccdc),cream=mat(0xfbdedc);
function slab(g,n,d,pos,material,r=0){
 const o=new T.Mesh(r?new RoundedBoxGeometry(...d,2,r):new T.BoxGeometry(...d),material);
 o.name=n;o.position.set(...pos);o.receiveShadow=true;o.castShadow=true;g.add(o);return o;
}
// Coordinates are millimetres. The shopper faces the positive Z side.
for(const x of [-600,600]){
 slab(frame,'side support',[300,600,840],[x,300,0],body,3);
 slab(frame,'support inset',[266,500,2],[x,300,420],edge,1);
}
slab(frame,'lower edge',[1500,18,900],[0,609,0],lighter,2);
slab(frame,'apron',[1500,164,840],[0,700,0],body,2);
slab(frame,'top',[1500,18,900],[0,791,0],lighter,2);
slab(frame,'riser 1',[1500,200,300],[0,900,0],body,1.5);
slab(frame,'riser 2',[1500,200,100],[0,1100,0],body,1.5);
const loader=new T.TextureLoader();
const [layout,sizes]=await Promise.all(['layout','sizes'].map(name=>loader.loadAsync('assets/'+name+'.jpg')));
for(const t of [layout,sizes]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=render.capabilities.getMaxAnisotropy();t.minFilter=T.LinearFilter;t.generateMipmaps=false;}
// Keep source JPGs intact. Select the printed areas by UV coordinates on each physical face.
function printed(g,n,wh,pos,rect,tex=layout,flat=false,cut=false){
 const [w,h]=wh,[x0,y0,x1,y1]=rect, {width:W,height:H}=tex.image;
 const geometry=new T.PlaneGeometry(w,h),uv=geometry.getAttribute('uv');
 for(let i=0;i<uv.count;i++)uv.setXY(i,(x0+(x1-x0)*uv.getX(i))/W,1-(y1-(y1-y0)*uv.getY(i))/H);
 const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
 if(cut){m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n if(diffuseColor.r < 0.35) discard;')};m.customProgramCacheKey=()=>'sign-cut';}
 const o=new T.Mesh(geometry,m);o.name=n;o.position.set(...pos);if(flat)o.rotation.x=-Math.PI/2;
 o.userData.size=[w,h];g.add(o);return o;
}
slab(sign,'header backing',[1500,200,3],[0,1100,51.5],paper);
printed(sign,'header face',[1500,200],[0,1100,53.2],[364,87,964,166],sizes);
printed(sign,'left cutout',[193,145],[-447,1169,54],[206,19,352,128],layout,false,true);
printed(sign,'right cutout',[199,150],[469,1170,54],[886,16,1038,128],layout,false,true);
printed(sign,'rednote',[235,50],[603,1048,54],[975,148,1152,186]);
for(const x of [-540,540]){
 slab(art,'A3 back',[420,297,2],[x,948.5,151],paper);
 printed(art,'A3 print',[420,297],[x,948.5,152.2],[50,204,364,426]);
 slab(art,'counter mat',[415,1,195],[x,800.5,254.5],paper);
 printed(art,'mat print',[415,195],[x,801.1,254.5],[50,428,362,573],layout,true);
}
const tiles=[[391,289,479,418],[507,299,595,427],[623,289,711,417],[738,299,826,427]];
const cards=tiles.map((rect,i)=>{
 const x=(i-1.5)*154;slab(art,'card backing',[117,171,2],[x,1011.5,151],paper);
 return printed(art,'info '+(i+1),[117,171],[x,1011.5,152.2],rect);
});
const packs=[], faces=[[436,527,509,601],[522,531,593,602],[456,448,529,520]],sides=[mat(0xde215d),mat(0xf18f4b),mat(0xf9a42f)];
for(const s of [-1,1])for(let i=0;i<3;i++){
 const pack=group('kit',boxes);
 slab(pack,'giftbox',[150,150,50],[0,0,0],sides[i],1.7);
 printed(pack,'box artwork',[149,149],[0,0,25.1],faces[i]);
 packs.push({pack,s,i});
}
const views={
 iso:[.46,.3,1,0,618,0,2240,1780],close:[.12,.36,1,0,986,166,1770,890],
 front:[0,0,1,0,678,0,1810,1640],side:[1,.025,.02,0,670,0,1220,1650],top:[0,1,.0001,0,750,0,1810,1190]
};
let mode=['low','none'].includes(params.get('mode'))?params.get('mode'):'stack';
let view=Object.hasOwn(views,params.get('view'))?params.get('view'):'iso';
el('raise').checked=params.get('lift')!=='0';
function sync(){
 const lift=el('raise').checked?97:0;
 sign.position.y=lift;boxes.visible=mode!=='none';
 for(const {pack,s,i} of packs){
   const flat=mode==='low', upper=flat?i===1:i===2;
   const x=s*161+(upper?0:(i===0?-75:75));
   pack.position.set(x,875+(upper&&!flat?150:0),upper&&flat?337:392);
 }
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 el('info').textContent=({stack:'按原稿摆两组，每组下二上一。按旧目录礼盒 150 × 150 × 50 mm 试算，正面看上盒会挡住小卡。',low:'仍为六盒，黄、粉盒正面朝前，原来展示背面的两盒移至后排。正面看，小卡下沿还有 24 mm 与前排礼盒重叠。',none:'隐藏六盒可单看物料。切换横眉位置，对比两端标识的遮挡。'})[mode]+(lift?' 横眉上移量为试摆建议。':' 横眉贴齐原上层，正视时两端立牌遮住横眉下部 97 mm。');
 el('state').textContent='拖动旋转 · 双指或滚轮缩放';paint();
}
function fit(reset=true){
 const w=host.clientWidth,h=host.clientHeight,a=w/h;
 if(!w||!h)return;
 render.setSize(w,h,false);
 const [x,y,z,cx,cy,cz,bw,bh]=views[view];
 const extent=Math.max(bh,bw/a)*(w<600?1.09:1.02);
 Object.assign(camera,{left:-extent*a/2,right:extent*a/2,top:extent/2,bottom:-extent/2});
 if(reset){
   camera.zoom=1;controls.target.set(cx,cy,cz);camera.position.set(x,y,z).normalize().multiplyScalar(4500).add(controls.target);
   controls.update();
 }
 camera.updateProjectionMatrix();paint();
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;sync()});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;fit()});
el('raise').onchange=sync;el('save').onclick=()=>{
 paint();const a=document.createElement('a');a.download='Crossland-'+view+'-'+mode+'.png';a.href=render.domElement.toDataURL('image/png');a.click();
};
sync();fit();new ResizeObserver(()=>fit(false)).observe(host);
window.review={frame,art,sign,boxes,cards,packs,render,paint, get mode(){return mode},get view(){return view}, get size(){return new T.Box3().setFromObject(frame).getSize(new T.Vector3()).toArray()}};
el('stage').classList.add('ready');window.modelReady=true;
