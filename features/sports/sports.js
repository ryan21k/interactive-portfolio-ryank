const sports=$('#sports'),tunnelMusic=$('#tunnelMusic')
let tunnel,tripFrame,ambientWasOn,muted=false,atFork=false
function buildTunnel(){
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.04,90)
 const renderer=new T.WebGLRenderer({canvas:$('#sports canvas'),antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 scene.background=new T.Color(0x100e20)
 scene.fog=new T.FogExp2(0x141129,.029)
 const cube=new T.BoxGeometry()
 const materials=new Map()
 function panel(parent,x,y,z,w,h,d,color,lit=false){
  const key=color+':'+lit
  if(!materials.has(key))materials.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,shininess:55}))
  const part=new T.Mesh(cube,materials.get(key))
  part.position.set(x,y,z);part.scale.set(w,h,d);parent.add(part)
  return part
 }
 const charcoal=0x1a1928,steel=0x484760,white=0xffead3
 scene.add(new T.HemisphereLight(0xffeeff,0x927cce,.68))
 function lamp(parent,x,y,z,color,power){
  const light=new T.PointLight(color,power,10)
  light.position.set(x,y,z);parent.add(light)
 }
 // The centre of each side passage moves outward as it recedes.
 function passage(parent,width,start,count,color,direction=0){
  const step=3.5
  for(let i=0;i<count;i++){
   const z=start-step*(i+.5),x=direction*Math.max(0,-z)*.44
   const section=new T.Group()
   section.position.set(x,0,z);parent.add(section)
   if(direction){
    section.matrixAutoUpdate=false
    section.updateMatrix()
    section.matrix.elements[8]=-direction*.44
   }
   panel(section,0,-.06,0,width*2,.12,step-.018,steel)
   panel(section,0,5.05,0,width*2,.1,step,charcoal)
   panel(section,0,4.94,0,width*.78,.05,.14,direction?color:white,true)
   for(const s of [-1,1]){
    const stripe=direction?color:s<0?0xff9144:0x49ffbe
    panel(section,s*width,2.5,0,.16,5,step,steel)
    panel(section,s*(width-.1),1.46,0,.075,.8,step,charcoal)
    panel(section,s*(width-.15),1.82,0,.025,.056,step,stripe,true)
    panel(section,s*(width-.16),.2,0,.08,.09,step,stripe,true)
    panel(section,s*(width-.19),2.5,step/2,.24,5,.24,charcoal)
    panel(section,s*(width-.33),3.34,step/2,.025,2.38,.082,stripe,true)
    panel(section,s*(width-.51),.009,0,.085,.012,step,stripe,true)
    panel(section,s*width*.5,.011,0,.02,.009,step,charcoal)
    panel(section,s*.24,.025,0,.62,.01,.114,direction?color:white,true).rotation.y=-s*.61
   }
   panel(section,0,4.87,step/2,width*2,.24,.24,charcoal)
  }
 }
 passage(scene,5.1,42,12,white)
 for(const s of [-1,1]){
  const color=s<0?0xff842d:0x39ffc2
  const wing=new T.Group()
  wing.position.x=s*2.7;scene.add(wing)
  passage(wing,2.32,0,7,color,s)
  lamp(scene,s*3,2.6,1.7,color,26)
  lamp(scene,s*4,3,-4,color,32)
  panel(wing,0,4.22,0,4.75,1.58,.48,charcoal)
  panel(wing,0,3.43,.26,4.66,.065,.04,color,true)
  for(const edge of [-1,1]){
   panel(wing,edge*2.29,1.75,.1,.26,3.5,.4,charcoal)
   panel(wing,edge*2.23,1.75,.32,.065,3.5,.05,color,true)
  }
  // Hanging team banners along the approach.
  for(let z=8;z<40;z+=7){
   panel(scene,s*4.69,3.3,z,.03,2.02,2.14,charcoal)
   for(let j=0;j<3;j++)panel(scene,s*4.66,3.3,z+(j-1)*.48,.04,1.42,.2,color,true).rotation.x=.32
  }
 }
 panel(scene,0,2.5,-.2,.82,5,1,charcoal)
 for(let i=0;i<9;i++)panel(scene,0,.25+.54*i,.32,.4,.06,.03,steel)
 const movingLight=new T.PointLight(0xffe6fa,39,11)
 scene.add(movingLight)
 // The passage never moves. Draw its hundreds of panels in material batches.
 scene.updateMatrixWorld()
 const batches=new Map()
 scene.traverse(obj=>{
  if(obj.geometry!==cube)return
  if(!batches.has(obj.material))batches.set(obj.material,[])
  batches.get(obj.material).push(obj)
 })
 for(const [material,parts] of batches){
  const batch=new T.InstancedMesh(cube,material,parts.length)
  parts.forEach((part,i)=>{batch.setMatrixAt(i,part.matrixWorld);part.removeFromParent()})
  scene.add(batch)
 }
 let effects
 return (progress,branch=0,right=false)=>{
  if(right&&!effects)effects=walkoutEffects(T,scene,panel)
  if(effects)effects(right?branch:0)
  if(renderer.domElement.width!==Math.floor(innerWidth*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(innerHeight*renderer.getPixelRatio()))renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  const end= Math.max(5.45,9.1/camera.aspect)
  camera.fov=2*Math.atan(5.55/(end*camera.aspect))*180/Math.PI
  camera.position.set(0,2.12+.055*Math.sin(progress*Math.PI*14)*(1-progress),end+27*(1-progress))
  camera.rotation.set(0,0,0)
  if(branch){
   const z=end-(end+23)*branch
   camera.position.set(z>0?-2.7*(1-z/end):-2.7+.44*z,2.12,z)
   camera.rotation.y=Math.atan(.44)*Math.min(1,branch*6)
   if(right){
    camera.position.x*=-1
    camera.rotation.y*=-1
    camera.position.y-=.46*Math.min(1,branch*5)
   }
   camera.fov+=(62-camera.fov)*Math.min(1,branch*5)
  }
  camera.updateProjectionMatrix()
  movingLight.position.x=right?camera.position.x:0
  movingLight.position.set(0,4.25,camera.position.z-2)
  renderer.render(scene,camera)
  if(branch)return renderer
  const label=new T.Vector3(-2.7,4.1,.25).project(camera)
  sports.style.setProperty('--left',(1+label.x)*50+'%')
  sports.style.setProperty('--top',Math.max(19,(1-label.y)*50)+'%')
  return renderer
 }
}
// Prepare the next scenes between frames while the visitor chooses a lane.
function prepareLanes(renderer){
 const idle=window.requestIdleCallback?.bind(window) || (fn=>setTimeout(fn,80))
 const tasks=[
  ()=>{if(!arena)arena=makeArena(renderer)},
  ()=>{if(!stadium)stadium=worldStadium(THREE,renderer)},
  ()=>renderer.initTexture(arena.floorTexture),
  ()=>renderer.initTexture(stadium.pitch.grass)
 ]
 function next(){
  if(sports.hidden||!atFork)return
  tasks.shift()()
  if(tasks.length)idle(next)
 }
 idle(next)
}
function arrive(){
 if(atFork||sports.hidden)return
 cancelAnimationFrame(tripFrame)
 atFork=true
 const renderer=tunnel?.(1)
 if(renderer&&(!arena||!stadium))prepareLanes(renderer)
 $('#skipTunnel').hidden=true
 $('#fork').hidden=false
 $('#basketball').focus()
}
function setTunnelSound(enabled){
 const button=$('#soundSports')
 muted=!enabled
 button.textContent=enabled?'Sound on':'Sound off'
 button.setAttribute('aria-pressed',String(enabled))
 if(!enabled)return tunnelMusic.pause()
 tunnelMusic.play().catch(error=>{
  if(error.name==='AbortError'||sports.hidden||muted)return
  muted=true
  button.textContent='Play music'
  button.setAttribute('aria-pressed','false')
 })
}
function enterSports(){
 modal.close()
 ambientWasOn=!roomMusic.paused
 if(ambientWasOn)setRoomSound(false)
 $('main').inert=true
 sports.hidden=false
 $('#fork').hidden=true
 $('#skipTunnel').hidden=false
 $('#skipTunnel').focus()
 atFork=false
 setTunnelSound(!muted)
 try{tunnel??=buildTunnel()}catch(error){console.warn('Tunnel rendering unavailable',error)}
 if(!tunnel||matchMedia('(prefers-reduced-motion: reduce)').matches)return arrive()
 const start=performance.now()
 function travel(now){
  const t=Math.max(0,Math.min(1,(now-start)/2900))
  if(t>=1)return arrive()
  tunnel(t*t*(3-2*t))
  tripFrame=requestAnimationFrame(travel)
 }
 tripFrame=requestAnimationFrame(travel)
}
function leaveSports(page){
 stopCourt()
 cancelAnimationFrame(tripFrame)
 tunnelMusic.pause()
 tunnelMusic.currentTime=0
 sports.hidden=true
 $('main').inert=false
 if(ambientWasOn)setRoomSound(true)
 $('.dot[data-page="Sports"]').focus({preventScroll:true})
 if(page)openPage(page)
}
$('#basketball').onclick=()=>enterCourt()
$('#soccer').onclick=()=>enterPitch()
$('#exitSports').onclick=()=>leaveSports()
$('#skipTunnel').onclick=arrive
$('#soundSports').onclick=()=>setTunnelSound(muted)
window.addEventListener('resize',()=>{if(!sports.hidden&&atFork)tunnel?.(1)})
document.addEventListener('keydown',e=>{
 if(sports.hidden||sports.inert||modal.open||e.key!=='Escape')return
 if(!$('#worldCup').hidden)return exitPitch()
 courtActive?backToFork():leaveSports()
})
