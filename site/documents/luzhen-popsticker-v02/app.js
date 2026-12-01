import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {createCabinet,createMaterials,SPEC} from './cabinet.js';

const $=s=>document.querySelector(s),host=$('#canvasHost');
const scene=new THREE.Scene();scene.background=new THREE.Color('#f0ede7');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();scene.environmentIntensity=.35;
const camera=new THREE.OrthographicCamera(-1.5,1.5,1,-1,.01,40);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.10;controls.minZoom=.5;controls.maxZoom=4;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.005;controls.target.set(0,.8,0);
scene.add(new THREE.HemisphereLight(0xfffcf6,0xc7c3b6,.7));
const key=new THREE.DirectionalLight(0xfff7e9,2.5);key.position.set(-3,6,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:15});key.shadow.bias=-.00008;key.shadow.normalBias=.007;key.shadow.radius=5;scene.add(key);
const fill=new THREE.DirectionalLight(0xf4f6ff,.7);fill.position.set(4,3,-3);scene.add(fill);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#f0ede7',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.001;ground.receiveShadow=true;scene.add(ground);
const materials=createMaterials();const units=[createCabinet(materials),createCabinet(materials)];units[0].name='Cabinet_A';units[1].name='Cabinet_B';units.forEach(g=>scene.add(g));
const merch=[new THREE.Group(),new THREE.Group()];merch.forEach((g,i)=>{g.name=i===0?'POP_8_featured':'POP_12_supporting';units[i].add(g);g.visible=false});
let isPair=false,isPOP=false,selectedUnit=0,currentView='iso';let products=[];const pickables=[];
function setActive(selector,active){document.querySelectorAll(selector).forEach(e=>e.classList.toggle('active',e===active))}
function resize(){const w=host.clientWidth,h=host.clientHeight,aspect=w/h;const v=Math.max(2.25,(isPair?4.05:2.18)/aspect);camera.left=-v*aspect/2;camera.right=v*aspect/2;camera.top=v/2;camera.bottom=-v/2;camera.updateProjectionMatrix();renderer.setSize(w,h)}
function setView(name='iso'){
 currentView=name;camera.zoom=1;controls.target.set(0,.8,0);const coords={iso:[2.6,2.0,4.8],front:[0,.8,5],back:[0,.8,-5],side:[5,.8,0],top:[0,5,.001]};camera.position.set(...coords[name]);camera.updateProjectionMatrix();controls.update();document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
}
function configure(){
 units.forEach((g,i)=>{g.visible=isPair||i===selectedUnit;g.position.x=isPair?(i===0?-1.05:1.05):0;merch[i].visible=isPOP});
 $('#unitChoice').hidden=!isPOP||isPair;$('#quantityText').textContent=isPair?'2个柜体，查看时留600mm间距；此处不代表现场摆位。':(isPOP?(selectedUnit===0?'A柜：8款主推示例。另12款辅助在B柜；两柜合计20款。':'B柜：12款辅助示例。另8款主推在A柜；两柜合计20款。'):'图纸注明2个柜体；可切换双柜检查。双柜查看间距仅为观看留白。');
 $('#stageLabel').textContent=isPOP?'02 / POP STICKER 排位提案':'01 / 原柜复原';$('#modeText').textContent=isPOP?'保留原柜结构；A柜8主推，B柜12辅助。当前SKU为真实目录示例，品牌牌与摆位尚待确认。':'保留原木、红粉黄柜门、两层双面斜板、圆角金属管和星形装饰。';
 $('#productInfo').hidden=true;resize();setView(currentView);updateDimensions();
}
$('#original').onclick=()=>{isPOP=false;setActive('#original,#pop',$('#original'));configure()};$('#pop').onclick=()=>{isPOP=true;setActive('#original,#pop',$('#pop'));configure()};$('#single').onclick=()=>{isPair=false;setActive('#single,#pair',$('#single'));configure()};$('#pair').onclick=()=>{isPair=true;setActive('#single,#pair',$('#pair'));configure()};$('#unitA').onclick=()=>{selectedUnit=0;setActive('#unitA,#unitB',$('#unitA'));configure()};$('#unitB').onclick=()=>{selectedUnit=1;setActive('#unitA,#unitB',$('#unitB'));configure()};document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
const dimensions=new THREE.Group();dimensions.name='review_dimensions';scene.add(dimensions);
function textTexture(text,color='#53624b',bg=null){const c=document.createElement('canvas');c.width=512;c.height=128;const cx=c.getContext('2d');if(bg){cx.fillStyle=bg;cx.fillRect(0,0,512,128)}cx.font='500 50px Arial, sans-serif';cx.fillStyle=color;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,256,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function dimensionLine(a,b,text,position){const color=0x708261;const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);dimensions.add(new THREE.Line(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.8})));const s=new THREE.Sprite(new THREE.SpriteMaterial({map:textTexture(text),depthTest:false}));s.position.set(...position);s.scale.set(.36,.09,1);dimensions.add(s);for(const p of [a,b]){const dot=new THREE.Mesh(new THREE.SphereGeometry(.005,8,6),new THREE.MeshBasicMaterial({color}));dot.position.set(...p);dimensions.add(dot)}}
function updateDimensions(){while(dimensions.children.length){const child=dimensions.children.pop();child.geometry?.dispose();child.material?.map?.dispose();child.material?.dispose()}const x=isPair?-1.05:0;dimensionLine([x-.75,.02,.58],[x+.75,.02,.58],'1500 mm',[x,.015,.69]);dimensionLine([x+.91,0,0],[x+.91,1.6,0],'1600 mm',[x+1.11,.8,0]);dimensionLine([x-.88,.02,-.45],[x-.88,.02,.45],'900 mm',[x-1.01,.02,0]);dimensions.visible=$('#dimensions').checked}
$('#dimensions').onchange=()=>dimensions.visible=$('#dimensions').checked;
$('#referenceButton').onclick=()=>$('#referenceDialog').showModal();$('#closeReference').onclick=()=>$('#referenceDialog').close();$('#referenceDialog').onclick=e=>{if(e.target===$('#referenceDialog'))$('#referenceDialog').close()};
async function productTexture(url){
 const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Product image failed: '+url));i.src=url});const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const cx=c.getContext('2d');cx.drawImage(img,0,0);const d=cx.getImageData(0,0,c.width,c.height),v=d.data,seen=new Uint8Array(c.width*c.height),q=[];
 // Only border-connected near-black background is made transparent; original product pixels/contour stay intact.
 for(let x=0;x<c.width;x++)q.push(x,(c.height-1)*c.width+x);for(let y=0;y<c.height;y++)q.push(y*c.width,y*c.width+c.width-1);
 for(let n=0;n<q.length;n++){let k=q[n];if(seen[k])continue;seen[k]=1;let o=k*4;if(Math.max(v[o],v[o+1],v[o+2])>30)continue;v[o+3]=0;let x=k%c.width,y=Math.floor(k/c.width);if(x)q.push(k-1);if(x<c.width-1)q.push(k+1);if(y)q.push(k-c.width);if(y<c.height-1)q.push(k+c.width)}cx.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
async function buildMerch(){
 products=await fetch('assets/product-index.json').then(r=>{if(!r.ok)throw Error('Product index failed');return r.json()});
 const textures=await Promise.all(products.map(r=>productTexture(r.image)));
 for(let i=0;i<20;i++){
  const unit=i<8?0:1,n=unit===0?4:6,local=unit===0?i:i-8,row=Math.floor(local/n),col=local%n;
  const w=.147,h=w/(textures[i].image.width/textures[i].image.height),z=row===0?.29:.335,ridge=row===0?1.15:.90,bottom=ridge-z*Math.tan(SPEC.pitch)+.01,lean=12*Math.PI/180;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:textures[i],transparent:true,alphaTest:.15,side:THREE.DoubleSide,toneMapped:false}));m.name=products[i].slot+'_'+products[i].itemNo;m.userData.product=products[i];m.rotation.x=-lean;m.position.set(n===4?-.50+col/3: -.60+col*.24,bottom+h/2*Math.cos(lean),z-h/2*Math.sin(lean));merch[unit].add(m);pickables.push(m);
  // Small clear support behind each original pack. Proposed removable display aid, not existing equipment.
  const holder=new THREE.Mesh(new THREE.BoxGeometry(.11,.035,.018),new THREE.MeshPhysicalMaterial({color:'#ffffff',transmission:.8,opacity:.22,transparent:true,roughness:.1,depthWrite:false}));holder.name='proposed_clear_support';holder.position.set(m.position.x,bottom+.016,z-.012);merch[unit].add(holder);
 }
 const loader=new THREE.TextureLoader();
 for(const group of merch){
  const back=new THREE.Mesh(new THREE.BoxGeometry(.61,.16,.003),new THREE.MeshBasicMaterial({color:'#ed6d1f',toneMapped:false}));back.name='proposed_brand_card_610x160';back.position.set(0,1.455,.025);group.add(back);
  for(const [file,w,h,y] of [['POP-STICKER-white.png',.54,.0485,1.466],['SHANLE-LAB-white.png',.18,.023,1.420]]){const t=await loader.loadAsync('assets/brand/'+file);t.colorSpace=THREE.SRGBColorSpace;const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,w*t.image.height/t.image.width),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));plane.position.set(0,y,.027);group.add(plane)}
  for(const x of [-.23,.23]){let l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,1.535,.025),new THREE.Vector3(x,1.59,0)]),new THREE.LineBasicMaterial({color:0x777d73,transparent:true,opacity:.45}));group.add(l)}
 }
}
let lastPointer=null;host.addEventListener('pointerdown',e=>lastPointer=[e.clientX,e.clientY]);host.addEventListener('pointerup',e=>{if(!isPOP||!lastPointer||Math.hypot(e.clientX-lastPointer[0],e.clientY-lastPointer[1])>5)return;const rect=host.getBoundingClientRect(),mouse=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(pickables.filter(m=>m.parent.visible&&m.parent.parent.visible));if(hits.length){const p=hits[0].object.userData.product;$('#productInfo').replaceChildren();const strong=document.createElement('strong');strong.textContent=p.slot+' / '+p.itemNo;const line=document.createElement('div');line.textContent=p.nameZh||p.name;const small=document.createElement('small');small.textContent='真实目录示例 · 选品与主推名单待确认';$('#productInfo').append(strong,line,small);$('#productInfo').hidden=false}else $('#productInfo').hidden=true});
function saveBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('#exportModel').onclick=async()=>{const b=$('#exportModel');b.disabled=true;b.firstChild.textContent='正在导出模型… ';try{const {GLTFExporter}=await import('./vendor/GLTFExporter.js');const exportRoot=new THREE.Group();for(const u of units)if(u.visible)exportRoot.add(u.clone(true));const result=await new GLTFExporter().parseAsync(exportRoot,{binary:true,onlyVisible:true});saveBlob(new Blob([result],{type:'model/gltf-binary'}),'SHANLE-Luzhen-'+(isPair?'two-cabinets':(selectedUnit===0?'cabinet-A':'cabinet-B'))+(isPOP?'-popsticker':'-original')+'.glb')}catch(e){console.error(e);$('#loadState').textContent='导出失败，可下载完整源码包。'}finally{b.disabled=false;b.firstChild.textContent='下载当前模型 GLB '}};
new ResizeObserver(resize).observe(host);resize();setView();configure();renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)});
window.review={scene,camera,renderer,units,merch,SPEC,setView,getState:()=>({isPair,isPOP,selectedUnit,products:products.length}),bounds:()=>units.map(g=>{const was=g.children.filter(x=>merch.includes(x));const states=was.map(x=>x.visible);was.forEach(x=>x.visible=false);const b=new THREE.Box3().setFromObject(g);was.forEach((x,i)=>x.visible=states[i]);return b.getSize(new THREE.Vector3()).toArray()})};
try{await buildMerch();$('#loadState').textContent='1500 × 900 × 1600mm / Φ25圆管';window.modelReady=true}catch(e){$('#loadState').textContent='柜体已载入；陈列素材载入失败。';console.error(e);window.modelReady=true}
