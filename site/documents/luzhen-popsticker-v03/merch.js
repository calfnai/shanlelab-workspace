import * as THREE from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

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
export function moduleLabel(text){const c=document.createElement('canvas');c.width=256;c.height=64;const cx=c.getContext('2d');cx.fillStyle='#fbfaf5';cx.fillRect(0,0,256,64);cx.font='500 28px Arial';cx.fillStyle='#6f785f';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,128,32);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.name='module_number';s.scale.set(.11,.0275,1);return s;}
function levelWedge(parent,width,depth,pitch){
 const rise=Math.tan(pitch)*depth,t=.008,x=width/2;
 const positions=[-x,0,0,x,0,0,-x,-rise,depth,x,-rise,depth,-x,t,0,x,t,0,-x,t,depth,x,t,depth];
 const idx=[0,2,1,1,2,3,4,5,6,5,7,6,0,1,4,1,5,4,2,6,3,3,6,7,0,4,2,2,4,6,1,3,5,3,7,5];
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));for(let i=0;i<idx.length;i+=3){[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];}geo.setIndex(idx);geo.computeVertexNormals();const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose();const m=new THREE.Mesh(flat,cream);m.name='proposed_removable_level_wedge';m.castShadow=m.receiveShadow=true;parent.add(m);
 box(parent,'tray_front_warm_edge',width,.007,.003,0,.007,depth,rim);
 return rise;
}
export function createDisplayModules(option,pitch,art){
 const root=new THREE.Group();root.name='eight_complete_modules';const modules=[],guides=new THREE.Group(),labels=new THREE.Group();guides.name='world_vertical_guides';labels.name='module_numbers';root.add(guides,labels);
 let count=0;
 for(const side of [1,-1])for(let row=0;row<2;row++)for(let col=0;col<2;col++){
  const index=row*2+col,s=SETS[index],frame=new THREE.Group();frame.name=`module_${++count}_${s.photo}`;frame.userData={module:count,setName:s.name,side,row,variant:option,parts:['介绍牌','周边应用实物','对应贴纸盒']};root.add(frame);
  frame.position.x=col===0?-.365:.365;if(side<0)frame.rotation.y=Math.PI;
  const level=row===0?1.15:.9,boardPitch=option==='C'?0:pitch,backZ=.036,backY=level-backZ*Math.tan(boardPitch)+.009;
  const surface=new THREE.Group();surface.name='module_footing';surface.position.set(0,backY,backZ);frame.add(surface);
  let rise=0;
  if(option==='A')surface.rotation.x=pitch;
  if(option==='B')rise=levelWedge(surface,.660,.285,pitch);
  // A has no added tray; the existing three separate stands remain directly on the sloped board.
  const contents=new THREE.Group();contents.name='card_object_stock';contents.position.y=option==='B'?.008:0;surface.add(contents);
  const hCard=row===0?.18:.15,hObject=row===0?.20:.145;
  const c=card(contents,s,art,hCard);appliedObject(contents,s,art,hObject);stickerBox(contents,s,art);
  frame.userData.testSizeMm={module:[660,285],cardHeight:hCard*1000,objectHeight:hObject*1000,frontWedgeRise:Math.round(rise*1000)};
  frame.updateMatrixWorld(true);
  const start=c.localToWorld(new THREE.Vector3(0,.005,.003));
  const end=start.clone().add(new THREE.Vector3(0,hCard+.035,0));
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),new THREE.LineDashedMaterial({color:'#587340',dashSize:.009,gapSize:.006,transparent:true,opacity:.8,depthTest:false}));line.name='gravity_vertical_reference';line.computeLineDistances();guides.add(line);
  const label=moduleLabel(String(count).padStart(2,'0'));label.position.copy(frame.localToWorld(new THREE.Vector3(0,backY-.015,backZ+.32)));labels.add(label);modules.push(frame);
 }
 guides.visible=false;labels.visible=false;return {root,modules,guides,labels};
}
