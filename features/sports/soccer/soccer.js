// Walkout lights follow the sloped centreline of the right-hand passage.
function walkoutEffects(T,scene,panel){
 const group=new T.Group()
 scene.add(group)
 group.position.x=2.7
 group.matrixAutoUpdate=false
 group.updateMatrix()
 group.matrix.elements[8]=-.44
 const gold=0xffda79,ice=0x80dbff
 const gates=[]
 for(let i=0;i<7;i++){
  const z=-3.5*i-.5,frame=new T.Group()
  group.add(frame)
  frame.position.z=z
  gates.push(frame)
  for(const s of [-1,1]){
   panel(group,s*1.98,2.36,z-1.25,.075,4.85,3.52,0x101323)
   panel(frame,s*1.91,1.86,0,.044,3.75,.055,gold,true)
   panel(frame,s*1.56,4,0,.05,1.05,.055,gold,true).rotation.z=s*.785
   panel(frame,s*1.46,.045,-1.33,.089,.036,3.56,gold,true)
   panel(frame,s*1.77,.05,-1.25,.042,.042,3.46,ice,true)
   panel(frame,s*1.89,2,-1.68,.04,3.77,.077,ice,true)
  }
  panel(frame,0,4.36,0,2.45,.04,.04,gold,true)
 }
 const end=panel(group,0,2.3,-24,4.5,4.8,.05,0xfffbe3,true)
 const doors=[-1,1].map(s=>{
  const door=new T.Group()
  group.add(door)
  door.position.z=-20
  panel(door,0,2.3,0,2.05,4.7,.1,0x081733)
  panel(door,-s*.986,2.3,.06,.044,4.65,.05,gold,true)
  for(let i=0;i<5;i++)panel(door,0,1.3+i*.57,.06,2.25,.09,.03,i===2?gold:ice,true).rotation.z=s*.42
  return door
 })
 const count=3200,geometry=new T.BufferGeometry()
 const coords=new T.BufferAttribute(new Float32Array(count*3),3)
 const colors=new T.BufferAttribute(new Float32Array(count*3),3)
 geometry.setAttribute('position',coords);geometry.setAttribute('color',colors)
 const sparks=Array.from({length:count},(_,i)=>{
  const falling=i%4<2
  colors.setXYZ(i,...(falling?[.18,.56,1]:[1,.58,.12]))
  return {s:i%2?1:-1,falling,offset:Math.random(),speed:.7+Math.random()*.65,
   z:-3.5*(1+Math.floor(Math.random()*5))+Math.random()*1.1,spread:Math.random()}
 })
 const sprite=document.createElement('canvas')
 sprite.width=sprite.height=64
 const ctx=sprite.getContext('2d')
 const glow=ctx.createRadialGradient(32,32,0,32,32,32)
 glow.addColorStop(0,'white')
 glow.addColorStop(.18,'#ffffffef')
 glow.addColorStop(.42,'#ffffff55')
 glow.addColorStop(1,'#ffffff00')
 ctx.fillStyle=glow
 ctx.fillRect(0,0,64,64)
 const points=new T.Points(geometry,new T.PointsMaterial({map:new T.CanvasTexture(sprite),size:.113,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 points.frustumCulled=false
 group.add(points)
 const flare=new T.PointLight(0x76bdff,0,11)
 group.add(flare)
 return t=>{
  group.visible=t>0
  if(!t)return
  const open=T.MathUtils.smoothstep(t,.59,.81)
  doors.forEach((door,i)=>door.position.x=(i?1:-1)*(1+open*2.25))
  end.visible=t>.18
  flare.position.set(0,2.4,2-t*24)
  flare.intensity=14+open*45
  gates.forEach((frame,i)=>frame.visible=t>.04+i*.046)
  sparks.forEach(({s,falling,offset,speed,z,spread},i)=>{
   const age=(offset+t*speed*6)%1
   const y=falling?4.23-4.25*age*age:8.4*age*(1-age)
   const x=falling?.25+1.45*spread+.1*Math.sin(i+age*7):1.7-age*spread*1.5
   coords.setXYZ(i,s*x,t<.1-z*.018?-3:y,z+age*.63)
  })
  coords.needsUpdate=true
 }
}

function worldStadium(T,renderer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.06,260)
 scene.background=new T.Color(0x07112d)
 scene.fog=new T.FogExp2(0x0b1331,.005)
 const white=0xf7fbff,gold=0xffcc61
 function graphic(w,h,paint){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  paint(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
 }
 function part(geo,style,x,y,z){
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,...style}))
  mesh.position.set(x,y,z);scene.add(mesh);return mesh
 }
 const grass=graphic(2048,2048,c=>{
  c.scale(2048/84,2048/120)
  c.translate(42,60)
  c.fillStyle='#186346';c.fillRect(-42,-60,84,120)
  for(let i=0;i<18;i++){
   c.fillStyle=i%2?'#477b43':'#3c7040'
   c.fillRect(-34,-52.5+105*i/18,68,5.85)
  }
  for(const color of ['#16281035','#bdd19040','#4d381b30']){
   c.fillStyle=color
   for(let i=0;i<48000;i++)c.fillRect(Math.random()*84-42,Math.random()*120-60,.02+Math.random()*.06,.04+Math.random()*.15)
  }
  const floodlights=c.createRadialGradient(0,0,14,0,0,65)
  floodlights.addColorStop(0,'#cfe4ff17');floodlights.addColorStop(1,'#05112152')
  c.fillStyle=floodlights;c.fillRect(-42,-60,84,120)
  c.strokeStyle='#fff';c.lineWidth=.17
  c.strokeRect(-34,-52.5,68,105)
  c.beginPath();c.arc(0,0,9.15,0,Math.PI*2);c.stroke()
  c.fillStyle='white';c.fillRect(-34,-.08,68,.16)
  for(let i=0;i<2;i++){
   c.strokeRect(-20.16,-52.5,40.32,16.5);c.strokeRect(-9.16,-52.5,18.32,5.5)
   c.beginPath();c.arc(0,-41.5,9.15,.65,Math.PI-.65);c.stroke()
   for(const z of [0,-41.5]){c.beginPath();c.arc(0,z,.23,0,7);c.fill()}
   c.rotate(Math.PI)
  }
 })
 part(new T.PlaneGeometry(84,120),{map:grass},0,0,0).rotation.x=-Math.PI/2
 part(new T.PlaneGeometry(200,200),{color:0x112739},0,-.04,0).rotation.x=-Math.PI/2
 function netting(w,h){
  return graphic(w,h,c=>{
   c.strokeStyle='#e4e9ebbc';c.lineWidth=1.5
   c.beginPath()
   for(let x=0;x<w;x+=14){c.moveTo(x,0);c.lineTo(x,h)}
   for(let y=0;y<h;y+=14){c.moveTo(0,y);c.lineTo(w,y)}
   c.stroke()
  })
 }
 const sideNet=netting(140,168),backNet=netting(504,168),roofNet=netting(504,140)
 const wire=map=>({map,transparent:true,depthWrite:false})
 for(const s of [-1,1]){
  for(const x of [-3.66,3.66]){
   part(new T.CylinderGeometry(.08,.08,2.44),{color:white},x,1.22,s*52.5)
   part(new T.PlaneGeometry(2,2.44),wire(sideNet),x,1.22,s*53.5).rotation.y=Math.PI/2
  }
  part(new T.BoxGeometry(7.48,.16,.16),{color:white},0,2.44,s*52.5)
  part(new T.PlaneGeometry(7.32,2.44),wire(backNet),0,1.22,s*54.5)
  part(new T.PlaneGeometry(7.32,2),wire(roofNet),0,2.44,s*53.5).rotation.x=Math.PI/2
 }
 // Continuous oval stands and LED ribbons.
 function ring(y,height,r,spread,style){
  const shape=new T.CylinderGeometry(r+spread,r,height,96,1,true)
  const mesh=part(shape,style,0,y+height/2,0)
  mesh.scale.z=1.38
 }
 const crowd=graphic(4096,256,c=>{
  c.fillStyle='#121832';c.fillRect(0,0,4096,256)
  const shirts=['#117bd6','#d23a52','#f9b52e','#f2efed','#174d71','#0d2449','#418059']
  for(let j=0;j<18;j++)for(let i=0;i<580;i++){
   const x=i*7.1,y=j*14.3
   if(i%29<2){c.fillStyle='#747893';c.fillRect(x,y,7,3);continue}
   c.fillStyle=shirts[Math.floor(Math.random()*shirts.length)]
   c.fillRect(x,y+4,6,8);c.fillStyle='#d99174';c.fillRect(x+1,y,4,4)
   if(Math.random()<.023){c.fillStyle='white';c.fillRect(x,y,6,6)}
  }
 })
 const ribbon=graphic(1024,80,c=>{
  c.fillStyle='#072969';c.fillRect(0,0,1024,80)
  c.fillStyle='#ffdf82';c.textAlign='center';c.font='900 54px Arial'
  c.fillText('★   WORLD CUP   •   MATCH DAY   ★',512,60)
 })
 ribbon.wrapS=T.RepeatWrapping;ribbon.repeat.x=-14
 for(let i=0;i<3;i++){
  const r=47+12*i,y=i*11
  ring(y,1.7,r,0,{map:ribbon})
  ring(y+1.7,9.3,r,12,{map:crowd})
  ring(y+1.65,.11,r-.1,0,{color:gold})
 }
 ring(33,3,83,-22,{color:0x172849})
 ring(36,.3,61,0,{color:white})
 const halo=graphic(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffffff');g.addColorStop(.24,'#8dcfffaa');g.addColorStop(1,'#488dff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18,x=60*Math.sin(a),z=83*Math.cos(a)
  part(new T.BoxGeometry(7,1.1,.5),{color:white},x,35,z).rotation.y=a
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false}))
  glow.position.set(x,34.8,z);glow.scale.set(24,18,1);scene.add(glow)
 }
 const overview=t=>{
  if(renderer.domElement.width!==Math.floor(innerWidth*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(innerHeight*renderer.getPixelRatio()))renderer.setSize(innerWidth,innerHeight,false)
  cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?83:67
  cam.updateProjectionMatrix()
  cam.position.set(0,1.7+6*t,51-14*t)
  cam.lookAt(0,1,-8)
  renderer.render(scene,cam)
 }
 overview.pitch={scene,cam,renderer,graphic,grass}
 return overview
}

const cup=$('#worldCup'),pitchCanvas=$('#sports canvas')
let stadium,walkFrame
function enterPitch(){
 if(!tunnel)return leaveSports('Soccer')
 cancelAnimationFrame(walkFrame)
 atFork=false
 tunnelMusic.pause()
 $('#fork').hidden=true
 $('.tunnelBar').hidden=true
 cup.hidden=false
 $('#pitchMenu').hidden=true
 $('#skipWalk').hidden=false
 $('#skipWalk').focus()
 const start=performance.now()
 function walk(now){
  const t=Math.max(0,Math.min(1,(now-start)/5100))
  const renderer=tunnel(1,t*t*(3-2*t),true)
  pitchCanvas.style.filter='brightness('+(1+7*THREE.MathUtils.smoothstep(t,.8,1))+')'
  if(t<1)walkFrame=requestAnimationFrame(walk)
  else revealPitch(renderer)
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)skipWalk()
 else walkFrame=requestAnimationFrame(walk)
}
function revealPitch(renderer,skip=false){
 stadium??=worldStadium(THREE,renderer)
 const start=performance.now()
 function show(now){
  const t=skip?1:Math.max(0,Math.min(1,(now-start)/2100))
  stadium(1-(1-t)**3)
  pitchCanvas.style.filter=t<.32?'brightness('+(1+7*(1-t/.32)**2)+')':''
  if(t<1)walkFrame=requestAnimationFrame(show)
  else{
   $('#skipWalk').hidden=true
   $('#pitchMenu').hidden=false
   $('#startPens').focus({preventScroll:true})
  }
 }
 show(start)
}
function skipWalk(){
 cancelAnimationFrame(walkFrame)
 revealPitch(tunnel(1,1,true),true)
}
function exitPitch(){
 if(!$('#locker').hidden)return closeLocker()
 if(!$('#pens').hidden)return closePenalties()
 cancelAnimationFrame(walkFrame)
 pitchCanvas.style.filter=''
 cup.hidden=true
 $('.tunnelBar').hidden=false
 arrive()
 $('#soccer').focus()
 setTunnelSound(!muted)
}
$('#skipWalk').onclick=skipWalk
$('#repeatWalk').onclick=enterPitch
$('#returnFork').onclick=exitPitch
window.addEventListener('resize',()=>{
 if(!cup.hidden&&!$('#pitchMenu').hidden)stadium(1)
})
