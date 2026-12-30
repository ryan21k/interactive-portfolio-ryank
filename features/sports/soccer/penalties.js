// Kit palettes and distinguishing features from the four supplied references.
const keepers=[
 ['Manuel Neuer',0x9bdc2c,0xe0a078,0x603d27,1.93],
 ['Gianluigi Buffon',0xff6216,0xca855f,0x281810,1.92],
 ['Lev Yashin',0x5cb3aa,0xdba17b,0x231c17,1.89],
 ['Iker Casillas',0x24e0d6,0xcb895f,0x35241d,1.85]
]
function makeKeeper(T,id,graphic){
 if(id===0)return makeRiggedKeeper(T,neuerBody)
 if(id===1)return makeRiggedKeeper(T,buffonBody)
 if(id===2)return makeRiggedKeeper(T,yashinBody)
 if(id===3)return makeRiggedKeeper(T,casillasBody)
 const [,color,tone,hairTone,height]=keepers[id]
 const root=new T.Group(),V=(...v)=>new T.Vector3(...v)
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.8})
 const skin=new T.MeshStandardMaterial({color:tone,roughness:.66})
 const hair=mat(hairTone),kit=mat(color),dark=mat(0x101622),white=mat(0xffffff)
 const sleeve=id===2?dark:kit
 const sphere=new T.SphereGeometry(1,20,14)
 function piece(geo,m,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);root.add(obj);return obj
 }
 function oval(m,x,y,z,a,b,c){
  const obj=piece(sphere,m,x,y,z);obj.scale.set(a,b,c);return obj
 }
 const fabric=graphic(512,256,c=>{
  c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(0,0,512,256)
  if(id===2)for(let i=0;i<16;i++)for(let j=0;j<9;j++){
   c.fillStyle=(i+j)%2?'#ffffff20':'#0000001e'
   c.beginPath();c.moveTo(i*32,j*30);c.lineTo(i*32+32,j*30);c.lineTo(i*32+16,j*30+30);c.fill()
  }
  paintKitFabric(c,512,256)
  c.fillStyle='white';c.textAlign='center';c.font='bold 64px Arial';c.fillText('1',256,160)
  c.fillRect(289,47,13,16)
 })
 const torsoProfile=[[.172,.045],[.183,.13],[.172,.24],[.192,.36],[.232,.49],[.216,.56],[.094,.605]]
 const torso=piece(new T.LatheGeometry(torsoProfile.map(([r,y])=>new T.Vector2(r,y)),40,-Math.PI),new T.MeshStandardMaterial({map:fabric,roughness:.92}))
 torso.scale.z=.69
 oval(sleeve,0,.01,0,.198,.126,.143)
 oval(skin,0,.634,0,.076,.119,.079)
 const [width,jaw,depth,brow,noseWidth,eyeSpacing,hairline]=[
  [.121,-.09,.131,.004,.020,.40,[1.13,.018,-1.6]],
  [.116,.06,.141,.007,.023,.37,[1.04,.023,1.2]],
  [.125,-.04,.136,.006,.026,.39,[.79,.006,.4]],
  [.114,-.05,.132,.006,.021,.43,[1.03,.012,-.7]]
 ][id]
 addPlayerFace(T,root,skin,hair,{y:.798,width,jaw,depth,brow,noseWidth,eyeSpacing,hairline})
 if(id===1||id===3)oval(new T.MeshStandardMaterial({color:skin.color.clone().lerp(hair.color,id===1?.58:.39),roughness:.88}),0,.687,.08,.076,.039,.066)
 if(id===2){
  oval(dark,0,.931,0,.161,.082,.166)
  oval(dark,0,.902,.128,.142,.014,.099)
 }
 const poses=[-1,1].map(s=>{
  const shoulder=V(s*.229,.505,0),elbow=V(),hand=V(),hip=V(s*.1,0,0),knee=V(),ankle=V()
  const links=[]
  function bone(a,b,m,w,r,lo=0,hi=1){
   const geo=lo===0&&hi===1?athleteLimb(T,w,r,1.06):new T.CylinderGeometry(r,w,1,16)
   const o=piece(geo,m)
   const delta=V(),up=V(0,1,0)
   links.push(()=>{
    o.position.lerpVectors(a,b,(lo+hi)/2)
    delta.subVectors(b,a);o.scale.y=delta.length()*(hi-lo)
    o.quaternion.setFromUnitVectors(up,delta.normalize())
   })
  }
  oval(sleeve,shoulder.x*.91,shoulder.y-.016,0,.089,.073,.091)
  bone(shoulder,elbow,sleeve,.079,.056)
  bone(shoulder,elbow,id===0&&s===1?white:sleeve,.086,.081,.32,.54)
  bone(elbow,hand,id===1?skin:sleeve,.060,.041)
  bone(elbow,hand,dark,.061,.065,.73,.88)
  const glove=new T.Group()
  const padding=id===0?dark:white
  const palm=oval(padding,0,-.024,0,.074,.08,.046)
  glove.add(palm)
  for(let i=0;i<4;i++)glove.add(oval(padding,(i-1.5)*.035,.04,.006,.019,.053+.007*(1.5-Math.abs(i-1.5)),.033))
  glove.add(oval(padding,-s*.068,-.014,.021,.028,.046,.031))
  root.add(glove)
  const joint=oval(sleeve,0,0,0,.058,.058,.058)
  bone(hip,knee,sleeve,.103,.119,0,.78)
  bone(hip,knee,id===2?dark:skin,.083,.071,.7,1.08)
  bone(knee,ankle,sleeve,.076,.046)
  bone(knee,ankle,white,.079,.076,.08,.14)
  const shoe=oval(id===3?mat(0x95ea2b):dark,0,0,0,.075,.071,.16)
  return (phase,dive,side,high)=>{
   const stride=phase===null?0:s*Math.sin(phase)
   const lift=phase===null?0:Math.max(0,s*Math.cos(phase))
   const reach=side===0&& !high?-.36:1.16
   elbow.set(s*(.39-.12*dive),.235+(reach-.5)*.52*dive,-.25*stride+.1)
   hand.set(s*(.54-.4*dive),.015+(reach-.015)*dive,.18-.44*stride)
   if(phase!==null)hand.x=s*.315
   knee.set(s*.194,-.416+.15*lift,.132+.15*stride)
   ankle.set(s*(phase===null?.29:.14),-.834+.27*lift,.35*stride)
   shoe.position.copy(ankle);shoe.position.z+=.062
   glove.position.copy(hand);glove.rotation.z=s*(2.65-2.4*dive);joint.position.copy(elbow)
   links.forEach(fn=>fn())
  }
 })
 root.scale.setScalar(height/1.87)
 return {root,scale:height/1.87,pose(...args){poses.forEach(fn=>fn(...args))}}
}

function createPenalties({scene,cam,renderer,graphic}){
 const T=THREE,world=new T.Group()
 scene.add(world)
 const light=new T.DirectionalLight(0xfff4dc,1.55)
 const rim=new T.DirectionalLight(0xaacaff,.65)
 light.position.set(5,12,8);rim.position.set(-7,5,-9)
 world.add(light,rim,new T.HemisphereLight(0xddeaff,0x78916d,.85))
 const models=keepers.map((_,i)=>makeKeeper(T,i,graphic))
 models.forEach(m=>world.add(m.root))
 const cube=new T.BoxGeometry()
 function block(x,y,z,w,h,d,color){
  const box=new T.Mesh(cube,new T.MeshBasicMaterial({color}))
  box.scale.set(w,h,d);box.position.set(x,y,z);world.add(box)
 }
 // The players' passage opens onto the left side of the goal line.
 block(-9,1.9,-61,4,4,.2,0x050a19)
 block(-9,.015,-57,4,.03,8,0x17243a)
 block(-9,3.6,-57,4,.2,8,0x12213b)
 for(const s of [-1,1])block(-9+s*2,1.8,-57,.16,3.6,8,0x10203a)
 for(let z=-60;z<=-53;z+=1.75){
  block(-9,3.46,z,3.9,.07,.08,0xffdb72)
  for(const s of [-1,1])block(-9+s*1.88,1.71,z,.06,3.42,.08,0x63edff)
 }
 const ball=new T.Mesh(new T.SphereGeometry(.113,36,24),new T.MeshStandardMaterial({color:0xfdfbff}))
 world.add(ball)
 const vertex=new T.IcosahedronGeometry(1).attributes.position
 const used=new Set()
 for(let i=0;i<vertex.count;i++){
  const n=new T.Vector3().fromBufferAttribute(vertex,i)
  const key=n.toArray().join()
  if(used.has(key))continue
  used.add(key)
  const patch=new T.Mesh(new T.CircleGeometry(.042,5),new T.MeshBasicMaterial({color:0x101933}))
  patch.position.copy(n).multiplyScalar(.114)
  patch.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n)
  ball.add(patch)
 }
 const shadowMap=graphic(64,64,c=>{
  const fade=c.createRadialGradient(32,32,4,32,32,32)
  fade.addColorStop(0,'#000');fade.addColorStop(.5,'#0009');fade.addColorStop(1,'#0000')
  c.fillStyle=fade;c.fillRect(0,0,64,64)
 })
 function shadow(w,d){
  const o=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.55}))
  o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);world.add(o);return o
 }
 const footShade=shadow(.48,.23),ballShade=shadow(.135,.115)
 let frame,selected=0,results=[],stage='menu',dive=0,high=false,shot=0,saved=false,time=0,finish
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const clamp=n=>Math.min(1,Math.max(0,n))
 const smooth=n=>{const t=clamp(n);return t*t*(3-2*t)}
 const menu=$('#keeperMenu'),bottom=$('#penBottom'),board=$('#penBoard'),aims=$('#aims')
 const targets=[-2.86,0,2.86,-2.86,0,2.86].map((x,i)=>new T.Vector3(x,i<3?2.15:.49,-52.03))
 const path=new T.CatmullRomCurve3([[-9,-60],[-9,-54],[-7,-51.1],[-3,-51],[0,-52.05]].map(([x,z])=>new T.Vector3(x,0,z)))
 const walkLength=path.getLength()
 const plantPoint=new T.Vector3(),plantTangent=new T.Vector3()
 const walkStart=7.4
 const walkTravel=walkLength-walkStart
 // Ease down over the final meter so the last step can settle into the ready pose.
 const brakingDistance=1
 const walkDuration=6000
 let walkCycles=0,walkDistance=0
 function plantKeeperFoot(target,contact,x,z,blend){
  const {root,scale,ankleHeight}=models[selected]
  const walkStride=neuerWalk.stride*scale
  const center=Math.round(walkCycles-contact)+contact
  const lock=(1-smooth((Math.abs(walkCycles-center)-.09)/.055))*blend
  if(!lock)return 0
  const distance=walkDistance+(center-walkCycles)*walkStride
  const u=clamp(distance/walkLength)
  path.getPointAt(u,plantPoint)
  path.getTangentAt(u,plantTangent)
  plantPoint.addScaledVector(plantTangent,distance-u*walkLength+z*scale)
  plantPoint.x+=plantTangent.z*x*scale
  plantPoint.z-=plantTangent.x*x*scale
  plantPoint.y=ankleHeight*scale
  target.lerp(root.worldToLocal(plantPoint),lock)
  return lock
 }
 function render(){
  if(renderer.domElement.width!==Math.floor(innerWidth*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(innerHeight*renderer.getPixelRatio()))renderer.setSize(innerWidth,innerHeight,false)
  const aspect=innerWidth/innerHeight
  cam.aspect=aspect
  const fov=Math.max(24,Math.atan(.328/aspect)*360/Math.PI)
  cam.fov=fov
  cam.position.set(0,.42,-37.6)
  cam.lookAt(0,.86,-52.5)
  const {root,scale,pose,mocap}=models[selected]
  models.forEach((m,i)=>m.root.visible=i===selected&&!['travel','menu'].includes(stage))
  footShade.visible=root.visible
  ball.visible=ballShade.visible=['aim','kick','over'].includes(stage)
  root.rotation.set(0,0,0)
  root.position.set(0,.905*scale,-52.05)
  ball.position.set(0,.113,-41.5);ball.rotation.x=0
  if(stage==='travel'||stage==='menu'){
   const p=stage==='menu'?1:smooth(time)
   cam.fov=(aspect<1?83:67)*(1-p)+fov*p
   cam.position.set(0,7.7-7.28*p,37-74.6*p)
   cam.lookAt(0,1-.14*p,-8-44.5*p)
  }else if(stage==='entry'){
   const progress=clamp(time/(mocap?1:.9)),out=smooth((time-.65)/.35)
   const travel=progress*(walkTravel+brakingDistance)
   const braking=Math.max(0,travel-(walkTravel-brakingDistance))
   walkDistance=walkStart+travel-braking**2/(4*brakingDistance)
   walkCycles=(walkDistance-walkStart)/(neuerWalk.stride*scale)
   const u=mocap?clamp(walkDistance/walkLength):progress
   
   const here=path.getPointAt(u),heading=path.getTangentAt(u)
   root.position.copy(here);root.position.y=.905*scale
   const turn=mocap?smooth((progress-.86)/.14):smooth((u-.8)/.2)
   root.rotation.y=Math.atan2(heading.x,heading.z)*(1-turn)
   const walkBlend=1-(mocap?smooth((progress-.89)/.11):smooth((u-.92)/.08))
   const phase=mocap?walkCycles*2*Math.PI:u*54
   pose(u<1?phase:null,0,0,false,walkBlend,mocap?plantKeeperFoot:undefined)
   cam.fov=47*(1-out)+out*fov
   cam.position.lerpVectors(new T.Vector3(here.x+1.35,1.38,here.z+4.7),new T.Vector3(0,.42,-37.6),out)
   cam.lookAt(here.x*(1-out),1.11-.25*out,here.z)
  }else if(stage==='kick'){
   const target=targets[shot],p=clamp(time/.72),jump=smooth((p-.2)/.8),fall=smooth((time-.72)/.52)
   const side=dive!==0
   root.rotation.z=-dive*jump*(high?1.08:1.49)-dive*fall*(high?.48:.07)
   root.position.x=dive*jump*(high?1.87:1.76)
   root.position.y=.905*scale*(1-jump)+jump*(side?(high?1.4:.41):(.905*scale+(high?.11:0)))
   if(side)root.position.y+=(.23-root.position.y)*fall
   pose(null,mocap?jump*(1-.19*fall):jump,dive,high)
   ball.position.lerp(target,p)
   ball.position.y+=1.27*p*(1-p)
   ball.rotation.x=-time*14
   if(time>.72){
    const after=time-.72
    ball.position.z+=saved?after*5:-Math.min(2.14,after*11)
    ball.position.x+=after*(saved?1.3:-.16)*(dive||1)
    ball.position.y=Math.max(.114,target.y+after*(saved?1.1:0)-4.905*after*after)
   }
  }else pose(null,0,0,false)
  footShade.position.set(root.position.x,.033,root.position.z)
  ballShade.position.set(ball.position.x,.012,ball.position.z)
  cam.updateProjectionMatrix()
  renderer.render(scene,cam)
  if(stage==='aim')targets.forEach((v,i)=>{
   const pt=v.clone().project(cam)
   const btn=aims.children[i]
   btn.style.left=(1+pt.x)*50+'%';btn.style.top=(1-pt.y)*50+'%'
  })
 }
 function sequence(name,duration,next){
  stage=name
  const start=performance.now()
  finish=()=>{cancelAnimationFrame(frame);finish=null;next()}
  $('#penSkip').hidden=name==='kick'
  function tick(now){
   time=clamp((now-start)/duration)
   render()
   if(time===1)finish()
   else frame=requestAnimationFrame(tick)
  }
  if(reduce()&&name!=='kick')finish()
  else tick(start)
 }
 function selectKeeper(){
  stage='menu'
  menu.hidden=false
  $('#penSkip').hidden=board.hidden=bottom.hidden=aims.hidden=true
  render()
  $('#keeperMenu button').focus({preventScroll:true})
 }
 function score(){
  $('#penBoard span').textContent=results.filter(Boolean).length+' goals · '+results.length+' / 5 taken'
 }
 function start(id){
  selected=id;results=[]
  menu.hidden=bottom.hidden=aims.hidden=true
  board.hidden=false
  $('#penBoard b').textContent=keepers[id][0]
  $('#penBoard span').textContent='Entering the pitch'
  const duration=models[id].mocap?walkDuration:3550
  sequence('entry',duration,()=>ready('Pick a target · 1–6'))
 }
 function ready(text){
  score()
  stage=results.length===5?'over':'aim'
  $('#penSkip').hidden=true
  bottom.hidden=false
  $('#retryPens').hidden=stage!=='over'
  aims.hidden=stage!=='aim'
  $('#penBottom b').textContent=stage==='over'?text+' · Final score '+results.filter(Boolean).length+'/5':text
  render()
  if(stage==='over')$('#retryPens').focus()
 }
 function strike(i){
  if(stage!=='aim'||cup.hidden)return
  shot=i
  dive=Math.floor(Math.random()*3)-1
  high=Math.random()<.5
  saved=dive===i%3-1
  if(saved)high=i<3
  aims.hidden=true
  $('#swapKeeper').disabled=true
  $('#penBottom b').textContent='…'
  sequence('kick',1430,()=>{
   results.push(!saved)
   $('#swapKeeper').disabled=false
   ready(saved?'Saved by '+keepers[selected][0]+'!':'Goal!')
  })
 }
 keepers.forEach(([name,color],i)=>{
  const button=document.createElement('button')
  button.textContent=name;button.style.setProperty('--kit','#'+color.toString(16))
  button.onclick=()=>start(i)
  $('#keeperMenu div').append(button)
 })
 targets.forEach((_,i)=>{
  const btn=document.createElement('button')
  btn.textContent=i+1
  btn.setAttribute('aria-label',(i<3?'High ':'Low ')+['left','center','right'][i%3])
  btn.onclick=()=>strike(i)
  aims.append(btn)
 })
 $('#penSkip').onclick=()=>finish?.()
 $('#swapKeeper').onclick=selectKeeper
 $('#retryPens').onclick=()=>{results=[];ready('Pick a target · 1–6')}
 document.addEventListener('keydown',event=>{
  if(!$('#pens').hidden&&!event.repeat&&/^[1-6]$/.test(event.key))strike(Number(event.key)-1)
 })
 window.addEventListener('resize',()=>{if(world.visible)render()})
 return {
  open(){
   world.visible=true
   $('#swapKeeper').disabled=false
   menu.hidden=board.hidden=bottom.hidden=aims.hidden=true
   sequence('travel',2050,selectKeeper)
  },
  close(){cancelAnimationFrame(frame);finish=null;world.visible=false;stage='closed'}
 }
}
let penalties
$('#startPens').onclick=()=>{
 $('#pitchMenu').hidden=$('#returnFork').hidden=true
 $('#pens').hidden=false
 penalties??=createPenalties(stadium.pitch)
 penalties.open()
}
function closePenalties(){
 penalties.close()
 $('#pens').hidden=true
 $('#pitchMenu').hidden=$('#returnFork').hidden=false
 stadium(1)
 $('#startPens').focus()
}
$('#penBack').onclick=closePenalties
