import * as THREE from 'three';

// Original pixels from the user's dimensioned preview. No lettering is recreated.
export const MATERIAL_SPEC={
 status:'用户物料初稿；上柜比例预览，非印刷稿',
 hangingMm:[436,313],headerHeightMm:83,headerWidthEstimateMm:665,
 passionMm:[505,64],socialMm:[247,52],fashionMm:[458,65],shelfStripMm:[1500,69],
 authority:'尺寸图明确标注；横条宽度665mm、安装高度及背面未标注，按效果图估位',
};
const CUTS={
 hangingLeft:[263,91,465,335],hangingRight:[992,91,468,335],
 headerLeft:[141,440,709,90],headerRight:[877,440,708,90],
 passion:[198,657,540,69],social:[762,663,267,60],fashion:[1051,657,492,70],
 shelfStrip:[69,910,1601,74],
};
function cropTexture(image,rect,removeGuideRed=true){
 const [x,y,w,h]=rect,c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');cx.drawImage(image,x,y,w,h,0,0,w,h);
 const d=cx.getImageData(0,0,w,h),v=d.data,seen=new Uint8Array(w*h),q=[];
 for(let xx=0;xx<w;xx++)q.push(xx,(h-1)*w+xx);for(let yy=0;yy<h;yy++)q.push(yy*w,yy*w+w-1);
 const guide=(r,g,b)=>removeGuideRed&&r>125&&g<80&&b<75;
 // Remove only exterior connected diagram background; black logo text inside remains intact.
 for(let i=0;i<q.length;i++){
  const k=q[i];if(seen[k])continue;seen[k]=1;const p=k*4,r=v[p],g=v[p+1],b=v[p+2],max=Math.max(r,g,b),min=Math.min(r,g,b);
  if(!((max-min<35&&max<220)||guide(r,g,b)))continue;
  v[p+3]=0;const xx=k%w,yy=Math.floor(k/w);if(xx)q.push(k-1);if(xx<w-1)q.push(k+1);if(yy)q.push(k-w);if(yy<h-1)q.push(k+w);
 }
 for(let p=0;p<v.length;p+=4)if(guide(v[p],v[p+1],v[p+2]))v[p+3]=0;
 cx.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const back=document.createElement('canvas');back.width=w;back.height=h;const bx=back.getContext('2d'),bd=bx.createImageData(w,h);for(let p=0;p<v.length;p+=4){bd.data[p]=bd.data[p+1]=bd.data[p+2]=255;bd.data[p+3]=v[p+3];}bx.putImageData(bd,0,0);const bt=new THREE.CanvasTexture(back);bt.colorSpace=THREE.SRGBColorSpace;
 return {front:t,back:bt};
}
export async function loadBrandMaterials(){
 const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('物料尺寸图载入失败'));im.src='reference/materials-dimensions-20261205.jpg';});
 return Object.fromEntries(Object.entries(CUTS).map(([id,rect])=>[id,cropTexture(image,rect,id!=='social')]));
}
function plaque(parent,art,id,w,h,x,y,z,{back=false}={}){
 const g=new THREE.Group();g.name='material_'+id;g.position.set(x,y,z);g.userData={materialId:id,widthMm:w*1000,heightMm:h*1000,status:'物料初稿预览'};parent.add(g);
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:art[id].front,transparent:true,alphaTest:.12,toneMapped:false,side:THREE.FrontSide}));mesh.name=id+'_original_artwork';mesh.castShadow=true;g.add(mesh);
 if(back){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:art[id].back,color:'#ee7019',transparent:true,alphaTest:.12,toneMapped:false}));m.name=id+'_unprovided_back_placeholder';m.rotation.y=Math.PI;m.position.z=-.003;g.add(m);}
 return g;
}
function cord(parent,x){
 const a=new THREE.Vector3(x,1.5875,0),b=new THREE.Vector3(x,1.550,.028),delta=b.clone().sub(a);
 const m=new THREE.Mesh(new THREE.CylinderGeometry(.0015,.0015,delta.length(),10),new THREE.MeshStandardMaterial({color:'#654332',roughness:.9}));m.name='hanging_cord_position_proxy';m.position.copy(a.add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());parent.add(m);
}
export function createBrandMaterials(art,pitch){
 const root=new THREE.Group();root.name='user_materials_draft';root.userData={...MATERIAL_SPEC,frontOnly:true};const pieces=[];
 for(const [id,x] of [['hangingLeft',-.345],['hangingRight',.345]]){
  pieces.push(plaque(root,art,id,.436,.313,x,1.4085,.026,{back:true}));cord(root,x-.090);cord(root,x+.090);
 }
 for(const [id,x] of [['headerLeft',-.345],['headerRight',.345]])pieces.push(plaque(root,art,id,.665,.083,x,1.1915,.029));
 const upper=1.15-.35*Math.tan(pitch)+.024;
 pieces.push(plaque(root,art,'passion',.505,.064,-.375,upper,.363));
 pieces.push(plaque(root,art,'social',.247,.052,.025,upper,.364));
 pieces.push(plaque(root,art,'fashion',.458,.065,.401,upper,.363));
 pieces.push(plaque(root,art,'shelfStrip',1.500,.069,0,.90-.40*Math.tan(pitch)+.017,.414));
 return {root,pieces};
}
