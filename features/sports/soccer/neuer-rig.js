function makeNeuer(T){
 const root=new T.Group(),V=(...args)=>new T.Vector3(...args)
 const decode=text=>Uint8Array.from(atob(text),char=>char.charCodeAt(0))
 const bones=new Map()
 for(const [name,parent,head,tail] of neuerBody.bones){
  const bone=new T.Bone()
  bone.name=name
  const origin=V(...head),direction=V(...tail).sub(origin)
  const parentBone=bones.get(parent)
  bone.position.copy(origin)
  if(parentBone){
   bone.position.sub(parentBone.origin)
   parentBone.bone.add(bone)
  }else root.add(bone)
  bones.set(name,{bone,origin,length:direction.length(),direction:direction.normalize()})
 }
 const [vertices,colors,joints,weights,faces]=neuerBody.geometry.map(decode)
 const points=new T.InterleavedBuffer(Float32Array.from(new Int16Array(vertices.buffer),
  (value,index)=>value/32767*(index%6<3?neuerBody.positionScale:1)),6)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.InterleavedBufferAttribute(points,3,0))
 geometry.setAttribute('normal',new T.InterleavedBufferAttribute(points,3,3))
 geometry.setAttribute('color',new T.BufferAttribute(colors,3,true))
 geometry.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
 geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
 geometry.setIndex(new T.BufferAttribute(new Uint32Array(faces.buffer),1))
 const body=new T.SkinnedMesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.86}))
 body.frustumCulled=false
 root.add(body)
 root.updateMatrixWorld(true)
 body.bind(new T.Skeleton([...bones.values()].map(({bone})=>bone)))

 const head=bones.get('head')
 for(const [color,segments] of neuerBody.hair){
  const hairGeometry=new T.BufferGeometry()
  const coordinates=Float32Array.from(new Int16Array(decode(segments).buffer),
   value=>value*neuerBody.positionScale/32767)
  hairGeometry.setAttribute('position',new T.BufferAttribute(coordinates,3))
  const part=new T.LineSegments(hairGeometry,new T.LineBasicMaterial({color:new T.Color(...color)}))
  part.position.copy(head.origin).negate()
  head.bone.add(part)
 }

 const scratch=V(),worldRotation=new T.Quaternion(),parentRotation=new T.Quaternion(),rootRotation=new T.Quaternion()
 const start=V(),joint=V(),end=V(),axis=V(),bend=V(),kneePole=V(0,0,1),elbowPole=V()
 const chest=bones.get('chest').bone
 function aim(segment,direction){
  worldRotation.setFromUnitVectors(segment.direction,direction.normalize()).premultiply(rootRotation)
  segment.bone.parent.getWorldQuaternion(parentRotation)
  segment.bone.quaternion.copy(parentRotation.invert()).multiply(worldRotation)
 }
 function solve(upper,lower,target,pole){
  upper.bone.getWorldPosition(start)
  root.worldToLocal(start)
  axis.subVectors(target,start)
  const distance=T.MathUtils.clamp(axis.length(),Math.abs(upper.length-lower.length)+.001,upper.length+lower.length-.001)
  axis.normalize()
  const along=(upper.length**2-lower.length**2+distance**2)/(2*distance)
  const height=Math.sqrt(Math.max(0,upper.length**2-along**2))
  bend.copy(pole).addScaledVector(axis,-pole.dot(axis)).normalize()
  joint.copy(start).addScaledVector(axis,along).addScaledVector(bend,height)
  end.copy(start).addScaledVector(axis,distance)
  aim(upper,scratch.subVectors(joint,start))
  aim(lower,scratch.subVectors(end,joint))
 }
 const target=V(),bootRotation=new T.Quaternion(),euler=new T.Euler()
 const pelvis=bones.get('pelvis').bone,pelvisRest=pelvis.position.clone()
 const {frames:walkFrames}=neuerWalk
 const limbs=[[-1,'R'],[1,'L']].map(([side,name])=>({side,
  upper:bones.get('upper_arm.'+name),lower:bones.get('forearm.'+name),hand:bones.get('hand.'+name),
  thigh:bones.get('thigh.'+name),shin:bones.get('shin.'+name),foot:bones.get('foot.'+name)}))
 const ankleRest=bones.get('foot.L').origin.y
 return {root,scale:1,ankleHeight:ankleRest+.905,pose(phase,dive,side,high,walkBlend=1,plantFoot){
  const blend=phase===null?0:walkBlend
  const sample=((phase??0)/(2*Math.PI)%1+1)%1*walkFrames.length
  const frame=Math.floor(sample)
  const a=walkFrames[frame],b=walkFrames[(frame+1)%walkFrames.length]
  const motion=i=>T.MathUtils.lerp(a[i],b[i],sample-frame)
  const mix=(ready,walk)=>T.MathUtils.lerp(ready,walk,blend)
  const reach=side===0&&!high?-.29:1.06
  pelvis.position.copy(pelvisRest)
  pelvis.position.x+=motion(0)*blend
  pelvis.position.y+=motion(1)*blend
  chest.rotation.set(mix(.065,motion(2))-.10*dive,motion(3)*blend,motion(4)*blend-side*.13*dive)
  head.bone.rotation.set(-chest.rotation.x*.7,-chest.rotation.y*.8,-chest.rotation.z*.55)
  root.getWorldQuaternion(rootRotation)
  for(const {side:s,upper,lower,hand,thigh,shin,foot} of limbs){
   const ankle=s===-1?5:10,wrist=s===-1?15:18
   target.set(mix(s*.235,motion(ankle)+s*.03)-s*.044*dive,
    ankleRest+(motion(ankle+1)+.813)*.88*blend+(side===s?.17*dive:0),
    mix(.035,motion(ankle+2))-.06*dive)
   const contact=s===-1?.53:.065
   const contactFrame=walkFrames[Math.round(contact*walkFrames.length)]
   const lock=plantFoot&&blend>0
    ? plantFoot(target,contact,contactFrame[ankle]+s*.03,contactFrame[ankle+2],blend)
    : 0
   solve(thigh,shin,target,kneePole)
   euler.set(motion(ankle+3)*blend*(1-lock),mix(s*.11,motion(ankle+4)),0)
   bootRotation.setFromEuler(euler).premultiply(rootRotation)
   foot.bone.parent.getWorldQuaternion(parentRotation)
   foot.bone.quaternion.copy(parentRotation.invert()).multiply(bootRotation)
   const extension=side===0||side===s?dive:dive*.76
   target.set(mix(s*.36,motion(wrist)+s*.025)+s*.08*extension,
    mix(.12,motion(wrist+1)-.075)+(reach-.12)*extension,mix(.28,motion(wrist+2))-.08*extension)
   elbowPole.set(s*mix(1,.27),.06,mix(-.36,-1))
   solve(upper,lower,target,elbowPole)
   aim(hand,scratch.subVectors(end,joint))
  }
 }}
}
