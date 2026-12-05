import * as THREE from 'three';
import {createAdjustableStand} from './adjustable-stand.js?v=adjustable-20261204';

const clear=new THREE.MeshPhysicalMaterial({color:'#eef2ec',transparent:true,opacity:.30,roughness:.18,depthWrite:false});
const white=new THREE.MeshStandardMaterial({color:'#eeeae4',roughness:.8});
const supportGreen=new THREE.MeshBasicMaterial({color:'#268d55',depthTest:false,depthWrite:false,transparent:true,opacity:1});
function block(parent,name,w,h,d,x,y,z,mat=clear){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}

async function packTexture(loader,image){
 const raw=await loader.loadAsync(image),im=raw.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const cx=c.getContext('2d');cx.drawImage(im,0,0);const d=cx.getImageData(0,0,c.width,c.height),v=d.data,bg=[v[0],v[1],v[2]],black=Math.max(...bg)<50,seen=new Uint8Array(c.width*c.height),queue=[];
 for(let x=0;x<c.width;x++)queue.push(x,(c.height-1)*c.width+x);for(let y=0;y<c.height;y++)queue.push(y*c.width,y*c.width+c.width-1);
 for(let i=0;i<queue.length;i++){const k=queue[i];if(seen[k])continue;seen[k]=1;const p=k*4,match=black?Math.max(v[p],v[p+1],v[p+2])<35:Math.max(Math.abs(v[p]-bg[0]),Math.abs(v[p+1]-bg[1]),Math.abs(v[p+2]-bg[2]))<18;if(!match)continue;v[p+3]=0;const x=k%c.width,y=Math.floor(k/c.width);if(x)queue.push(k-1);if(x<c.width-1)queue.push(k+1);if(y)queue.push(k-c.width);if(y<c.height-1)queue.push(k+c.width);}
 cx.putImageData(d,0,0);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;raw.dispose();return map;
}
export async function loadMappedArt(){
 const response=await fetch('assortment/mapped-layout.json?v=single-row-stop-20261205');if(!response.ok)throw Error('单排分层资料载入失败');const spec=await response.json(),loader=new THREE.TextureLoader(),packs={},carriers={};
 await Promise.all([...spec.items.map(async q=>{packs[q.sku]=await packTexture(loader,q.image);}),...spec.carriers.map(async q=>{const t=await loader.loadAsync(q.image);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;carriers[q.key]=t;})]);return {spec,packs,carriers};
}
function imagePayload(map,maxW,maxH,{depth=.0015,color='#eeeae4'}={}){
 const g=new THREE.Group(),ratio=map.image.width/map.image.height,w=Math.min(maxW,maxH*ratio),h=w/ratio;
 // Original image proportions are preserved inside the user's position envelope.
 if(depth>.002)block(g,'approximate_peripheral_volume',w,h,depth,0,.005+h/2,-depth/2,new THREE.MeshStandardMaterial({color,roughness:.7}));
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.10,side:THREE.DoubleSide,toneMapped:false}));m.name='original_product_front';m.position.set(0,.005+h/2,.0005);m.castShadow=true;g.add(m);g.userData={widthMm:w*1000,heightMm:h*1000,depthEstimateMm:depth*1000,sourcePhoto:true};return g;
}
function verticesInFrame(mesh,frame){mesh.updateWorldMatrix(true,false);frame.updateWorldMatrix(true,false);const a=mesh.geometry.attributes.position,pts=[];for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i);mesh.localToWorld(v);frame.worldToLocal(v);pts.push(v);}return pts;}
function stopBaseAtExistingLip(stand,slope,face,height,projection,pitch){
 const lipInnerZ=projection-.003-.0075,base=stand.root.getObjectByName('transparent_base');
 let pts=verticesInFrame(base,face),maxZ=Math.max(...pts.map(v=>v.z));stand.root.position.z-=(maxZ-lipInnerZ)/Math.cos(pitch);stand.root.updateWorldMatrix(true,true);
 pts=verticesInFrame(base,face);maxZ=Math.max(...pts.map(v=>v.z));const minY=Math.min(...pts.map(v=>v.y)),maxY=Math.max(...pts.map(v=>v.y)),lipMinY=-projection*Math.tan(pitch)+.001,lipMaxY=lipMinY+.032;
 const contactX=(Math.min(...pts.map(v=>v.x))+Math.max(...pts.map(v=>v.x)))/2,frontPoints=pts.filter(v=>maxZ-v.z<.00005),contactY=frontPoints.reduce((a,v)=>a+v.y,0)/frontPoints.length;
 const contact=new THREE.Vector3(contactX,contactY,lipInnerZ);face.localToWorld(contact);
 const footMeshes=stand.root.children.filter(q=>q.name==='silicone_base_pad'),footY=Math.min(...footMeshes.flatMap(q=>verticesInFrame(q,slope).map(v=>v.y))),front=stand.payload.getObjectByName('original_product_front'),bottomY=Math.min(...verticesInFrame(front,stand.tray).map(v=>v.y)),prong=stand.root.getObjectByName('lower_support_prong'),prongY=Math.max(...verticesInFrame(prong,stand.tray).map(v=>v.y));
 stand.root.userData.support={baseFrontStop:'existing_wood_front_lip',baseStopGapMm:(lipInnerZ-maxZ)*1000,verticalOverlapMm:Math.max(0,Math.min(maxY,lipMaxY)-Math.max(minY,lipMinY))*1000,stopHeightMarginMm:Math.min(contactY-lipMinY,lipMaxY-contactY)*1000,padBottomShelfLocalMm:(footY-.0075)*1000,prongBottomGapMm:(bottomY-prongY)*1000,gravityRetention:'mechanical stop at base and payload prongs; friction not assumed',stabilityTested:false};return contact;
}
function stockTray(parent,map,x,side){
 const f=new THREE.Group();f.position.set(x,.520,side*.335);if(side<0)f.rotation.y=Math.PI;parent.add(f);
 block(f,'stock_floor',.155,.003,.14,0,.0015,0);for(const xx of [-.077,.077])block(f,'stock_side',.002,.055,.14,xx,.029,0);block(f,'stock_front_stop',.155,.025,.002,0,.015,.071);block(f,'stock_back',.155,.075,.002,0,.040,-.071);
 const h=.147*map.image.height/map.image.width;
 for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.147,h),new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.1,side:THREE.DoubleSide,toneMapped:false}));m.position.set(0,.004+h/2,.052-i*.022);f.add(m);}f.userData={stockOnly:true,quantityIsIllustrative:true};return f;
}
export function createMappedDisplay(art,pitch,{posterLean=5*Math.PI/180,bagLean=8*Math.PI/180}={}){
 const root=new THREE.Group();root.name='single_row_user_mapped_display';const modules=[],stands=[],guides=new THREE.Group(),labels=new THREE.Group(),inventory=new THREE.Group(),upperItems=[],lowerItems=[];root.add(guides,labels,inventory);guides.name='base_stop_contact_markers';inventory.name='lowest_flat_inventory';let id=0;
 const carrierByKey=Object.fromEntries(art.spec.carriers.map(q=>[q.key,q])),packBySku=Object.fromEntries(art.spec.items.map(q=>[q.sku,q]));
 for(const side of [1,-1]){
  for(const category of ['popsticker','peripheral']){
   const height=category==='popsticker'?1.15:.90,projection=category==='popsticker'?.35:.40,face=new THREE.Group();face.position.y=height;face.rotation.y=side<0?Math.PI:0;root.add(face);const slope=new THREE.Group();slope.rotation.x=pitch;face.add(slope);
   const order=category==='popsticker'?art.spec.upperOrder:art.spec.lowerOrder;
   for(let i=0;i<order.length;i++){
    const key=order[i],isPop=category==='popsticker',q=isPop?packBySku[key]:carrierByKey[key],g=new THREE.Group(),module=++id;
    const x=isPop?(i-4)*.162:(i<5?-.667+i*.128:.155+(i-5)*.128);slope.add(g);g.position.x=x;g.name=category+'_slot_'+side+'_'+(i+1);g.userData={module,side,category,slot:i+1,sku:isPop?key:q.sku,setName:q.name,positionEnvelopeMm:isPop?[147,105]:[110,150],dimensionStatus:isPop?'用户图示包装尺寸':'按用户图框试摆；周边实物尺寸未提供'};
    const depth=isPop?.0015:(key==='purple'||key==='yellow'?.025:key.startsWith('card')?.004:.012),colors={purple:'#9a87cc',yellow:'#e9c51b',passport:'#9d4c32',denim:'#243958','card-purple':'#b3a9cf','card-brown':'#8e5b35'},payload=imagePayload(isPop?art.packs[key]:art.carriers[key],isPop?.147:.110,isPop?.105:.150,{depth,color:colors[key]});
    const stand=createAdjustableStand(payload,{kind:isPop?'poster':'bag',pitch,lean:isPop?posterLean:bagLean});stand.payload.position.y=-.051;stand.payload.position.z=depth+.002;stand.root.position.set(0,.0075,.20);g.add(stand.root);
    // The group supplies the transverse position; all stop measurements are in the full face frame.
    const contact=stopBaseAtExistingLip(stand,slope,face,height,projection,pitch);stand.root.userData.module=module;stand.root.userData.category=category;stands.push(stand);
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.0045,10,8),supportGreen);marker.position.copy(contact);marker.renderOrder=100;marker.userData={module,side,category};guides.add(marker);
    g.userData.support=stand.root.userData.support;modules.push(g);(isPop?upperItems:lowerItems).push(g);
   }
  }
  art.spec.upperOrder.forEach((sku,i)=>stockTray(inventory,art.packs[sku],(i-4)*.162,side));
 }
 guides.visible=false;root.userData={layout:'按用户黄色/蓝色图：上层单排9个POP位，下层单排10个周边位，库存位于最下层',upperPerFace:9,peripheralsPerFace:10,peripheralCenterGapMm:200,support:'base toe at existing front lip; payload bottom supported by retaining prongs',frictionAssumed:false,tippingAndJointHoldingTested:false};
 return {root,modules,stands,guides,labels,inventory,upperItems,lowerItems,middle:{root,items:lowerItems}};
}
