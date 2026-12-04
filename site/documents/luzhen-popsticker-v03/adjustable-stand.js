import * as THREE from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

// Video-based visual proxy, not a measured product model. Dimensions are metres.
export const STAND_SPEC=Object.freeze({baseWidth:.110,baseDepth:.135,plateWidth:.105,plateHeight:.130,armLength:.090,armAngle:-20*Math.PI/180});
const clear=new THREE.MeshPhysicalMaterial({color:'#e6f0ef',roughness:.12,transparent:true,opacity:.35,depthWrite:false});
const white=new THREE.MeshStandardMaterial({color:'#f5f4ed',roughness:.34});
const metal=new THREE.MeshStandardMaterial({color:'#b0aaa0',metalness:.75,roughness:.25});
const silicone=new THREE.MeshStandardMaterial({color:'#e8e6db',transparent:true,opacity:.75,roughness:.8});
function block(parent,name,w,h,d,x,y,z,material=clear){
 const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.002,w/5,h/5,d/5)),material);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function shaft(parent,name,x,y,z,length,r,material=metal){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,20),material);m.name=name;m.rotation.z=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
function knob(parent,x,y,z){
 const shape=new THREE.Shape();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,r=.0105*(1+.13*Math.cos(3*a));const xx=r*Math.cos(a),yy=r*Math.sin(a);if(!i)shape.moveTo(xx,yy);else shape.lineTo(xx,yy);}shape.closePath();
 const hole=new THREE.Path();hole.absarc(0,0,.0036,0,Math.PI*2,true);shape.holes.push(hole);
 const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.005,bevelEnabled:true,bevelSize:.0005,bevelThickness:.0005,bevelSegments:2,curveSegments:16}),white);m.name='white_hand_tightening_knob';m.rotation.y=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;parent.add(m);
}
export function createAdjustableStand(payload,{kind,pitch,lean}){
 const root=new THREE.Group();root.name=kind+'_adjustable_stand';root.userData={kind,visualProxy:true,baseWidthMm:110,baseDepthMm:135};
 for(const x of [-.043,.043])for(const z of [.015,.120]){
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.002,16),silicone);pad.name='silicone_base_pad';pad.position.set(x,.001,z);root.add(pad);
 }
 block(root,'transparent_base',.110,.005,.135,0,.0045,.0675);
 for(const x of [-.025,.025])block(root,'lower_hinge_ear',.007,.018,.024,x,.014,.028);
 shaft(root,'lower_hinge_axle',0,.018,.028,.070,.004);for(const x of [-.039,.034])knob(root,x,.018,.028);
 const arm=new THREE.Group();arm.name='lower_joint_pivot';arm.position.set(0,.018,.028);arm.rotation.x=STAND_SPEC.armAngle;root.add(arm);
 block(arm,'transparent_support_arm',.030,.090,.009,0,.045,0);
 shaft(arm,'upper_hinge_axle',0,.090,0,.066,.004);for(const x of [-.037,.032])knob(arm,x,.090,0);
 const tray=new THREE.Group();tray.name='upper_joint_pivot';tray.position.y=.090;arm.add(tray);
 const plateBottom=-.050;
 block(tray,'transparent_back_plate',.105,.130,.004,0,.015,0);
 for(const x of [-.033,.033]){
  block(tray,'lower_support_prong',.018,.004,.052,x,plateBottom+.002,.025);
  block(tray,'front_retaining_lip',.018,.016,.004,x,plateBottom+.009,.050);
 }
 // Replace the old fixed tabletop foot; the actual product pixels stay unchanged.
 for(const name of ['clear_card_base','sample_support_foot']){const foot=payload.getObjectByName(name);if(foot)foot.parent.remove(foot);}
 payload.position.set(0,plateBottom-.003,kind==='bag'?.038:.005);payload.userData.standPayload=true;tray.add(payload);
 function setLean(value){
  // Shelf + lower hinge + upper hinge = requested rearward angle in world space.
  tray.rotation.x=-pitch-value-STAND_SPEC.armAngle;root.userData.rearLeanDegrees=value*180/Math.PI;root.updateMatrixWorld(true);
 }
 setLean(lean);return {root,payload,tray,kind,setLean};
}
