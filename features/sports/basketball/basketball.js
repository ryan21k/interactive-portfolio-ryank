const legends=[
 ['Hakeem Olajuwon',99,71],['Moses Malone',97,43],['James Harden',95,85],
 ['Clyde Drexler',93,80],['Tracy McGrady',92,87],['Yao Ming',91,45],['Calvin Murphy',91,74]
]
let courtActive=false,arena,courtFrame,shooter,spot=0,attempts,points,made,charging=null,flying=false
const court=$('#court'),shoot=$('#shoot'),positions=[[0,-8.5],[-5.6,-7.85],[0,-5.3]]
let rival,awayMade,awayAttempts,awayPoints,awayTurn=false
const hoopZ=-12.72,shotLimit=10
let finished=false
function shootingPosition(cpu){
 const [x,z]=positions[spot]
 const angle=Math.atan2(x,z-hoopZ)
 const distance=Math.hypot(x,z-hoopZ)
 const offset=Math.asin(1.15/distance)*(cpu?1:-1)
 return [Math.sin(angle+offset)*distance,hoopZ+Math.cos(angle+offset)*distance]
}
function makeArena(renderer){
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.025,110)
 scene.background=new T.Color(0x080713)
 scene.fog=new T.FogExp2(0x10081b,.021)
 const basic=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
 const red=basic(0xc70832),white=basic(0xfff9eb),black=basic(0x171322)
 function add(geometry,material,x,y,z){
  const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);scene.add(obj);return obj
 }
 const cube=new T.BoxGeometry()
 function block(x,y,z,w,h,d,m){
  const obj=add(cube,m,x,y,z);obj.scale.set(w,h,d);return obj
 }
 function art(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
 }
 const floor=art(1152,1920,c=>{
  c.scale(.75,.75)
  const crimson='#b40a31'
  c.fillStyle=crimson;c.fillRect(0,0,1536,2560)
  c.translate(768,1280);c.scale(80,80)
  c.save();c.beginPath();c.rect(-7.62,-14.32,15.24,28.64);c.clip()
  for(let i=-52;i<52;i++){
   for(let z=-17+Math.random()*2;z<15;z+=2.1){
    const x=i*.15
    c.fillStyle='hsl(35 49% '+(61+Math.random()*14)+'%)';c.fillRect(x,z,.152,2.103)
    c.fillStyle='#6b41253b';c.fillRect(x,z,.008,2.1);c.fillRect(x,z,.15,.009)
    for(let grain=0;grain<5;grain++){
     c.fillStyle=grain%2?'#633b2226':'#ffe6ba40'
     c.fillRect(x+.013+Math.random()*.12,z+Math.random()*1.3,.004+Math.random()*.007,.15+Math.random()*.64)
    }
   }
  }
  c.restore()
  c.textAlign='center';c.textBaseline='middle'
  c.strokeStyle=crimson;c.lineWidth=.055
  c.beginPath();c.moveTo(-7.62,0);c.lineTo(7.62,0);c.stroke()
  c.beginPath();c.arc(0,0,1.84,0,Math.PI*2);c.stroke()
  c.fillStyle=crimson;c.font='italic 900 3.2px Arial';c.fillText('R',0,.11)
  c.beginPath();c.ellipse(0,0,2.36,.35,-.13,0,Math.PI*2);c.stroke()
  for(let i=0;i<2;i++){
   c.fillStyle=crimson;c.fillRect(-2.44,-14.32,4.88,5.8)
   c.beginPath();c.arc(0,-8.52,1.83,0,Math.PI);c.stroke()
   c.beginPath();c.moveTo(-6.7,-14.32);c.arc(0,hoopZ,7.24,Math.PI-.389,.389,true);c.lineTo(6.7,-14.32);c.stroke()
   c.strokeStyle='white';c.strokeRect(-2.44,-14.32,4.88,5.8)
   c.beginPath();c.arc(0,hoopZ,1.22,0,Math.PI);c.stroke()
   c.strokeStyle=crimson;c.fillStyle='white';c.font='900 1.04px Arial';c.fillText('HOUSTON      ROCKETS',0,-15.1)
   c.rotate(Math.PI)
  }
 })
 const hardwood=new T.MeshStandardMaterial({map:floor.map,roughness:.33})
 add(new T.PlaneGeometry(19.2,32),hardwood,0,0,0).rotation.x=-Math.PI/2
 const varnish=art(256,512,c=>{
  c.globalCompositeOperation='lighter'
  for(const x of [38,128,218])for(const y of [94,256,418]){
   const glow=c.createRadialGradient(x,y,0,x,y,65)
   glow.addColorStop(0,'#fff2d72c');glow.addColorStop(.38,'#fff2d713');glow.addColorStop(1,'#fff2d700')
   c.fillStyle=glow;c.fillRect(x-65,y-65,130,130)
  }
 })
 varnish.transparent=true;varnish.depthWrite=false;varnish.blending=T.AdditiveBlending
 add(new T.PlaneGeometry(19.2,32),varnish,0,.002,0).rotation.x=-Math.PI/2
 const banner=art(1536,128,c=>{
  c.fillStyle='#aa0627';c.fillRect(0,0,1536,128)
  c.fillStyle='#fff';c.textAlign='center';c.font='italic 900 86px Arial'
  c.fillText('★    HOUSTON   ROCKETS    ★',768,96)
 })
 const seats=new T.InstancedMesh(cube,basic(0xffffff),6500)
 const matrix=new T.Matrix4();let count=0
 for(const s of [-1,1]){
  for(let row=0;row<22;row++){
   const y=.23+row*.46,r=.74*row
   block(0,y- .2,s*(16.8+r),34,.45,.84,black)
   if(s===1&&row<9){
    block(10.3+r,y-.2,-11.6,.84,.45,9.8,black)
    block(10.3+r,y-.2,6.6,.84,.45,19.8,black)
   }else block(s*(10.3+r),y-.2,0,.84,.45,33,black)
   for(let i=-33;i<=33;i++){
    if(i%12===0)continue
    for(const side of [false,true]){
     if(side&&s===1&&row<9&&Math.abs(i*.5+5)<1.9)continue
     matrix.makeScale(side?.42:.44,.48,side?.44:.42)
     matrix.setPosition(side?s*(10.3+r):i*.5,y+.24,side?i*.5:s*(16.8+r))
     seats.setMatrixAt(count,matrix)
     seats.setColorAt(count++,new T.Color().setHSL(.975,.63,.075+Math.random()*.16))
    }
   }
  }
  block(0,6.25,s*25,34,1.28,.3,red)
  const sign=add(new T.PlaneGeometry(15,1.24),banner,0,6.25,s*24.8)
  if(s>0)sign.rotation.y=Math.PI
  for(let i=-6;i<=6;i++)block(i*2.4,10.4,s*20,1.72,.15,.4,white)
  for(const h of [1,6,10])if(s<0||h>1)block(s*(10+h*1.42),h,0,.2,.26,34,red)
  // Glass, target square, steel rim and tapered nylon net.
  const z=s*13.1
  block(0,1.8,s*15.35,.55,3.6,.66,red)
  block(0,3.35,s*14.25,.24,.26,2.25,black)
  block(0,3.49,z,1.83,1.07,.04,new T.MeshBasicMaterial({color:0x92b1cf,transparent:true,opacity:.27}))
  for(const k of [-1,1]){
   block(k*.92,3.49,z,.045,1.1,.05,white)
   block(0,3.49+k*.535,z,1.86,.045,.05,white)
   block(k*.305,3.29,z-s*.033,.035,.46,.02,white)
   block(0,3.29+k*.23,z-s*.033,.64,.034,.02,white)
  }
  block(0,3.045,s*13.015,.16,.044,.17,red)
  add(new T.TorusGeometry(.23,.015,10,56),basic(0xff5714),0,3.05,s*12.72).rotation.x=Math.PI/2
  const net=[]
  for(let i=0;i<16;i++)for(const dir of [-1,1]){
   for(let j=0;j<=1;j++){
    const a=(i+dir*j*2)*Math.PI/8,r=.23-j*.09
    net.push(new T.Vector3(r*Math.cos(a),3.05-j*.42,s*12.72+r*Math.sin(a)))
   }
  }
  scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(net),new T.LineBasicMaterial({color:0xffffff})))
 }
 seats.count=count;scene.add(seats)
 const ball=add(new T.SphereGeometry(.12,40,24),new T.MeshStandardMaterial({color:0xea6517,roughness:.77}),0,0,0)
 for(const a of [0,1.57,.76,-.76]){
  const seam=new T.Mesh(new T.TorusGeometry(.12,.0022,6,48),black)
  seam.rotation.y=a;ball.add(seam)
 }
 const lamp=new T.DirectionalLight(0xffefd9,1.45)
 const fill=new T.DirectionalLight(0xcbdfff,.65)
 lamp.position.set(3,8,3);fill.position.set(-8,6,-10)
 scene.add(lamp,fill,new T.HemisphereLight(0xf0f4ff,0xb58c69,.8))
 // Visitors' entrance through the east seating bank.
 const blue=basic(0x54e2ff)
 block(13,-.08,-5,8,.15,3.6,black)
 block(13,3.4,-5,8,.3,3.6,black)
 block(16.9,1.7,-5,.2,3.4,3.6,black)
 for(const s of [-1,1]){
  block(13,1.7,-5+s*1.7,8,3.4,.2,black)
  block(13,.5,-5+s*1.58,8,.08,.06,blue)
 }
 for(let i=0;i<4;i++){
  block(9.2+i*2,3.15,-5,.09,.07,3.2,blue)
  for(const s of [-1,1])block(9.2+i*2,1.6,-5+s*1.55,.09,3.2,.07,blue)
 }
 const visitors=art(512,86,c=>{
  c.fillStyle='#0f1627';c.fillRect(0,0,512,86)
  c.fillStyle='#91eaff';c.font='bold 52px monospace';c.textAlign='center';c.fillText('VISITORS',256,62)
 })
 add(new T.PlaneGeometry(3.6,.6),visitors,8.92,3.55,-5).rotation.y=-Math.PI/2
 // Courtside ticket booth on the west sideline.
 const booth=new T.Group()
 scene.add(booth)
 booth.position.set(-8.55,0,2)
 booth.rotation.y=1.13
 function boothPanel(x,y,z,w,h,d,mat){
  const o=block(x,y,z,w,h,d,mat)
  booth.add(o)
 }
 const marquee=art(768,128,c=>{
  c.fillStyle='#aa0627';c.fillRect(0,0,768,128)
  c.fillStyle='white';c.font='900 84px Arial';c.textAlign='center'
  c.fillText('BOX OFFICE',384,94)
 })
 const brand=art(768,192,c=>{
  c.fillStyle='#14111e';c.fillRect(0,0,768,192)
  c.fillStyle='#ffbe77';c.font='bold 104px monospace';c.textAlign='center'
  c.fillText('GMVision',384,128)
 })
 boothPanel(0,1.33,0,3.42,2.66,1.35,red)
 boothPanel(0,1.6,.69,3.1,1.2,.05,black)
 boothPanel(0,1,.82,3.55,.11,.62,white)
 boothPanel(0,1.63,.78,.065,1.25,.06,white)
 boothPanel(0,2.56,.74,3.7,.62,.16,marquee)
 boothPanel(0,.51,.69,3.1,.76,.07,brand)
 boothPanel(0,2.95,0,3.86,.17,1.8,black)
 for(let i=-8;i<=8;i++)boothPanel(.214*i,2.94,.91,.08,.08,.04,white)

 const players=new Map()
 function modelFor(player){
  const id=legends.indexOf(player)
  if(!players.has(id)){
   const model=createHooper(T,id)
   const shadow=add(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({
    color:0x230e14,transparent:true,opacity:.32,depthWrite:false
   }),0,.007,0)
   shadow.rotation.x=-Math.PI/2
   shadow.scale.set(.44,.29,1)
   model.shadow=shadow
   players.set(id,model)
   scene.add(model.root)
  }
  return players.get(id)
 }
 function posePlayer(player,cpu,view,t){
  const model=modelFor(player)
  const {root,shadow}=model
  root.visible=shadow.visible=true
  const entering=view==='entry'&&cpu
  const active=view!=='entry'&&cpu===awayTurn&&!finished
  const [x,z]=shootingPosition(cpu)
  const rise=active?Math.min(1,Math.max(0,(t-.38)/.46)):0
  const bend=active?.19*Math.sin(Math.min(1,t/.6)*Math.PI):0
  const jump=active?.29*Math.sin(Math.min(1,Math.max(0,(t-.6)/.48))*Math.PI):0
  const phase=32*t
  root.position.set(entering?14-10*t:x,entering?.04*Math.abs(Math.sin(phase)):jump-bend*root.scale.y,entering?-5:z)
  root.rotation.y=entering?-Math.PI/2:Math.atan2(-x,hoopZ-z)
  shadow.position.set(root.position.x,.007,root.position.z)
  shadow.material.opacity=.32-jump*.52
  const follow=Math.min(1,Math.max(0,(t-.84)/.19))
  const hand=model.pose(entering?phase:active?null:0,rise,bend,follow)
  if(active)ball.position.copy(hand)
 }
 function draw(pos,rotation=0,view='',time=0){
  if(renderer.domElement.width!==Math.floor(innerWidth*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(innerHeight*renderer.getPixelRatio()))renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  const [x,z]=positions[spot]
  for(const model of players.values())model.root.visible=model.shadow.visible=false
  ball.visible=!!rival&&view!=='entry'&&!finished
  if(rival){
   posePlayer(shooter,false,view,time)
   posePlayer(rival,true,view,time)
   if(pos){ball.position.copy(pos);ball.rotation.x=rotation}
   camera.fov=58
   if(view==='entry'){
    camera.position.set(-4,3.1,-4+Math.max(2,5/camera.aspect))
    camera.lookAt(4,1.15,-6.6)
   }else{
    const depth=new T.Vector3(x,0,z-hoopZ).normalize()
    const side=new T.Vector3(depth.z,0,-depth.x)
    const back=Math.max(6.65,3.5/camera.aspect)
    camera.position.set(x,3.25,z).addScaledVector(depth,back).addScaledVector(side,Math.min(1.75,camera.aspect*.8))
    camera.lookAt(x*.52,1.23,hoopZ+(z-hoopZ)*.52)
   }
  }else{
   camera.fov=65
   camera.position.set(7.5,5,9)
   camera.lookAt(0,1,-4)
  }
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  const marker=new T.Vector3(-8.55,3.7,2).project(camera)
  const office=$('#boxOffice')
  office.classList.toggle('attached',!rival&&innerWidth>850)
  office.style.setProperty('--x',(1+marker.x)*50+'%')
  office.style.setProperty('--y',(1-marker.y)*50+'%')
 }
 function hitsBooth(event){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*event.clientX/innerWidth-1,y:1-2*event.clientY/innerHeight},camera)
  return ray.intersectObject(booth,true).length>0
 }
 return {draw,ball,hitsBooth,floorTexture:floor.map}
}

function enterCourt(){
 atFork=false;courtActive=true
 tunnelMusic.pause()
 $('#fork').hidden=true
 $('.tunnelBar').hidden=true
 if(!tunnel){backToFork();return}
 prepareBackground('front-office')
 const start=performance.now()
 function goLeft(now){
  const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-start)/2200))
  const renderer=tunnel(1,t*t*(3-2*t))
  renderer.domElement.style.filter=t>.78&&t<1?'brightness('+(1+10*(t-.78))+')':''
  if(t<1){courtFrame=requestAnimationFrame(goLeft);return}
  arena??=makeArena(renderer)
  court.hidden=false
  showRoster()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   $('#sports canvas').animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],450)
 }
 courtFrame=requestAnimationFrame(goLeft)
}
function stopCourt(){
 court.querySelectorAll('.confetti').forEach(el=>el.remove())
 cancelAnimationFrame(courtFrame)
 $('#sports canvas').style.filter=''
 courtActive=false;charging=null;flying=false;shooter=rival=null;awayTurn=false
 court.hidden=true
 $('.tunnelBar').hidden=false
}
function backToFork(){
 stopCourt()
 arrive()
 setTunnelSound(!muted)
}
function clearResult(){
 court.querySelectorAll('.confetti').forEach(el=>el.remove())
 finished=false
 $('#finalScore').hidden=true
 $('#boxOffice').hidden=false
}
function showRoster(){
 clearResult()
 $('#roster h2').textContent='Choose your shooter'
 $('#roster small').textContent='HOUSTON • ALL-TIME'
 $('#reselect').hidden=true
 $('#shotPanel').hidden=false
 for(const button of $('#players').children)button.disabled=false
 cancelAnimationFrame(courtFrame)
 charging=null;flying=false;shooter=rival=null;awayTurn=false
 $('#roster').hidden=false
 $('#practice').hidden=true
 $('#changePlayer').style.visibility='hidden'
 arena.draw()
 $('#players button').focus()
}
for(const player of legends){
 const btn=document.createElement('button')
 btn.className='statRow'
 for(const value of player){
  const cell=document.createElement('span')
  cell.textContent=value;btn.append(cell)
 }
 btn.onclick=()=>{
  if(!shooter){
   shooter=player
   $('#roster h2').textContent='Choose your opponent'
   $('#roster small').textContent='YOU • '+player[0]
   btn.disabled=true
   $('#reselect').hidden=false
   $('#players button:enabled').focus()
   return
  }
  rival=player
  startMatch()
 }
 $('#players').append(btn)
}
function startMatch(){
  clearResult()
  made=attempts=points=awayMade=awayAttempts=awayPoints=spot=0
  $('#roster').hidden=true
  $('#practice').hidden=false
  $('#changePlayer').style.visibility='visible'
  setAway(true,rival[0]+' • Visitors’ tunnel')
  const start=performance.now()
  function entrance(now){
   const progress=Math.max(0,Math.min(1,(now-start)/2700))
   arena.draw(null,0,'entry',progress)
   if(progress<1)courtFrame=requestAnimationFrame(entrance)
   else beginTurn()
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)beginTurn()
  else courtFrame=requestAnimationFrame(entrance)
}
$('#rematch').onclick=startMatch
$('#newMatch').onclick=showRoster
$('#boxOffice').onclick=()=>{
 cancelCharge()
 visitOffice()
}
$('#sports canvas').addEventListener('click',event=>{
 if(!court.hidden&&!rival&&arena.hitsBooth(event))$('#boxOffice').click()
})
function finishMatch(){
 finished=true
 flying=true
 $('#turn').textContent='10 shots each · Final'
 $('#boxOffice').hidden=false
 $('#shotPanel').hidden=true
 const winner=points===awayPoints?null:points>awayPoints?shooter:rival
 $('#finalScore h2').textContent=winner?winner[0]+' wins!':'It’s a draw!'
 $('#finalScore p').textContent=points+' – '+awayPoints+' · '+(winner?(winner===shooter?'You took the win!':'Victory for the visitors!'):'Even after ten shots each.')
 $('#finalScore').hidden=false
 $('#rematch').focus()
 updateScore()
 arena.draw()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<56;i++){
   const piece=document.createElement('i')
   piece.className='confetti'
   piece.style.left=Math.random()*100+'%'
   piece.style.background=['#ffd470','#fff','#ef274c'][i%3]
   court.append(piece)
   piece.animate([{transform:'translateY(-5vh)'},{transform:'translateY(110vh) rotate(720deg)'}],{duration:1400+Math.random()*1200,delay:Math.random()*400}).onfinish=()=>piece.remove()
  }
 }
}
$('#reselect').onclick=showRoster
function updateScore(){
 for(const [id,label,name,hits,total,pts,active] of [
  ['#homeScore','YOU',shooter[0],made,attempts,points,!awayTurn],
  ['#awayScore','CPU',rival[0],awayMade,awayAttempts,awayPoints,awayTurn]
 ]){
  $(id).innerHTML=`<b>${label} · ${name}</b>${hits}/${total} made · ${pts} PTS`
  $(id).classList.toggle('current',active&&!finished)
 }
}
function setAway(value,message){
 awayTurn=flying=value
 $('#shotPanel').hidden=value
 $('#boxOffice').hidden=value
 $('#turn').textContent=message
 updateScore()
}
function beginTurn(){
 setAway(false,'Your turn · Shot '+(attempts+1)+' of '+shotLimit)
 moveTo(spot)
 shoot.focus({preventScroll:true})
}
function cpuShot(){
 setAway(true,rival[0]+' · Shot '+(awayAttempts+1)+' of '+shotLimit)
 const start=performance.now()
 function windup(now){
  const t=Math.min(.84,Math.max(0,(now-start)/1000))
  arena.draw(null,0,'shoot',t)
  if(t<.84){courtFrame=requestAnimationFrame(windup);return}
  const rating=rival[spot?2:1]
  const hit=Math.random()<(spot ? .1+.005*rating : .12+.0077*rating)
  launch(hit,hit?0:Math.random()-.5)
 }
 courtFrame=requestAnimationFrame(windup)
}
function tolerance(){return .037+shooter[spot?2:1]*.00091}
function moveTo(index){
 if(flying||charging!==null)return
 spot=index
 Array.from($('#spots').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index))
 $('#meter i').style.left=(.68-tolerance())*100+'%'
 $('#meter i').style.width=tolerance()*200+'%'
 $('#meter b').style.left='0%'
 $('#shotFeedback').textContent='Release in the green'
 arena.draw()
}
Array.from($('#spots').children).forEach((btn,i)=>btn.onclick=()=>moveTo(i))
function power(){return 1-Math.abs(1-((performance.now()-charging)/1050)%2)}
function charge(){
 if(modal.open||!rival||flying||charging!==null)return
 charging=performance.now()
 $('#shotFeedback').textContent='Release in the green'
 function tick(){
  $('#meter b').style.left=power()*100+'%'
  courtFrame=requestAnimationFrame(tick)
 }
 tick()
}
function release(){
 if(charging===null)return
 const amount=power(),error=amount-.68
 charging=null;flying=true
 cancelAnimationFrame(courtFrame)
 $('#meter b').style.left=amount*100+'%'
 $('#shotFeedback').textContent='In flight…'
 const hit=Math.abs(error)<=tolerance()
 $('#boxOffice').hidden=true
 const start=performance.now()
 function shootMotion(now){
  const t=Math.min(1,(now-start)/450)
  arena.draw(null,0,'shoot',.84*t)
  if(t<1)courtFrame=requestAnimationFrame(shootMotion)
  else launch(hit,error)
 }
 courtFrame=requestAnimationFrame(shootMotion)
}
function launch(hit,error){
 const origin=arena.ball.position.clone()
 const [x,z]=shootingPosition(awayTurn)
 const direction=new THREE.Vector3(-x,0,hoopZ-z).normalize()
 const lateral=new THREE.Vector3(-direction.z,0,direction.x)
 const target=new THREE.Vector3(0,3.05,hoopZ)
 // Off-target releases miss to the side, clear of the rim.
 target.addScaledVector(lateral,hit?error*.3:Math.sign(error)*(.39+Math.abs(error)*.92))
 const flight=spot?1.23:1.04
 const velocity=target.clone().sub(origin).multiplyScalar(1/flight)
 velocity.y+=4.905*flight
 const start=performance.now()
 let scored=false
 function arc(now){
  const t=Math.max(0,(now-start)/1000)
  const p=origin.clone().addScaledVector(velocity,t)
  p.y-=4.905*t*t
  if(t>=flight&&!scored){
   scored=true
   const value=spot?3:1
   if(awayTurn){
    awayAttempts++
    if(hit){awayMade++;awayPoints+=value}
    $('#turn').textContent=rival[0]+(hit?' scores +'+value:' missed')
   }else{
    attempts++
    if(hit){made++;points+=value}
    $('#shotFeedback').textContent=hit?'Swish! +'+value:error<0?'Too early':'Too late'
   }
   updateScore()
  }
  if(t>flight){
   const past=t-flight
   const drift=Math.min(.24,past*1.1)
   p.copy(target).addScaledVector(direction,drift)
   p.y=3.05+(velocity.y-9.81*flight)*past-4.905*past*past
  }
  if(p.y<=.12){
   const end=now+550
   function switchTurns(next){
    if(next<end)courtFrame=requestAnimationFrame(switchTurns)
    else if(awayAttempts===shotLimit)finishMatch()
    else if(awayTurn)beginTurn()
    else cpuShot()
   }
   courtFrame=requestAnimationFrame(switchTurns)
   return
  }
  arena.draw(p,t*8,'shoot',.84+t)
  courtFrame=requestAnimationFrame(arc)
 }
 courtFrame=requestAnimationFrame(arc)
}
shoot.onpointerdown=e=>{
 if(e.button!==0)return
 shoot.setPointerCapture(e.pointerId);charge()
}
shoot.onpointerup=release
function cancelCharge(){
 if(charging===null)return
 charging=null;cancelAnimationFrame(courtFrame);$('#meter b').style.left='0%'
}
shoot.onpointercancel=cancelCharge
window.addEventListener('blur',cancelCharge)
document.addEventListener('keydown',e=>{
 if(rival&&!sports.inert&&!modal.open&&!finished&&e.code==='Space'&&(e.target===shoot||e.target===document.body||e.target.closest('#spots'))){e.preventDefault();if(!e.repeat)charge()}
})
document.addEventListener('keyup',e=>{if(e.code==='Space')release()})
$('#changePlayer').onclick=showRoster
$('#toFork').onclick=backToFork
window.addEventListener('resize',()=>{if(courtActive&&!court.hidden&&!flying)arena.draw()})
