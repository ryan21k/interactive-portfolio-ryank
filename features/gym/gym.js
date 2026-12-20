const T=THREE, $=s=>document.querySelector(s)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.04,60)
const renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
scene.background=new T.Color(0x141125)
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14)
const paint=color=>new T.MeshPhongMaterial({color,shininess:26})
const lit=color=>new T.MeshBasicMaterial({color})
const steel=paint(0x9ba7ba),rubber=paint(0x161526),wall=paint(0x333149),purple=paint(0x7956ad)
const orange=lit(0xff9e4a),violet=lit(0xc994ff),white=lit(0xfff2cd)
function mesh(geometry,material,x=0,y=0,z=0,parent=scene){
 const obj=new T.Mesh(geometry,material)
 obj.position.set(x,y,z);parent.add(obj);return obj
}
function box(mat,x,y,z,w,h,d,parent){
 const o=mesh(cube,mat,x,y,z,parent);o.scale.set(w,h,d);return o
}
function disk(mat,x,y,z,r,d,parent){
 const o=mesh(new T.CylinderGeometry(r,r,d,40),mat,x,y,z,parent)
 o.rotation.x=Math.PI/2;return o
}
function glow(color,x,y,z,intensity){
 const light=new T.PointLight(color,intensity,11)
 light.position.set(x,y,z);scene.add(light)
}
function sign(text,x,y,z,width,angle=0){
 const c=document.createElement('canvas');c.width=1024;c.height=160
 const ctx=c.getContext('2d');ctx.fillStyle='#181525';ctx.fillRect(0,0,1024,160)
 ctx.fillStyle='#ffd393';ctx.textAlign='center';ctx.font='italic 900 112px Arial'
 ctx.fillText(text,512,120,940)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 mesh(new T.PlaneGeometry(width,width/6.4),new T.MeshBasicMaterial({map}),x,y,z).rotation.y=angle
}
scene.add(new T.HemisphereLight(0xfff3ff,0xbaa8df,1.25))
glow(0xffedce,1,3.6,2,23)
glow(0xff783e,-5,2,0,31)
glow(0x965aff,4,2,-2,44)
glow(0xff9477,0,3,5,18)
box(wall,0,-.06,0,14,.12,14)
scene.add(new T.GridHelper(14,28,0x191629,0x211c32))
box(rubber,0,4.55,0,14,.1,14)
for(const s of [-1,1]){
 box(wall,s*7,2.25,0,.1,4.5,14)
 box(wall,0,2.25,s*7,14,4.5,.1)
 box(violet,s*6.9,3.96,0,.05,.07,14)
 box(violet,0,3.96,s*6.9,14,.07,.05)
 for(let i=-6;i<=6;i+=2){
  box(rubber,i,2.2,s*6.87,.14,4.4,.14)
  box(rubber,i,4.35,0,.16,.23,14)
  box(white,i,4.19,s*3,.08,.045,4)
  box(orange,i,2,s*6.78,.044,2,.04)
 }
}
sign('IRON SIGHT',0,3.24,-6.73,5.4)
sign('FREE WEIGHTS',-6.8,3,0,5,Math.PI/2)
sign('HOUSTON  /  TX',0,3,6.72,5,Math.PI)
sign('BOXING',6.82,3,0,4,-Math.PI/2)
// Rubber lifting platform, steel uprights, safety rails and plate storage.
box(rubber,0,.012,0,2.85,.024,3.65)
for(const s of [-1,1]){
 box(orange,1.39*s,.028,0,.034,.01,3.58)
 box(orange,0,.028,1.79*s,2.8,.01,.034)
 box(rubber,0,.086,s*.86,2.46,.13,.16)
 box(steel,0,.69,s*.86,1.87,.065,.08)
 box(purple,0,2.53,s*.86,1.96,.1,.11)
 for(const edge of [-1,1]){
  box(rubber,edge*.92,1.31,s*.86,.107,2.6,.114)
  box(steel,edge*.92,1.31,s*.86+.061,.055,2.53,.01)
  for(let i=0;i<13;i++)disk(rubber,edge*.92,.4+i*.15,s*.86+.074,.016,.018)
  box(orange,edge*.92,2.26,s*.86,.12,.047,.13)
 }
 disk(steel,.92*s,2.54,0,.036,1.91)
 for(const y of [.4,.94])disk(rubber,-.92,y,s*1.02,.221,.22)
}
// Dumbbells, flat benches and a pair of hanging heavy bags.
for(const y of [.58,1.06]){
 box(rubber,-5.98,y,0,.76,.09,7.1)
 for(let z=-3;z<=3;z+=.5){
  box(steel,-5.98,y+.175,z,.58,.045,.045)
  for(const s of [-1,1])box(rubber,-5.98+s*.2,y+.175,z,.18,.25,.26)
 }
}
for(const z of [-2,2]){
 for(const s of [-1,1])box(steel,-4,.22,z+s*.53,.45,.43,.09)
 box(rubber,-4,.49,z,.54,.14,1.62)
 box(purple,-4,.44,z,.55,.031,1.63)
 mesh(new T.CylinderGeometry(.36,.36,1.76,36),rubber,5,1.55,z)
 for(const y of [.81,2.3])mesh(new T.CylinderGeometry(.369,.369,.09,36),orange,5,y,z)
 box(steel,5,3.46,z,.046,2.1,.046)
}
for(let x=-4;x<=4;x+=2){
 box(rubber,x,.46,-5.74,1.62,.88,1.02)
 box(purple,x,.48,-5.214,1.45,.73,.036)
}
// Athlete in the same sagittal coordinates used by build-squats.py.
const skin=paint(0xb7714e),shirt=paint(0x36bdba),shorts=paint(0x28243c)
const body=new T.Group();scene.add(body);body.position.y=.028
const V=(x,y,z=0)=>new T.Vector3(x,y,z),up=V(0,1)
function oval(m,w,h,d){
 const obj=mesh(sphere,m,0,0,0,body);obj.scale.set(w,h,d);return obj
}
function limb(m,r1,r2,depth=1){
 const obj=mesh(new T.CylinderGeometry(r2,r1,1,24),m,0,0,0,body)
 obj.scale.z=depth
 return (a,b)=>{
  obj.position.lerpVectors(a,b,.5)
  const axis=b.clone().sub(a)
  obj.scale.y=axis.length()
  obj.quaternion.setFromUnitVectors(up,axis.normalize())
 }
}
const torso=limb(shirt,.129,.15,1.44),neck=limb(skin,.072,.072)
const head=oval(skin,.13,.15,.118),hair=oval(rubber,.132,.092,.126)
const pelvis=oval(shorts,.162,.141,.193)
const bar=new T.Group();body.add(bar)
const nearPlate=[]
disk(steel,0,0,0,.018,2.58,bar)
const sides=[-1,1].map(s=>{
 const plate=disk(rubber,0,0,s*1.07,.226,.15,bar)
 const inset=disk(purple,0,0,s*1.15,.176,.022,bar)
 if(s>0)nearPlate.push(plate,inset)
 disk(steel,0,0,s*1.21,.045,.13,bar)
 const shoe=oval(white,.16,.063,.075),kneeCap=oval(skin,.078,.079,.078)
 const thigh=limb(skin,.096,.078),hem=limb(shorts,.118,.112),shin=limb(skin,.08,.046)
 const upper=limb(skin,.071,.053),forearm=limb(skin,.055,.039)
 const delt=oval(shirt,.087,.095,.089),hand=oval(skin,.046,.045,.061)
 return (shoulder,hip,knee,ankle)=>{
  const a=ankle.clone().setZ(s*.18),k=knee.clone().setZ(s*.16),h=hip.clone().setZ(s*.098)
  shin(k,a);thigh(h,k);hem(h,h.clone().lerp(k,.68));kneeCap.position.copy(k)
  shoe.position.set(.056,.063,s*.18)
  const joint=shoulder.clone().setZ(s*.207)
  const grip=bar.position.clone().setZ(s*.445)
  const elbow=joint.clone().add(V(-.158,-.255,s*.145))
  upper(joint,elbow);forearm(elbow,grip);hand.position.copy(grip);delt.position.copy(joint)
 }
})
const overlay=new T.Group();body.add(overlay)
const mint=lit(0x6affdf)
const dots=Array.from({length:6},()=>mesh(new T.SphereGeometry(.023,12,10),mint,0,0,0,overlay))
const skeleton=new T.Line(new T.BufferGeometry().setFromPoints(dots.map(()=>V(0,0))),new T.LineBasicMaterial({color:0x67ffe0}))
overlay.add(skeleton)
skeleton.frustumCulled=false
function pose(points){
 const joints=points.map(([x,y])=>V(x,y))
 const [shoulder,hip,knee,ankle]=joints
 const axis=shoulder.clone().sub(hip).normalize()
 torso(hip,shoulder);pelvis.position.copy(hip)
 head.position.copy(shoulder).addScaledVector(axis,.22)
 hair.position.copy(head.position).add(V(-.018,.082))
 neck(shoulder,head.position)
 bar.position.copy(shoulder).add(V(-.073,.049))
 sides.forEach(place=>place(shoulder,hip,knee,ankle))
 joints.forEach((p,i)=>{
  dots[i].position.copy(p).setZ(1.34)
  skeleton.geometry.attributes.position.setXYZ(i,p.x,p.y,1.34)
 })
 skeleton.geometry.attributes.position.needsUpdate=true
}

const sideCamera=new T.OrthographicCamera(-2,2,2,-2,.01,40)
sideCamera.position.set(0,1,5)
sideCamera.lookAt(0,1,0)
const keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let yaw,pitch,drag,analyzing=false,playing=!reduced.matches,elapsed=0,last=performance.now()
let clip=squatData.clips[0],previousPose
const range=$('input'),select=$('select')
function resetView(){
 previousPose=null
 camera.position.set(2.7,1.59,4.36)
 yaw=.555;pitch=-.105
}
function resize(){
 previousPose=null
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 const portrait=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches
 const h=portrait?4.65:2.62,w=h*camera.aspect
 const x=portrait?0:w*.16,y=portrait?-h*.15:0
 Object.assign(sideCamera,{left:x-w/2,right:x+w/2,top:y+h/2,bottom:y-h/2})
 sideCamera.updateProjectionMatrix()
}
window.addEventListener('resize',resize)
resize();resetView()
const view=$('canvas')
view.onpointerdown=e=>{
 if(analyzing)return
 view.setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY,yaw,pitch]
}
view.onpointermove=e=>{
 if(!drag)return
 yaw=drag[2]+(drag[0]-e.clientX)*.005
 pitch=T.MathUtils.clamp(drag[3]+(drag[1]-e.clientY)*.005,-1.1,.9)
}
view.onpointerup=e=>{
 if(!drag || Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>6)return
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 const hit=ray.intersectObjects(scene.children,true)[0]
 if(hit && Math.abs(hit.point.x)<1.48 && Math.abs(hit.point.z)<1.84)inspect(true)
}
view.onlostpointercapture=()=>drag=null
for(const btn of document.querySelectorAll('[data-key]')){
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.key)}
 btn.onlostpointercapture=()=>keys.delete(btn.dataset.key)
}
window.onkeydown=e=>{
 if(e.key==='Escape'){
  if(analyzing)inspect(false)
  else if(!weights.hidden)closeWeights()
  else $('#home').click()
 }
 if(!analyzing)keys.add(e.key.toLowerCase())
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
window.onblur=()=>{keys.clear();drag=null}
const weights=$('#weights'),reopen=$('#reopen')
let nearWeights=false
function showWeights(favorites=false){
 weights.hidden=false
 reopen.hidden=true
 $('#journey').hidden=favorites
 $('#favorites').hidden=!favorites
 weights.scrollTop=0
}
function closeWeights(){
 weights.hidden=true
 reopen.hidden=false
 reopen.focus({preventScroll:true})
}
$('#dismiss').onclick=closeWeights
reopen.onclick=()=>{showWeights();$('#dismiss').focus()}
$('#favoritesLink').onclick=()=>{showWeights(true);$('#dismiss').focus()}
$('#journeyLink').onclick=()=>{showWeights();$('#dismiss').focus()}
function updateWeights(){
 const {x,z}=camera.position
 // Leave a small buffer so walking along the edge doesn't reopen a dismissed card.
 const nearby=nearWeights ? x < -2.6 && Math.abs(z)<4.4 : x < -3 && Math.abs(z)<4
 if(nearby===nearWeights)return
 nearWeights=nearby
 if(nearby)showWeights()
 else weights.hidden=reopen.hidden=true
}
function walk(dt){
 camera.rotation.set(pitch,yaw,0,'YXZ')
 const forward=Number(keys.has('w'))-Number(keys.has('s'))
 const right=Number(keys.has('d'))-Number(keys.has('a'))
 if(!forward&&!right)return
 const p=camera.position
 const step=V(right,0,-forward).normalize().applyAxisAngle(up,yaw).multiplyScalar(dt*3)
 function blocked(x,z){
  return Math.abs(x)>6.4||Math.abs(z)>6.45||
   (Math.abs(x)<1.52&&Math.abs(z)<1.85)||
   (x< -5.35&&Math.abs(z)<3.8)||
   (Math.abs(x+4)<.55&&Math.abs(Math.abs(z)-2)<1.1)||
   (Math.abs(x-5)<.68&&Math.abs(Math.abs(z)-2)<.68)||
   (Math.abs(x)<5.1&&z< -4.92)
 }
 if(!blocked(p.x+step.x,p.z))p.x+=step.x
 if(!blocked(p.x,p.z+step.z))p.z+=step.z
}
const metrics=['Knee flexion','Hip flexion*','Torso tilt','Ankle flex.*'].map(label=>{
 const item=document.createElement('span')
 item.textContent=label
 const b=document.createElement('b');item.append(b);$('#metrics').append(item)
 return b
})
for(const c of squatData.clips)select.add(new Option(c.name))
function playback(value){
 playing=value
 $('#pause').textContent=value?'Pause':'Play'
}
function example(){
 clip=squatData.clips[select.selectedIndex]
 elapsed=0;range.max=clip.frames.length-1
 const [knee,trunk,tempo]=clip.scores
 $('#rating').textContent=(knee+trunk+tempo).toFixed(1)+' / 10'
 $('#breakdown').textContent='Knee '+knee+'/4 · Torso '+trunk+'/3 · Descent '+tempo+'/3. *Hip and ankle are projected estimates.'
 playback(!reduced.matches)
}
function inspect(value){
 analyzing=value;keys.clear();drag=null
 for(const obj of nearPlate)obj.visible=!value
 $('aside').hidden=!value
 $('#walk').hidden=value
 $('#reset').textContent=value?'← Explore':'Reset view'
 $('h1').textContent=value?'Rack 01':'Gym'
 if(value){example();select.focus({preventScroll:true})}
 else{playback(!reduced.matches);$('#rack').focus({preventScroll:true})}
}
$('#rack').onclick=()=>inspect(true)
$('#reset').onclick=()=>analyzing?inspect(false):resetView()
$('#pause').onclick=()=>playback(!playing)
select.onchange=example
range.oninput=()=>{elapsed=range.valueAsNumber;playback(false)}
$('#home').onclick=e=>{
 if(reduced.matches||e.ctrlKey||e.metaKey)return
 e.preventDefault();document.body.classList.add('leaving')
 setTimeout(()=>location.href=$('#home').href,540)
}
window.addEventListener('pageshow',()=>document.body.classList.remove('leaving'))
function render(now){
 const dt=T.MathUtils.clamp((now-last)/1000,0,.08);last=now
 const moving=!analyzing&&(keys.size||camera.rotation.y!==yaw||camera.rotation.x!==pitch)
 if(!analyzing){walk(dt);updateWeights()}
 if(playing)elapsed=(elapsed+dt*squatData.fps)%clip.frames.length
 const index=Math.floor(elapsed)
 // Several display frames can share one sampled pose, especially while paused.
 const sample=clip.frames[index]
 if(previousPose===sample && overlay.visible===analyzing){
  if(moving)renderer.render(scene,camera)
  requestAnimationFrame(render)
  return
 }
 previousPose=sample
 const [phase,points,angles]=sample
 pose(points)
 overlay.visible=analyzing
 if(analyzing){
  range.value=index
  $('#clock').textContent=(index/squatData.fps).toFixed(2)+' s'
  $('#phase').textContent=index/squatData.fps>clip.rep.end_s?'Complete':phase
  metrics.forEach((el,i)=>el.textContent=angles[i].toFixed(1)+'°')
 }
 renderer.render(scene,analyzing?sideCamera:camera)
 requestAnimationFrame(render)
}
requestAnimationFrame(render)
