import * as THREE from 'three';

export async function loadMiddleSelectionArt(){
 const response=await fetch('assortment/middle-selection.json?v=middle-dense-20261205');if(!response.ok)throw Error('中层选款资料载入失败');const spec=await response.json();
 const loader=new THREE.TextureLoader(),textures={};
 await Promise.all(spec.items.map(async item=>{
  const raw=await loader.loadAsync(item.image),im=raw.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const cx=c.getContext('2d');cx.drawImage(im,0,0);const d=cx.getImageData(0,0,c.width,c.height),v=d.data;
  // Flood only the connected corner background. The original outline and interior art stay intact.
  const bg=[v[0],v[1],v[2]],black=Math.max(...bg)<50,seen=new Uint8Array(c.width*c.height),queue=[];
  for(let x=0;x<c.width;x++)queue.push(x,(c.height-1)*c.width+x);for(let y=0;y<c.height;y++)queue.push(y*c.width,y*c.width+c.width-1);
  for(let i=0;i<queue.length;i++){
   const k=queue[i];if(seen[k])continue;seen[k]=1;const p=k*4,match=black?Math.max(v[p],v[p+1],v[p+2])<35:Math.max(Math.abs(v[p]-bg[0]),Math.abs(v[p+1]-bg[1]),Math.abs(v[p+2]-bg[2]))<18;
   if(!match)continue;v[p+3]=0;const x=k%c.width,y=Math.floor(k/c.width);if(x)queue.push(k-1);if(x<c.width-1)queue.push(k+1);if(y)queue.push(k-c.width);if(y<c.height-1)queue.push(k+c.width);
  }
  cx.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;textures[item.sku]=t;raw.dispose();
 }));return {spec,textures};
}

export function createMiddleSelection(art,pitch){
 const root=new THREE.Group();root.name='middle_full_selection';const items=[];
 for(const side of [1,-1]){
  const face=new THREE.Group();face.name='middle_selection_face_'+side;face.position.y=.90;root.add(face);
  // Use a nested side frame so shelf-local placement is the same on both faces.
  face.rotation.set(0,side<0?Math.PI:0,0);const slope=new THREE.Group();slope.rotation.x=pitch;face.add(slope);
  const six=art.spec.items.filter(q=>q.face===side),order=[...six,six[0],six[1]];
  for(let row=0;row<2;row++)for(let col=0;col<8;col++){
   const item=order[col],map=art.textures[item.sku],h=.147*map.image.height/map.image.width,g=new THREE.Group();
   g.name='middle_sample_'+side+'_'+row+'_'+col;g.position.set((col-3.5)*.177,.012,row===0?.115:.292);g.userData={sku:item.sku,setName:item.name,side,row:row+1,column:col+1,displayFacing:true,isFocusSample:side===1&&row===1&&col===0};slope.add(g);
   const pack=new THREE.Mesh(new THREE.PlaneGeometry(.147,h),new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.10,side:THREE.DoubleSide,toneMapped:false}));pack.name='single_layer_original_sticker_sample';pack.rotation.x=-Math.PI/2;pack.castShadow=true;g.add(pack);items.push(g);
  }
 }
 root.userData={layer:'中层连续选款面',columnsPerFace:8,rowsPerFace:2,displayFacings:32,uniqueDesigns:12,inventory:false,packWidthMm:147,pitchMm:177};return {root,items};
}
