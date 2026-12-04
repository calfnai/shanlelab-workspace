import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {createCabinet,createMaterials,SPEC} from './cabinet.js';
import {loadArt,createDisplayModules,box} from './merch.js';

const $=s=>document.querySelector(s),stage=$('#comparison'),host=$('#canvasHost');
document.body.dataset.mode='all';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,30);camera.position.set(2.8,2.1,5);
const controls=new OrbitControls(camera,stage);controls.target.set(0,.82,0);controls.enableDamping=false;controls.enablePan=true;controls.minZoom=.55;controls.maxZoom=5;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.05;controls.rotateSpeed=.7;controls.zoomSpeed=.7;
let art=null,mode='all',view='iso',pitch=20*Math.PI/180,renderQueued=false,building=false;
const studies=[];
for(const id of ['A','B','C']){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#eae9e2');scene.environment=env;scene.environmentIntensity=.4;
 scene.add(new THREE.HemisphereLight(0xffffff,0xb4b4a8,.85));
 const light=new THREE.DirectionalLight(0xfff5e6,2.6);light.position.set(-3,6,5);light.castShadow=true;light.shadow.mapSize.set(1536,1536);Object.assign(light.shadow.camera,{left:-2,right:2,top:3,bottom:-2,near:.5,far:13});light.shadow.normalBias=.003;light.shadow.bias=-.0001;light.shadow.radius=3;scene.add(light);
 const fill=new THREE.DirectionalLight(0xedf0ff,.75);fill.position.set(3,3,-4);scene.add(fill);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:'#eae9e2',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;scene.add(floor);
 studies.push({id,scene,materials:createMaterials(),cabinet:null,display:null});
}
function brandHeader(cabinet){
 const mat=new THREE.MeshBasicMaterial({color:'#ee702b',toneMapped:false});box(cabinet,'proposed_small_brand_header',.67,.115,.006,0,1.491,.018,mat);
 const t=art.brand;const m=new THREE.Mesh(new THREE.PlaneGeometry(.59,.59*t.image.height/t.image.width),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));m.name='original_POP_STICKER_logotype';m.position.set(0,1.482,.0215);cabinet.add(m);
}
function applyViewVisibility(){for(const s of studies){s.cabinet?.traverse(o=>{if(o.name==='continuous_side_cheek')o.visible=view!=='side';});if(s.display){s.display.modules.forEach(m=>m.visible=view!=='module'||m.userData.module===1);s.display.guides.children.forEach((m,i)=>m.visible=view!=='module'||i===0);s.display.labels.children.forEach((m,i)=>m.visible=view!=='module'||i===0);s.display.guides.visible=$('#guides').checked;s.display.labels.visible=$('#labels').checked;}}}
function disposeTree(o,keepMaterials=false){o.traverse(m=>{m.geometry?.dispose();if(!keepMaterials&&m.material){for(const mat of Array.isArray(m.material)?m.material:[m.material])if(!mat.userData.shared)mat.dispose();}});}
function build(){
 if(!art)return;building=true;
 for(const s of studies){
  if(s.cabinet){s.scene.remove(s.cabinet);disposeTree(s.cabinet,true);}
  if(s.display){s.scene.remove(s.display.root);disposeTree(s.display.root,true);}
  s.cabinet=createCabinet(s.materials,{pitch:s.id==='C'?0:pitch});s.cabinet.userData.spec.quantity=1;brandHeader(s.cabinet);s.scene.add(s.cabinet);
  s.display=createDisplayModules(s.id,pitch,art);s.scene.add(s.display.root);
 }
 applyViewVisibility();$('#angleA').textContent=`牌面前倾 ${Math.round(pitch*180/Math.PI)}°`;$('#slopeValue').value=`${Math.round(pitch*180/Math.PI)}°`;building=false;requestRender();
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
  const aspect=r.width/r.height,vertical=view==='module'?Math.max(.42,.76/aspect):Math.max(1.9,1.85/aspect);
  camera.left=-vertical*aspect/2;camera.right=vertical*aspect/2;camera.top=vertical/2;camera.bottom=-vertical/2;camera.updateProjectionMatrix();
  renderer.setViewport(x,y,r.width,r.height);renderer.setScissor(x,y,r.width,r.height);renderer.render(s.scene,camera);
 }
 renderer.setScissorTest(false);
}
function requestRender(){if(!renderQueued){renderQueued=true;requestAnimationFrame(render);}}
function setView(name){
 view=name;camera.zoom=1;
 const configs={iso:{target:[0,.82,0],pos:[2.5,1.95,5]},front:{target:[0,.82,0],pos:[0,.82,5]},back:{target:[0,.82,0],pos:[0,.82,-5]},side:{target:[0,.82,0],pos:[5,.82,.001]},module:{target:[-.365,1.20,.18],pos:[.57,1.51,2.1]}};
 const c=configs[name];controls.target.set(...c.target);camera.position.set(...c.pos);controls.update();applyViewVisibility();
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
 $('#viewHint').textContent=name==='side'?'端板暂时隐藏，便于检查前倾与托盘厚度':(name==='module'?'上层左侧一组 · 同一组、同尺寸近看':'同视角、同商品尺寸比较');$('#pickInfo').hidden=true;requestRender();
}
function setMode(value){mode=value;document.body.dataset.mode=mode;document.querySelectorAll('button[data-mode]').forEach(b=>{if(b.tagName==='BUTTON')b.classList.toggle('active',b.dataset.mode===mode);});$('#pickInfo').hidden=true;requestRender();}
document.querySelectorAll('button[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));document.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>setMode(mode===b.dataset.focus?'all':b.dataset.focus));
$('#reset').onclick=()=>setView(view);$('#slope').addEventListener('input',e=>{pitch=Number(e.target.value)*Math.PI/180;build();});$('#guides').onchange=()=>{applyViewVisibility();requestRender();};$('#labels').onchange=()=>{applyViewVisibility();requestRender();};
// Controls respond only to the model windows; panel headings and notes keep normal button behavior.
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('.viewport'))e.stopPropagation();},true);
controls.addEventListener('change',requestRender);
let press=null;stage.addEventListener('pointerdown',e=>{const el=e.target.closest('.viewport');if(el)press={x:e.clientX,y:e.clientY,el};});
stage.addEventListener('pointerup',e=>{
 if(!press)return;const down=press;press=null;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return;const el=down.el;
 const s=studies.find(s=>s.id===el.dataset.viewport),r=el.getBoundingClientRect(),aspect=r.width/r.height,vertical=view==='module'?Math.max(.42,.76/aspect):Math.max(1.9,1.85/aspect);
 camera.left=-vertical*aspect/2;camera.right=vertical*aspect/2;camera.top=vertical/2;camera.bottom=-vertical/2;camera.updateProjectionMatrix();
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);const hit=ray.intersectObjects(s.display.modules.filter(m=>m.visible),true)[0];
 if(!hit){$('#pickInfo').hidden=true;return;}let node=hit.object;while(node&&!node.userData.module)node=node.parent;if(!node)return;
 const d=node.userData,panel=$('#pickInfo');panel.replaceChildren();const title=document.createElement('strong');title.textContent=`${s.id} / 第 ${d.module} 组 · ${d.setName}`;const text=document.createElement('span');text.textContent=`介绍牌 ＋ 周边应用实物 ＋ 对应贴纸盒。${s.id==='B'?`本坡度下托盘前缘抬高约 ${d.testSizeMm.frontWedgeRise}mm。`:''}参考组合用于空间测试，非已定货盘。`;panel.append(title,text);panel.hidden=false;
});
function saveBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
$('#saveImage').onclick=()=>{render();const c=document.createElement('canvas');c.width=renderer.domElement.width;c.height=renderer.domElement.height;const cx=c.getContext('2d');cx.drawImage(renderer.domElement,0,0);const bounds=host.getBoundingClientRect(),scale=c.width/bounds.width;for(const s of studies){const panel=$(`[data-option="${s.id}"]`);if(!panel.offsetParent)continue;const r=panel.getBoundingClientRect(),x=(r.left-bounds.left)*scale,y=(r.top-bounds.top)*scale;cx.fillStyle='#f7f6f1';cx.fillRect(x,y,r.width*scale,86*scale);cx.fillStyle='#45503b';cx.font=`500 ${18*scale}px sans-serif`;cx.fillText(s.id+' / '+panel.querySelector('h2').textContent,x+20*scale,y+37*scale);cx.font=`${11*scale}px sans-serif`;cx.fillText('单柜 · 8组完整组合 · 坡度测试 '+Math.round(pitch*180/Math.PI)+'°',x+20*scale,y+62*scale);const note=panel.querySelector('.panel-note').getBoundingClientRect();cx.fillStyle='#f7f6f1';cx.fillRect(x,(note.top-bounds.top)*scale,r.width*scale,note.height*scale);cx.fillStyle='#6f7b60';cx.fillText(s.id==='A'?'桌面底座跟随坡度':s.id==='B'?'新增找平托盘 / 占用层间空间':'层板调平 / 结构修改提案',x+20*scale,(note.top-bounds.top+30)*scale);}c.toBlob(blob=>saveBlob(blob,`SHANLE-three-options-${mode}-${view}.png`));};
$('#sourceButton').onclick=()=>$('#sourceDialog').showModal();$('#closeSource').onclick=()=>$('#sourceDialog').close();$('#sourceDialog').onclick=e=>{if(e.target===$('#sourceDialog'))$('#sourceDialog').close();};
new ResizeObserver(requestRender).observe(stage);window.addEventListener('resize',requestRender);setView('iso');
window.review={renderer,camera,controls,studies,SPEC,setView,setMode,render,getState:()=>({mode,view,slopeDegrees:Math.round(pitch*180/Math.PI),physicalCabinets:1,modulesPerCabinet:studies.map(s=>s.display?.modules.length||0)}),setSlope:d=>{$('#slope').value=d;pitch=d*Math.PI/180;build();}};
try{
 art=await loadArt();art.brand=await new THREE.TextureLoader().loadAsync('assets/brand/POP-STICKER-white.png');art.brand.colorSpace=THREE.SRGBColorSpace;build();const params=new URLSearchParams(location.search);if(['A','B','C'].includes(params.get('option')))setMode(params.get('option'));if(['iso','front','back','side','module'].includes(params.get('view')))setView(params.get('view'));$('#loading').hidden=true;window.modelReady=true;requestRender();
}catch(e){console.error(e);$('#loading').textContent='素材未能载入，请刷新或打开源码包的本地服务。';window.modelError=String(e);}
