import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {createCabinet,createMaterials,SPEC} from './cabinet.js';
import {loadMappedArt,createMappedDisplay} from './mapped-display.js?v=single-row-stop-20261205';
import {loadBrandMaterials,createBrandMaterials} from './brand-materials.js?v=materials-20261205';

const $=s=>document.querySelector(s),stage=$('#comparison'),host=$('#canvasHost');
document.body.dataset.mode='all';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,30);camera.position.set(2.8,2.1,5);
const controls=new OrbitControls(camera,stage);controls.target.set(0,.82,0);controls.enableDamping=false;controls.enablePan=true;controls.minZoom=.55;controls.maxZoom=5;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.05;controls.rotateSpeed=.7;controls.zoomSpeed=.7;
let art=null,brandArt=null,mode='all',view='iso',pitch=20*Math.PI/180,posterLean=5*Math.PI/180,bagLean=8*Math.PI/180,renderQueued=false,building=false;
const studies=[];
for(const id of ['A']){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#eae9e2');scene.environment=env;scene.environmentIntensity=.4;
 scene.add(new THREE.HemisphereLight(0xffffff,0xb4b4a8,.85));
 const light=new THREE.DirectionalLight(0xfff5e6,2.6);light.position.set(-3,6,5);light.castShadow=true;light.shadow.mapSize.set(1536,1536);Object.assign(light.shadow.camera,{left:-2,right:2,top:3,bottom:-2,near:.5,far:13});light.shadow.normalBias=.003;light.shadow.bias=-.0001;light.shadow.radius=3;scene.add(light);
 const fill=new THREE.DirectionalLight(0xedf0ff,.75);fill.position.set(3,3,-4);scene.add(fill);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:'#eae9e2',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;scene.add(floor);
 studies.push({id,scene,materials:createMaterials(),cabinet:null,display:null});
}
function applyViewVisibility(){for(const s of studies){s.cabinet?.traverse(o=>{if(o.name==='continuous_side_cheek')o.visible=view!=='side';});if(s.display){s.display.modules.forEach(m=>m.visible=view==='middle'?m.userData.category==='peripheral':(!['module','stand'].includes(view)||m.userData.module===1));s.display.inventory.visible=!['middle','module','stand'].includes(view);s.display.guides.children.forEach(m=>m.visible=!['module','stand'].includes(view)||m.userData.module===1);s.display.labels.children.forEach(m=>m.visible=!['module','stand'].includes(view)||m.userData.module===1);s.display.root.visible=$('#showProducts').checked;s.branding.root.visible=$('#showBranding').checked&&view!=='stand';s.display.stands.forEach(t=>t.payload.visible=view!=='stand');s.display.guides.visible=$('#guides').checked;s.display.labels.visible=true;}}}
function disposeTree(o,keepMaterials=false){o.traverse(m=>{m.geometry?.dispose();if(!keepMaterials&&m.material){for(const mat of Array.isArray(m.material)?m.material:[m.material])if(!mat.userData.shared)mat.dispose();}});}
function build(){
 if(!art)return;building=true;
 for(const s of studies){
  if(s.cabinet){s.scene.remove(s.cabinet);disposeTree(s.cabinet,true);}
  if(s.display){s.scene.remove(s.display.root);disposeTree(s.display.root,true);}
  s.cabinet=createCabinet(s.materials,{pitch});s.cabinet.userData.spec.quantity=1;s.branding=createBrandMaterials(brandArt,pitch);s.cabinet.add(s.branding.root);s.scene.add(s.cabinet);
  s.display=createMappedDisplay(art,pitch,{posterLean,bagLean});s.scene.add(s.display.root);
 }
 applyViewVisibility();updateAngleInfo();$('#slopeValue').value=`${Math.round(pitch*180/Math.PI)}°`;building=false;requestRender();
}
function render(){
 renderQueued=false;if(building)return;
 const bounds=host.getBoundingClientRect(),w=host.clientWidth,h=host.clientHeight;
 if(!w||!h)return;
 if(renderer.domElement.width!==Math.round(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.round(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
 renderer.setScissorTest(false);renderer.setClearColor('#eae9e2');renderer.clear();renderer.setScissorTest(true);
 for(const s of studies){
  const el=$(`[data-viewport="${s.id}"]`);if(!el.offsetParent)continue;
  const r=el.getBoundingClientRect(),x=r.left-bounds.left,y=bounds.bottom-r.bottom;
  s.display?.guides.children.forEach(m=>m.visible=(!['module','stand'].includes(view)||m.userData.module===1)&&(view!=='middle'||m.userData.category==='peripheral')&&m.userData.side===(camera.position.z>=0?1:-1));
  s.display?.labels.children.forEach(m=>m.visible=(!['module','stand'].includes(view)||m.userData.module===1)&&m.userData.side===(camera.position.z>=0?1:-1));
  const aspect=r.width/r.height,vertical=view==='stand'?Math.max(.40,.42/aspect):view==='middle'?Math.max(.70,1.65/aspect):(view==='module'?Math.max(.98,.48/aspect):Math.max(1.9,1.85/aspect));
  camera.left=-vertical*aspect/2;camera.right=vertical*aspect/2;camera.top=vertical/2;camera.bottom=-vertical/2;camera.updateProjectionMatrix();
  renderer.setViewport(x,y,r.width,r.height);renderer.setScissor(x,y,r.width,r.height);renderer.render(s.scene,camera);
 }
 renderer.setScissorTest(false);
}
function requestRender(){if(!renderQueued){renderQueued=true;requestAnimationFrame(render);}}
function setView(name){
 view=name;camera.zoom=1;
 const configs={iso:{target:[0,.82,0],pos:[2.5,1.95,5]},front:{target:[0,.82,0],pos:[0,.82,5]},back:{target:[0,.82,0],pos:[0,.82,-5]},side:{target:[0,.82,0],pos:[5,.82,.001]},middle:{target:[0,.83,.22],pos:[0,1.75,2.1]},module:{target:[-.525,.98,.20],pos:[.14,1.27,2.35]},stand:{target:[-.648,1.055,.315],pos:[-.25,1.30,1.1]}};
 const c=configs[name];controls.target.set(...c.target);camera.position.set(...c.pos);controls.update();if(name==='stand')$('#guides').checked=true;applyViewVisibility();
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
 $('#viewHint').textContent=name==='stand'?'暂隐商品和印刷画面：查看底座抵住前挡边，绿色点为接触位置':name==='middle'?'按蓝色位置框：每面单排10个周边位，左右各5个，中间留空':name==='side'?'端板暂时隐藏，检查三层的角度与净空':(name==='module'?'单件POP STICKER及承托支架':'上层单排POP STICKER · 中层单排周边 · 最下层库存');$('#pickInfo').hidden=true;requestRender();
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
function updateAngleInfo(){$('#angleA').textContent=`贴纸后仰 ${Math.round(posterLean*180/Math.PI)}° · 周边后仰 ${Math.round(bagLean*180/Math.PI)}°`;$('#posterTiltValue').value=`${Math.round(posterLean*180/Math.PI)}°`;$('#bagTiltValue').value=`${Math.round(bagLean*180/Math.PI)}°`;}
for(const kind of ['poster','bag'])$('#'+kind+'Tilt').addEventListener('input',e=>{const lean=Number(e.target.value)*Math.PI/180;if(kind==='poster')posterLean=lean;else bagLean=lean;for(const s of studies)s.display.stands.filter(t=>t.kind===kind).forEach(t=>t.setLean(lean));updateAngleInfo();requestRender();});
$('#reset').onclick=()=>setView(view);$('#slope').addEventListener('input',e=>{pitch=Number(e.target.value)*Math.PI/180;build();});$('#guides').onchange=()=>{applyViewVisibility();requestRender();};for(const id of ['showBranding','showProducts'])$('#'+id).onchange=()=>{applyViewVisibility();requestRender();};
// Controls respond only to the model windows; panel headings and notes keep normal button behavior.
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('.viewport'))e.stopPropagation();},true);
controls.addEventListener('change',requestRender);
let press=null;stage.addEventListener('pointerdown',e=>{const el=e.target.closest('.viewport');if(el)press={x:e.clientX,y:e.clientY,el};});
stage.addEventListener('pointerup',e=>{
 if(!press)return;const down=press;press=null;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return;const el=down.el;
 const s=studies.find(s=>s.id===el.dataset.viewport),r=el.getBoundingClientRect(),aspect=r.width/r.height,vertical=view==='stand'?Math.max(.40,.42/aspect):view==='middle'?Math.max(.70,1.65/aspect):(view==='module'?Math.max(.98,.48/aspect):Math.max(1.9,1.85/aspect));
 camera.left=-vertical*aspect/2;camera.right=vertical*aspect/2;camera.top=vertical/2;camera.bottom=-vertical/2;camera.updateProjectionMatrix();
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);const hit=ray.intersectObjects(s.display.modules.filter(m=>m.visible),true)[0];
 if(!hit){$('#pickInfo').hidden=true;return;}let node=hit.object;while(node&&!node.userData.module&&!node.userData.sku)node=node.parent;if(!node)return;
 const d=node.userData,panel=$('#pickInfo');panel.replaceChildren();const title=document.createElement('strong');title.textContent=(d.category==='popsticker'?'上层 POP STICKER':'中层周边')+' / 第'+d.slot+'位 · '+d.setName+(d.sku?' · '+d.sku:' · 色款编码待核对');const text=document.createElement('span');text.textContent='底座前缘接触原柜前挡边，商品底部落在托钩上。这里只验证几何接触；支架尺寸、关节承重和抗倾覆仍需实物试摆。';panel.append(title,text);panel.hidden=false;
});
function saveBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
$('#saveImage').onclick=()=>{render();const c=document.createElement('canvas');c.width=renderer.domElement.width;c.height=renderer.domElement.height;const cx=c.getContext('2d');cx.drawImage(renderer.domElement,0,0);const bounds=host.getBoundingClientRect(),scale=c.width/bounds.width;for(const s of studies){const panel=$(`[data-option="${s.id}"]`);if(!panel.offsetParent)continue;const r=panel.getBoundingClientRect(),x=(r.left-bounds.left)*scale,y=(r.top-bounds.top)*scale;cx.fillStyle='#f7f6f1';cx.fillRect(x,y,r.width*scale,86*scale);cx.fillStyle='#45503b';cx.font=`500 ${18*scale}px sans-serif`;cx.fillText(s.id+' / '+panel.querySelector('h2').textContent,x+20*scale,y+37*scale);cx.font=`${11*scale}px sans-serif`;cx.fillText('A · 上层POP / 中层周边 / 最下层库存 · 坡度测试 '+Math.round(pitch*180/Math.PI)+'°',x+20*scale,y+62*scale);const note=panel.querySelector('.panel-note').getBoundingClientRect();cx.fillStyle='#f7f6f1';cx.fillRect(x,(note.top-bounds.top)*scale,r.width*scale,note.height*scale);cx.fillStyle='#6f7b60';cx.fillText('每层单排 · 底座抵住前挡边 · 实物稳定性待核对',x+20*scale,(note.top-bounds.top+30)*scale);}c.toBlob(blob=>saveBlob(blob,`SHANLE-A-layered-${mode}-${view}.png`));};
$('#sourceButton').onclick=()=>$('#sourceDialog').showModal();$('#closeSource').onclick=()=>$('#sourceDialog').close();$('#sourceDialog').onclick=e=>{if(e.target===$('#sourceDialog'))$('#sourceDialog').close();};
new ResizeObserver(requestRender).observe(stage);window.addEventListener('resize',requestRender);window.addEventListener('scroll',requestRender,{passive:true});setView('iso');
window.review={renderer,camera,controls,studies,SPEC,setView,render,getState:()=>({mode,view,slopeDegrees:Math.round(pitch*180/Math.PI),posterRearLeanDegrees:Math.round(posterLean*180/Math.PI),bagRearLeanDegrees:Math.round(bagLean*180/Math.PI),physicalCabinets:1,materialsDraftVisible:$('#showBranding').checked,productsVisible:$('#showProducts').checked,modulesPerCabinet:studies.map(s=>s.display?.modules.length||0),layout:studies[0].display?.root.userData,upperDisplayCount:studies[0].display?.upperItems.length,peripheralDisplayCount:studies[0].display?.lowerItems.length,supports:studies[0].display?.stands.map(t=>t.root.userData.support)}),setSlope:d=>{$('#slope').value=d;pitch=d*Math.PI/180;build();}};
try{
 [art,brandArt]=await Promise.all([loadMappedArt(),loadBrandMaterials()]);build();const params=new URLSearchParams(location.search);if(['iso','front','back','side','module','stand','middle'].includes(params.get('view')))setView(params.get('view'));$('#loading').hidden=true;window.modelReady=true;requestRender();
}catch(e){console.error(e);$('#loading').textContent='素材未能载入，请刷新或打开源码包的本地服务。';window.modelError=String(e);}
