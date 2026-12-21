// Uniforms and builds follow the seven supplied roster references.
const playerLooks = [
 // surname, number, height (m), build, complexion, kit, lettering, piping
 ['OLAJUWON',34,2.13,1.01,0x75422d,0xc91326,0xffffff,0xffbd37],
 ['MALONE',2,2.08,1.08,0x693b2d,0xfafafa,0x183785,0xd91a31],
 ['HARDEN',13,1.96,1.09,0x874d33,0xcc1125,0xffffff,0xeeeeee],
 ['DREXLER',22,2.01,1,0x95543a,0xf6f0df,0xc01828,0xeaad28],
 ['MCGRADY',1,2.03,.96,0x70402f,0xb50920,0xffffff,0xbec4d1],
 ['YAO',11,2.29,1.04,0xe4a477,0xfffaf1,0xc31224,0xf2ae2e],
 ['MURPHY',23,1.75,.94,0x683727,0x18171c,0xffffff,0xf33536]
]

function createHooper(T,index){
 const [name,number,height,build,tone,kit,ink,trim]=playerLooks[index]
 const root=new T.Group()
 const scale=height/2
 root.scale.setScalar(scale)
 const material=color=>new T.MeshStandardMaterial({color,roughness:.82})
 const skin=new T.MeshStandardMaterial({color:tone,roughness:.66})
 const cloth=material(kit),stripe=material(trim),hair=material(0x140f10)
 const white=material(0xf7f5eb),black=material(0x17151d),red=material(0xc41128)
 const sphere=new T.SphereGeometry(1,20,14)
 function part(geo,mat,x=0,y=0,z=0){
  const mesh=new T.Mesh(geo,mat)
  root.add(mesh);mesh.position.set(x,y,z)
  return mesh
 }
 function oval(mat,x,y,z,w,h,d){
  const o=part(sphere,mat,x,y,z)
  o.scale.set(w,h,d)
  return o
 }
 function band(mat,y,w,h,d){
  const o=part(new T.CylinderGeometry(w,w,h,36),mat,0,y)
  o.scale.z=d/w
 }
 // Wrap type around a tapered jersey. The front seam lies on the side.
 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=768
 const c=canvas.getContext('2d')
 const css=n=>'#'+n.toString(16).padStart(6,'0')
 c.fillStyle=css(kit);c.fillRect(0,0,1536,768)
 c.fillStyle=css(trim)
 for(const x of [0,768,1536])c.fillRect(x-14,0,28,768)
 paintKitFabric(c,1536,768)
 c.textAlign='center';c.fillStyle=css(ink)
 for(const x of [384,1152]){
  c.font='900 82px Arial'
  c.fillText(x===384?(index===1?'PHILA':'ROCKETS'):name,x,235,480)
  c.font='900 290px Arial'
  c.fillText(number,x,526,345)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const jersey=new T.MeshStandardMaterial({map,roughness:.92})
 const profile=[[.176,1.02],[.19,1.07],[.17,1.17],[.19,1.34],[.232,1.49],[.228,1.58],[.188,1.635],[.105,1.655]]
 const torso=part(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),48,-Math.PI/2),jersey)
 torso.scale.set(build,1,.7)
 const uv=torso.geometry.attributes.uv
 const coords=torso.geometry.attributes.position
 for(let i=0;i<uv.count;i++)uv.setY(i,(coords.getY(i)-1.02)/.635)
 oval(cloth,0,1.007,0,.197*build,.12,.145)
 band(index===5?red:cloth,1.06,.188*build,.052,.13)
 band(stripe,1.078,.19*build,.009,.133)
 oval(skin,0,1.692,0,.083,.125,.08)
 band(stripe,1.65,.115,.018,.091)
 const [width,jaw,depth,brow,noseWidth,eyeSpacing,hairline]=[
  [.118,.02,.130,.005,.024,.4,[.96,.006,.1]],
  [.126,-.07,.137,.004,.023,.42,[.83,.009,-.2]],
  [.124,-.08,.134,.006,.024,.37,[1.04,.027,.4]],
  [.116,.04,.133,.003,.021,.41,null],
  [.117,.07,.126,.005,.022,.37,[.92,.005,.34]],
  [.128,-.1,.126,.005,.019,.43,[1.10,.022,-1.3]],
  [.113,.04,.132,.004,.022,.41,[.84,.007,.1]]
 ][index]
 addPlayerFace(T,root,skin,hair,{y:1.84,width,jaw,depth,brow,noseWidth,eyeSpacing,hairline})
 if(index===2){
  oval(hair,0,1.731,.083,.106,.106,.097)
  oval(hair,0,1.787,.143,.056,.012,.016)
 }else if(index===1||index===4)oval(hair,0,1.706,.101,.054,.029,.036)
 if(index===1){
  for(const s of [-1,1])part(new T.TorusGeometry(.04,.006,6,24),white,s*.046,1.85,.147)
 }
 const V=(...args)=>new T.Vector3(...args)
 const up=V(0,1,0)
 const legsInBlack=index===2
 const shoe=index===4||index===6?black:index===2?red:white
 const arms=[-1,1].map(s=>{
  const hip=V(s*.107,1,0),ankle=V(),knee=V()
  const shoulder=V(s*.232*build,1.555,0),elbow=V(),palm=V()
  const joints=[]
  // Mesh segments share joint coordinates, including the cuffs and socks.
  function segment(a,b,mat,r1,r2,lo=0,hi=1){
   const geo=mat===skin&&lo===0&&hi===1?athleteLimb(T,r1,r2,1.07):new T.CylinderGeometry(r2,r1,1,18)
   const obj=part(geo,mat)
   const delta=V()
   joints.push(()=>{
    obj.position.lerpVectors(a,b,(lo+hi)/2)
    delta.subVectors(b,a)
    obj.scale.y=delta.length()*(hi-lo)
    obj.quaternion.setFromUnitVectors(up,delta.normalize())
   })
  }
  function joint(point,mat,w,h,d){
   const o=oval(mat,0,0,0,w,h,d)
   joints.push(()=>o.position.copy(point))
   return o
  }
  joint(shoulder,skin,.081,.077,.086)
  segment(shoulder,elbow,skin,.086,.059)
  joint(elbow,skin,.06,.059,.06)
  segment(elbow,palm,skin,.064,.038)
  const hand=joint(palm,skin,.043,.092,.047)
  if(index===0||index===3||index===6)segment(elbow,palm,white,.049,.048,.74,.88)
  if(index===0&&s===1)segment(shoulder,elbow,red,.078,.071,.54,.84)
  if(index===1&&s===-1)segment(elbow,palm,red,.053,.05,.68,.86)
  if(index===4&&s===1)segment(shoulder,elbow,white,.072,.069,.77,.95)
  segment(hip,knee,legsInBlack?black:skin,.099,.076)
  const hem=[.8,.64,.85,.69,.88,.7,.62][index]
  segment(hip,knee,cloth,.109,.122,0,hem)
  segment(hip,knee,stripe,.123,.123,hem-.045,hem)
  joint(knee,legsInBlack?black:index===0?red:skin,.079,.082,.08)
  segment(knee,ankle,legsInBlack?black:skin,.077,.043)
  segment(knee,ankle,index===1?red:index===4||index===6?black:white,.061,.052,index===1?.21:.62,1)
  if(index===4&&s===1)segment(knee,ankle,white,.08,.079,.06,.13)
  const sneaker=oval(shoe,0,0,0,.078,.067,.154)
  const sole=oval(index===4?red:white,0,0,0,.08,.028,.162)
  const laces=[0,1,2].map(()=>oval(white,0,0,0,.032,.003,.006))
  return (phase,lift,bend,follow)=>{
   const running=phase!==null
   const stride=running?s*Math.sin(phase):0
   const step=running?Math.max(0,s*Math.cos(phase)):0
   ankle.set(s*.139,.095+bend+.24*step-(running?.04*Math.abs(Math.sin(phase))/scale:0),.32*stride+s*.035)
   knee.set(s*.129,.548+bend*.5+.11*step,.085+.19*stride+1.17*bend)
   sneaker.position.copy(ankle);sneaker.position.y-=.027;sneaker.position.z+=.063
   sole.position.copy(ankle);sole.position.y-=.068;sole.position.z+=.063
   laces.forEach((lace,i)=>lace.position.set(ankle.x,ankle.y+.039-i*.003,ankle.z+.066+i*.023))
   if(running){
    elbow.set(s*.29,1.24,-.185*stride)
    palm.set(s*.256,1.063,.22-.36*stride)
   }else{
    palm.set(s*.102,1.51+.707*lift-.124*follow,.426-.119*lift+.112*follow)
    // Bend the elbow outwards and towards the hoop as the ball rises.
    const axis=palm.clone().sub(shoulder)
    const flex=Math.sqrt(Math.max(0,.373**2-axis.lengthSq()/4))
    axis.normalize()
    const normal=V(s*.39,-1,1)
    normal.addScaledVector(axis,-normal.dot(axis)).normalize()
    elbow.lerpVectors(shoulder,palm,.5).addScaledVector(normal,flex)
   }
   hand.rotation.x=running?-.6:.28+follow*1.27
   joints.forEach(fn=>fn())
  }
 })
 return {root,pose(phase,lift,bend,follow){
  arms.forEach(fn=>fn(phase,lift,bend,follow))
  return root.localToWorld(V(0,1.59+.704*lift,.49-.118*lift))
 }}
}

