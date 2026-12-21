const openTravel=(()=>{
 const dialog=$('#travel'),planet=$('#planet'),stars=$('#stars')
 const trip=$('#trip'),visit=$('#visit')
 const chapters=[...$('#chapters').children]
 const pauseArt=$('#pauseArt')
 pauseArt.onclick=()=>{
  const paused=$('#landscape').classList.toggle('still')
  pauseArt.textContent=paused?'Play art':'Pause art'
 }
 function chapter(index){
  const guide=travelGuides[selected.name]
  chapters.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
  $('#topic').textContent=guide[index*2]
  $('#story').textContent=guide[index*2+1]
  $('#reading').hidden=index!==0
  const landscape=$('#landscape')
  landscape.innerHTML=postcard(selected.name,index)
  landscape.setAttribute('aria-label',guide[index*2]+' illustration')
  if(trip.open&&!reduced.matches&&!landscape.classList.contains('still'))landscape.firstElementChild.animate(
   [{opacity:.25,scale:1.04},{opacity:1,scale:1}],{duration:240,easing:'ease-out'})
 }
 chapters.forEach((button,i)=>button.onclick=()=>chapter(i))
 visit.onclick=()=>{
  if(!selected||trip.open)return
  cancelAnimationFrame(frame)
  globe.quaternion.copy(selected.rotation)
  draw()
  const name=selected.name,guide=travelGuides[name]
  $('#tripTitle').textContent=name
  $('#tripStatus').textContent=selected.title+(name==='Dubai'?' · United Arab Emirates':'')
  $('#reading').href='https://en.wikipedia.org/wiki/'+guide[6]
  chapter(0)
  trip.showModal()
  trip.scrollTop=0
  if(reduced.matches)return
  const rect=planet.getBoundingClientRect()
  const origin=(rect.left+rect.width/2)+'px '+(rect.top+rect.height/2)+'px'
  planet.animate([{transform:'scale(1)'},{transform:'scale(6)'}],{duration:740,easing:'ease-in'})
  trip.animate([{clipPath:'circle(0% at '+origin+')'},{clipPath:'circle(150% at '+origin+')'}],
   {duration:640,delay:290,easing:'ease-in-out',fill:'backwards'})
  $('#landscape').animate([{transform:'scale(1.6)'},{transform:'none'}],{duration:1050,easing:'ease-out'})
  $('#guide').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:380,delay:720,fill:'backwards'})
 }
 $('#backEarth').onclick=()=>trip.close()
 trip.onclose=()=>{
  for(const el of [planet,trip,$('#landscape'),$('#guide')])el.getAnimations().forEach(a=>a.cancel())
  visit.focus({preventScroll:true})
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const lists=[
  ['visited','Visited',[
   ['United States',38,-98],['Canada',57,-106],['Mexico',23,-102],['England',52.5,-1.5],
   ['Turkey',39,35],['India',22,79],['Italy',42.5,12.6]
  ]],
  ['future','Wish list',[
   ['Japan',36,138],['South Korea',36,128],['Brazil',-12,-52],['Morocco',32,-6],
   ['Germany',51,10.4],['Switzerland',46.8,8.2],['Thailand',15,101],['Norway',64,13],
   ['Australia',-25,134],['France',46.8,2],['Dubai',25.2,55.27],['Netherlands',52.2,5.3],
   ['Spain',40,-3],['Portugal',39.5,-8],['Greece',39,22]
  ]]
 ]
 const T=THREE,rad=Math.PI/180,places=[]
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
 camera.position.z=4
 const globe=new T.Group()
 scene.add(globe)
 let renderer,frame,drag,selected,textureReady=false,zoom=1,width,height,radius
 // Three's sphere maps longitude zero to +X, with north along +Y.
 const facing=(lat,lon)=>new T.Quaternion().setFromEuler(new T.Euler(lat*rad,-Math.PI/2-lon*rad,0,'XYZ'))
 const initial=facing(28,-56)
 for(const [kind,title,items] of lists){
  const block=document.createElement('div')
  block.className=kind
  block.innerHTML='<h3>'+title+' <b>'+items.length+'</b></h3><div class="places"></div>'
  $('#destinations').append(block)
  for(const [name,lat,lon] of items){
   const pin=document.createElement('button'),entry=document.createElement('button')
   const rotation=facing(lat,lon)
   const point=new T.Vector3(0,0,1).applyQuaternion(rotation.clone().invert())
   const place={name,rotation,point,pin,entry,title}
   places.push(place)
   pin.className=kind
   pin.setAttribute('aria-label',name)
   pin.tabIndex=-1
   pin.onclick=entry.onclick=()=>focusPlace(place)
   entry.textContent=name
   $('#pins').append(pin)
   block.lastChild.append(entry)
  }
 }
 function loadEarth(){
  const script=document.createElement('script')
  script.src='assets/images/earth.js'
  script.onerror=()=>$('#travelHint').textContent='Earth map unavailable · Select a destination'
  script.onload=()=>{
   new T.TextureLoader().load(window.travelEarth,map=>{
    map.colorSpace=T.SRGBColorSpace
    const material=new T.ShaderMaterial({
     uniforms:{earth:{value:map}},
     vertexShader:`varying vec2 st; varying vec3 n;
      void main(){st=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform sampler2D earth; varying vec2 st; varying vec3 n;
      void main(){
       vec3 normal=normalize(n);
       float light=max(0.,dot(normal,normalize(vec3(-.62,.52,.85))));
       float rim=pow(1.-max(normal.z,0.),3.);
       vec3 surface=texture2D(earth,st).rgb;
       gl_FragColor=vec4(surface*(.24+1.28*light)+vec3(.008,.038,.09)*light+vec3(.14,.52,1.)*rim,1.);
       #include <colorspace_fragment>
      }`
    })
    globe.add(new T.Mesh(new T.SphereGeometry(1,120,80),material))
    textureReady=true
    if(dialog.open)draw()
   },undefined,script.onerror)
  }
  document.head.append(script)
 }
 const v=new T.Vector3()
 function draw(){
  if(!dialog.open)return
  if(textureReady)renderer.render(scene,camera)
  for(const {point,pin} of places){
   v.copy(point).applyQuaternion(globe.quaternion)
   const x=width/2+v.x*radius,y=height/2-v.y*radius
   pin.hidden=v.z<.03||x<0||y<0||x>width||y>height
   if(!pin.hidden)pin.style.transform='translate3d('+(x-11)+'px,'+(y-11)+'px,0)'
  }
 }
 function magnify(value){
  zoom=Math.min(4,Math.max(1,value))
  radius=Math.min(width,height)*.435*zoom
  planet.style.setProperty('--size',radius*2+'px')
  camera.left=-width/(2*radius);camera.right=-camera.left
  camera.top=height/(2*radius);camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  $('#zoomOut').disabled=zoom===1
  $('#zoomIn').disabled=zoom===4
  draw()
 }
 function resize(){
  if(!dialog.open)return
  width=planet.clientWidth;height=planet.clientHeight
  renderer.setSize(width,height,false)
  const ctx=stars.getContext('2d')
  stars.width=innerWidth;stars.height=innerHeight
  for(let i=0;i<innerWidth*innerHeight/1150;i++){
   const x=Math.random()*innerWidth,y=Math.random()*innerHeight
   ctx.fillStyle=i%3?'#fff4de':'#9adfff'
   ctx.globalAlpha=.2+.8*Math.random()
   ctx.fillRect(x,y,1.5,1.5)
   if(i%37===0){ctx.fillRect(x-2,y,6,1);ctx.fillRect(x,y-2,1,6)}
  }
  magnify(zoom)
 }
 function highlight(place){
  selected=place
  visit.hidden=!place
  visit.textContent=place?'Explore '+place.name+' →':''
  for(const p of places){
   for(const el of [p.entry,p.pin])el.setAttribute('aria-pressed',String(p===place))
  }
  $('#travelHint').textContent=place?place.name+' · '+place.title:'Drag to rotate · Select a pin'
 }
 function focusPlace(place){
  cancelAnimationFrame(frame)
  highlight(place)
  const from=globe.quaternion.clone(),to=place?place.rotation:initial,start=performance.now()
  const oldZoom=zoom,target=place?Math.max(zoom,1.1):1
  function turn(now){
   const t=reduced.matches?1:T.MathUtils.clamp((now-start)/720,0,1)
   const ease=t*t*(3-2*t)
   globe.quaternion.slerpQuaternions(from,to,ease)
   magnify(oldZoom+(target-oldZoom)*ease)
   if(t<1)frame=requestAnimationFrame(turn)
  }
  turn(start)
 }
 function rotate(dx,dy){
  cancelAnimationFrame(frame)
  if(selected)highlight(null)
  globe.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy/radius,dx/radius,0))).normalize()
  draw()
 }
 planet.onpointerdown=e=>{
  if(drag||e.button!==0)return
  cancelAnimationFrame(frame)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
  e.target.setPointerCapture(e.pointerId)
 }
 planet.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<4)return
  drag.moved=true;drag.x=e.clientX;drag.y=e.clientY
  rotate(dx,dy)
 }
 planet.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return
  if(drag.moved)planet.addEventListener('click',suppress,{capture:true,once:true})
  drag=null
  function suppress(event){event.stopPropagation()}
  setTimeout(()=>planet.removeEventListener('click',suppress,true),0)
 }
 planet.onkeydown=e=>{
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(delta){e.preventDefault();rotate(delta[0]*32,delta[1]*32)}
 }
 function scale(factor){cancelAnimationFrame(frame);magnify(zoom*factor)}
 planet.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))}
 $('#north').onclick=()=>focusPlace(null)
 $('#zoomIn').onclick=()=>scale(1.4)
 $('#zoomOut').onclick=()=>scale(1/1.4)
 $('#travelExit').onclick=()=>dialog.close()
 dialog.onclose=()=>{cancelAnimationFrame(frame);drag=null}
 window.addEventListener('resize',resize)
 return function(){
  if(dialog.open)return
  dialog.showModal()
  if(!renderer){
   renderer=new T.WebGLRenderer({canvas:planet.querySelector('canvas'),alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
   loadEarth()
  }
  globe.quaternion.copy(initial)
  zoom=1;highlight(null);resize()
  $('#passport').scrollTop=0
  if(!reduced.matches){
   const origin=$('.dot[data-page="Travel"]').getBoundingClientRect()
   dialog.animate([{clipPath:'circle(0% at '+(origin.left+origin.width/2)+'px '+(origin.top+origin.height/2)+'px)'},{clipPath:'circle(150% at 50% 50%)'}],{duration:750,easing:'ease-out'})
   stars.animate([{transform:'scale(.55)',opacity:0},{transform:'none',opacity:1}],1050)
   planet.animate([{transform:'scale(.22)',opacity:0},{transform:'none',opacity:1}],{duration:1100,easing:'cubic-bezier(.22,.7,.18,1)'})
   $('#passport').animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:450,delay:500,fill:'backwards'})
  }
 }
})()
