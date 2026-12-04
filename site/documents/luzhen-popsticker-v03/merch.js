import * as THREE from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {createAdjustableStand} from './adjustable-stand.js?v=adjustable-20261204';

// All artwork below comes from the supplied photos or original catalog images.
// Source coordinates refer to the 1920px-wide evidence images; hidden thickness is approximate.
export const SETS=[
 {name:'紫色手机包组合',photo:'purple',color:'#9a87cc',card:[[835,414],[1127,415],[1127,830],[835,830]],object:[[1239,464],[1494,472],[1488,849],[1235,850]],pack:'16',phone:true},
 {name:'黄色手机包组合',photo:'yellow',color:'#e9c51b',card:[[1305,466],[1746,466],[1726,1060],[1297,1057]],object:[[790,548],[1175,550],[1175,1126],[788,1132]],pack:'06',phone:true},
 {name:'棕色护照夹组合',photo:'retro',color:'#9d4c32',card:[[1454,506],[1820,505],[1806,1004],[1455,1009]],object:[[521,720],[783,724],[790,1080],[515,1080]],packPhoto:[[1024,784],[1329,784],[1329,1065],[1024,1065]],phone:false},
 {name:'牛仔护照夹组合',photo:'denim',color:'#243958',card:[[1203,373],[1652,379],[1627,985],[1192,984]],object:[[200,579],[436,573],[533,969],[284,1015]],pack:'03',phone:false}
];
const load=new THREE.TextureLoader();
export async function loadArt(){
 const photos={};await Promise.all(SETS.map(async s=>{const t=await load.loadAsync(`assets/photos/${s.photo}.jpg`);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;photos[s.photo]=t;}));
 const packs={};await Promise.all(['03','06','16'].map(async id=>{
  const t=await load.loadAsync(`assets/products/${id}.jpg`),im=t.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const cx=c.getContext('2d');cx.drawImage(im,0,0);const d=cx.getImageData(0,0,c.width,c.height),v=d.data,seen=new Uint8Array(c.width*c.height),queue=[];
  for(let x=0;x<c.width;x++)queue.push(x,(c.height-1)*c.width+x);for(let y=0;y<c.height;y++)queue.push(y*c.width,y*c.width+c.width-1);
  for(let n=0;n<queue.length;n++){const k=queue[n];if(seen[k])continue;seen[k]=1;const q=k*4;if(Math.max(v[q],v[q+1],v[q+2])>30)continue;v[q+3]=0;const x=k%c.width,y=Math.floor(k/c.width);if(x)queue.push(k-1);if(x<c.width-1)queue.push(k+1);if(y)queue.push(k-c.width);if(y<c.height-1)queue.push(k+c.width);}
  cx.putImageData(d,0,0);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;packs[id]=map;t.dispose();
 }));return {photos,packs};
}
const cream=new THREE.MeshStandardMaterial({color:'#e6dfd4',roughness:.68});
const acrylic=new THREE.MeshPhysicalMaterial({color:'#eeeae4',transparent:true,opacity:.33,roughness:.18,metalness:0,depthWrite:false});
const paper=new THREE.MeshStandardMaterial({color:'#efede5',roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:'#8d8e84',roughness:.5});
const rim=new THREE.MeshStandardMaterial({color:'#d5bca0',roughness:.65});
export function box(parent,name,w,h,d,x,y,z,mat=cream,r=.001){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/5,h/5,d/5)),mat);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function roundedShape(w,h,r){const x=-w/2,y=0,s=new THREE.Shape();s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
function photoFace(parent,name,map,quad,w,h,x,y,z,r=0){
 const shape=roundedShape(w,h,r),geo=new THREE.ShapeGeometry(shape,12),pos=geo.attributes.position,uv=geo.attributes.uv;
 const iw=map.image.width,ih=map.image.height,scale=iw/1920;
 for(let i=0;i<pos.count;i++){
  const u=(pos.getX(i)+w/2)/w,v=pos.getY(i)/h;
  const top=[quad[0][0]*(1-u)+quad[1][0]*u,quad[0][1]*(1-u)+quad[1][1]*u],bottom=[quad[3][0]*(1-u)+quad[2][0]*u,quad[3][1]*(1-u)+quad[2][1]*u];
  uv.setXY(i,((1-v)*bottom[0]+v*top[0])*scale/iw,1-((1-v)*bottom[1]+v*top[1])*scale/ih);
 }
 const mat=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false});const mesh=new THREE.Mesh(geo,mat);mesh.name=name;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function card(parent,s,art,h){
 const g=new THREE.Group();g.name='introduction_card';g.userData.part='介绍牌';const w=h*.707;parent.add(g);g.position.set(-.223,.014,.067);
 box(g,'clear_card_base',w+.018,.004,.075,0,.002,-.013,acrylic);
 box(g,'printed_card_back',w+.002,h,.002,0,h/2+.005,0,paper);
 photoFace(g,'actual_introduction_art',art.photos[s.photo],s.card,w,h,0,.005,.0012);
 return g;
}
function appliedObject(parent,s,art,h){
 const g=new THREE.Group();g.name='peripheral_application_sample';g.userData.part='周边应用实物';parent.add(g);g.position.set(-.025,.012,.098);
 const w=s.phone?h*.66:h*.72,depth=s.phone?.034:.014;
 box(g,'sample_support_foot',w+.020,.004,.075,0,.002,-.015,acrylic);
 const body=new THREE.Mesh(new THREE.ExtrudeGeometry(roundedShape(w,h,s.phone?.012:.003),{depth,steps:1,bevelEnabled:true,bevelSize:.0007,bevelThickness:.0007,bevelSegments:2,curveSegments:8}),new THREE.MeshStandardMaterial({color:s.color,roughness:.65}));body.name=s.phone?'phone_bag_volume':'passport_cover_volume';body.position.set(0,.006,-depth);body.castShadow=true;g.add(body);
 photoFace(g,'actual_applied_stickers_and_object',art.photos[s.photo],s.object,w,h,0,.006,.001,s.phone?.012:.003);
 return g;
}
function stickerBox(parent,s,art){
 const g=new THREE.Group();g.name='corresponding_sticker_stock_box';g.userData.part='对应贴纸盒';parent.add(g);g.position.set(.210,.012,.127);
 box(g,'clear_stock_floor',.165,.003,.150,0,.002,.020,acrylic);
 for(const x of [-.082,.082])box(g,'clear_stock_side',.002,.060,.150,x,.033,.020,acrylic);
 box(g,'clear_stock_front',.165,.028,.002,0,.016,.096,acrylic);
 box(g,'clear_stock_back',.165,.075,.002,0,.040,-.055,acrylic);
 for(let i=0;i<9;i++){
  const z=.084-i*.013;
  if(s.pack){const t=art.packs[s.pack],h=.147*t.image.height/t.image.width;
   const mat=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.10,side:THREE.DoubleSide,toneMapped:false});const m=new THREE.Mesh(new THREE.PlaneGeometry(.147,h),mat);m.name='original_catalog_sticker_pack_'+(i+1);m.position.set(0,.007+h/2,z);m.castShadow=true;g.add(m);
  }else{
   // Actual photographed pack surface, bounded to its curved packaging silhouette.
   photoFace(g,'actual_retro_sticker_pack_'+(i+1),art.photos[s.photo],s.packPhoto,.147,.120,0,.007,z,.042);
  }
 }
 return g;
}
export function moduleLabel(text){const c=document.createElement('canvas');c.width=256;c.height=64;const cx=c.getContext('2d');cx.fillStyle='#fbfaf5';cx.fillRect(0,0,256,64);cx.font='600 43px Arial';cx.fillStyle='#3e562b';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,128,32);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.name='module_number';s.scale.set(.11,.0275,1);return s;}
export function createDisplayModules(option,pitch,art,{posterLean=5*Math.PI/180,bagLean=8*Math.PI/180}={}){
 const root=new THREE.Group();root.name='A_eight_vertical_sets';const modules=[],stands=[],guides=new THREE.Group(),labels=new THREE.Group();guides.name='world_vertical_guides';labels.name='matching_set_numbers';root.add(guides,labels);
 const bagSets=SETS.filter(s=>s.phone);let count=0;
 for(const side of [1,-1])for(let col=0;col<4;col++){
  const s=bagSets[col%bagSets.length],frame=new THREE.Group(),id=++count;
  frame.name=`set_${id}_${s.photo}`;frame.userData={module:id,setName:s.name,side,variant:'A',parts:['上层海报和包包','中层单件贴纸样品','下层对应库存盒']};frame.position.x=-.525+col*.350;if(side<0)frame.rotation.y=Math.PI;root.add(frame);
  // Upper original sloped shelf: information + applied bag only, no stock.
  const upper=new THREE.Group();upper.name='upper_poster_and_bag';upper.userData.layer='上层 · 海报与包包';upper.position.set(0,1.15-.036*Math.tan(pitch)+.009,.036);upper.rotation.x=pitch;frame.add(upper);
  const c=card(upper,s,art,.180),bag=appliedObject(upper,s,art,.200);
  const posterStand=createAdjustableStand(c,{kind:'poster',pitch,lean:posterLean});posterStand.root.position.set(-.082,.002,.100);upper.add(posterStand.root);stands.push(posterStand);
  const bagStand=createAdjustableStand(bag,{kind:'bag',pitch,lean:bagLean});bagStand.root.position.set(.075,.002,.100);upper.add(bagStand.root);stands.push(bagStand);
  // Middle original sloped shelf: one thin, face-up original pack, no stock holder.
  const middle=new THREE.Group();middle.name='middle_single_flat_sticker_sample';middle.userData.layer='中层 · 单件贴纸样品';middle.position.set(0,.90,0);middle.rotation.x=pitch;frame.add(middle);
  box(middle,'thin_clear_sample_underlay',.157,.003,.116,0,.010,.218,acrylic);
  const t=art.packs[s.pack],packH=.147*t.image.height/t.image.width;
  const sample=new THREE.Mesh(new THREE.PlaneGeometry(.147,packH),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.10,side:THREE.DoubleSide,toneMapped:false}));sample.name='one_face_up_original_sticker_pack';sample.rotation.x=-Math.PI/2;sample.position.set(0,.012,.218);middle.add(sample);
  // Lowest flat cabinet top: corresponding inventory only, safely within the 900mm envelope.
  const lower=new THREE.Group();lower.name='bottom_corresponding_stock';lower.userData.layer='下层 · 对应库存盒';lower.position.y=.520;frame.add(lower);
  const stock=stickerBox(lower,s,art);stock.position.set(0,.008,.333);
  frame.userData.testSizeMm={columnWidth:350,cardHeight:180,bagHeight:200,samplePacks:1,stockPacksShown:9};frame.updateMatrixWorld(true);
  const start=c.localToWorld(new THREE.Vector3(0,.005,.003)),end=start.clone().add(new THREE.Vector3(0,.215,0));
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),new THREE.LineDashedMaterial({color:'#587340',dashSize:.009,gapSize:.006,transparent:true,opacity:.8,depthTest:false}));line.name='gravity_vertical_reference';line.userData.module=id;line.computeLineDistances();guides.add(line);
  for(const [y,z] of [[1.15-.335*Math.tan(pitch)-.010,.355],[.90-.365*Math.tan(pitch)-.010,.405],[.527,.446]]){
   const label=moduleLabel(String(id).padStart(2,'0'));label.position.copy(frame.localToWorld(new THREE.Vector3(0,y,z)));label.userData.module=id;label.userData.side=side;labels.add(label);
  }
  modules.push(frame);
 }
 guides.visible=false;labels.visible=true;return {root,modules,stands,guides,labels};
}
