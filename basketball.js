const legends=[
 ['Hakeem Olajuwon',99,71],['Moses Malone',97,43],['James Harden',95,85],
 ['Clyde Drexler',93,80],['Tracy McGrady',92,87],['Yao Ming',91,45],['Calvin Murphy',91,74]
]
let courtActive=false,arena,courtFrame,shooter,spot=0,attempts,points,made,charging=null,flying=false
const court=$('#court'),shoot=$('#shoot'),positions=[[0,-8.5],[-5.6,-7.85],[0,-5.3]]
const hoopZ=-12.72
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
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
 }
 const floor=art(1536,2560,c=>{
  const crimson='#b40a31'
  c.fillStyle=crimson;c.fillRect(0,0,1536,2560)
  c.translate(768,1280);c.scale(80,80)
  c.save();c.beginPath();c.rect(-7.62,-14.32,15.24,28.64);c.clip()
  for(let i=-52;i<52;i++){
   for(let z=-17+Math.random()*2;z<15;z+=2.1){
    c.fillStyle='hsl(33 60% '+(66+Math.random()*13)+'%)';c.fillRect(i*.15,z,.152,2.103)
    c.fillStyle='#9d532c35';c.fillRect(i*.15,z,.009,2.1)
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
 add(new T.PlaneGeometry(19.2,32),floor,0,0,0).rotation.x=-Math.PI/2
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
   block(s*(10.3+r),y-.2,0,.84,.45,33,black)
   for(let i=-33;i<=33;i++){
    if(i%12===0)continue
    for(const side of [false,true]){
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
  for(const h of [1,6,10])block(s*(10+h*1.42),h,0,.2,.26,34,red)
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
 const lamp=new T.DirectionalLight(0xffffff,2.3)
 lamp.position.set(3,8,3);scene.add(lamp,new T.HemisphereLight(0xffedd9,0x652e24,1.6))
 function draw(pos,rotation=0){
  if(renderer.domElement.width!==Math.floor(innerWidth*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(innerHeight*renderer.getPixelRatio()))renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  const [x,z]=positions[spot]
  ball.visible=!!shooter
  if(shooter){
   camera.fov=innerHeight<520?76:62
   camera.position.set(x,1.72,z)
   camera.lookAt(0,2.32,hoopZ)
   if(pos){
    ball.position.copy(pos)
    const offset=pos.clone().sub(camera.position)
    const elevation=Math.atan2(offset.y,Math.hypot(offset.x,offset.z))
    camera.rotateX(Math.max(0,elevation-.39)*.85)
   }else ball.position.set(0,-.22,0).add(new T.Vector3(0,0,-.9).applyQuaternion(camera.quaternion)).add(camera.position)
   ball.rotation.x=rotation
  }else{
   camera.fov=65
   camera.position.set(7.5,5,9)
   camera.lookAt(0,1,-4)
  }
  camera.updateProjectionMatrix()
  if(shooter)camera.projectionMatrix.elements[9]=-.14
  renderer.render(scene,camera)
 }
 return {draw,ball}
}

function enterCourt(){
 atFork=false;courtActive=true
 tunnelMusic.pause()
 $('#fork').hidden=true
 $('.tunnelBar').hidden=true
 if(!tunnel){backToFork();return}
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
 cancelAnimationFrame(courtFrame)
 $('#sports canvas').style.filter=''
 courtActive=false;charging=null;flying=false;shooter=null
 court.hidden=true
 $('.tunnelBar').hidden=false
}
function backToFork(){
 stopCourt()
 arrive()
 setTunnelSound(!muted)
}
function showRoster(){
 cancelAnimationFrame(courtFrame)
 charging=null;flying=false;shooter=null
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
  shooter=player
  made=attempts=points=0
  $('#roster').hidden=true
  $('#practice').hidden=false
  $('#changePlayer').style.visibility='visible'
  $('#scoreboard b').textContent=player[0]
  updateScore();moveTo(0);shoot.focus()
 }
 $('#players').append(btn)
}
function updateScore(){
 $('#scoreboard span').textContent=made+' / '+attempts+' made · '+points+' PTS'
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
 if(!shooter||flying||charging!==null)return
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
 const origin=arena.ball.position.clone()
 const [x,z]=positions[spot]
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
   scored=true;attempts++
   if(hit){made++;points+=spot?3:1}
   updateScore()
   $('#shotFeedback').textContent=hit?(spot?'Swish! +3':'Swish! +1'):error<0?'Too early':'Too late'
  }
  if(t>flight){
   const past=t-flight
   const drift=Math.min(.24,past*1.1)
   p.copy(target).addScaledVector(direction,drift)
   p.y=3.05+(velocity.y-9.81*flight)*past-4.905*past*past
  }
  if(p.y<=.12){flying=false;arena.draw();return}
  arena.draw(p,t*8)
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
 if(shooter&&e.code==='Space'){e.preventDefault();if(!e.repeat)charge()}
})
document.addEventListener('keyup',e=>{if(e.code==='Space')release()})
$('#changePlayer').onclick=showRoster
$('#toFork').onclick=backToFork
window.addEventListener('resize',()=>{if(courtActive&&!court.hidden&&!flying)arena.draw()})
