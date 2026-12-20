const $ = s => document.querySelector(s)
const icons = {
  'About':['#ffab81','M5 2h6v2h1v5h-2v1H6V9H4V4h1z M4 11h8v1h2v3H2v-3h2z','M4 6V3h2V2h5v1h1v3h-2V5H6v1z M2 15v-3h3v-1h1v2h4v-2h2v1h2v3z'],
  Projects:['#ffbd54','M1 3h6v2h8v9H1z','M1 7h14v2H1z'],
  Experience:['#bd97ff','M1 5h14v9H1z M5 5V2h6v3h-1V3H6v2z','M1 8h14v1H1z M7 8h2v3H7z'],
  Resume:['#f6edd8','M3 1h7v2h2v2h1v10H3z','M5 6h6v1H5z M5 9h6v1H5z M5 12h4v1H5z'],
  Contact:['#ff91ac','M1 3h14v11H1z','M1 4h2v1h2v1h2v1h2V6h2V5h2V4h2v2h-2v1h-2v1H9v1H7V8H5V7H3V6H1z']
}
for(const [page,[color,base,detail]] of Object.entries(icons)){
  $('nav').innerHTML += `<button data-page="${page}"><svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="${color}" d="${base}"/><path fill="${page==='Projects'?'#ffe89a':'#654268'}" d="${detail}"/></svg>${page}</button>`
}
const spots = [
 [48.5,58,'Projects'],[11,34,'Dream garage'],[16.3,54,'Sports'],[26.5,72,'About'],
 [73.5,66,'Music'],[90,53,'TV'],[93,86,'Gym'],[38,34,'Hiking'],[92,30,'Experience']
]
for(const [x,y,page] of spots){
  $('#scene').innerHTML+=`<button class="dot" style="left:${x}%;top:${y}%" data-page="${page}"><span>${page}</span></button>`
}
function layout(){
  const room = $('#world')
  room.scrollLeft = room.scrollWidth*.485-room.clientWidth/2
  $('#hint').textContent = room.scrollWidth>room.clientWidth?'Swipe to explore • Tap a dot':'Click the glowing dots to explore'
}
layout()
window.addEventListener('resize',layout)
const go = (page,label=page)=>`<button data-page="${page}">${label} <b>→</b></button>`
const link = (url,label)=>`<a target="_blank" rel="noopener" href="${url}">${label} <b>↗</b></a>`
const github='https://github.com/ryan21k'
const jobs=[
 ['Changepond Technologies','AI Solutions Intern · May – Aug 2026','I built a React and FastAPI portal for time off and timesheets. I also connected Gemini to a searchable library of internal policies using PostgreSQL and pgvector. Testing and reviews involved over 240 employees.'],
 ['Student Engineers’ Council','Project Developer · Jan 2026 – Present','I maintain two internal platforms at Texas A&M. My search tool lets members find and tag 119 people in event photos.'],
 ['UNT Mechanical Engineering','Machine Learning Research Fellow · May – Jul 2023','I tested linear regression and random forest models against 11,000 experimental observations and built reproducible workflows in Python and C++.']
]
const shows=['Friends','The Office','Abbott Elementary','Ted Lasso']
let channel=0
const pages={
 Explore:()=>[...Object.keys(icons),'Dream garage','Music','TV','Hiking','Sports','Gym'].map(p=>go(p)).join(''),
 Soccer:()=>`<h3>Penalty shootout</h3><p>Pick a corner or shoot down the middle. How many can you score in five shots?</p><div class="goal"><span>🧤</span><i>⚽</i></div><div class="shots">${['Left','Center','Right'].map((d,i)=>'<button data-shot="'+i+'">'+d+'</button>').join('')}</div><p id="score" aria-live="polite">0 goals · 0 of 5 shots</p>`,
 GMVision:()=>`<h3>Would you make the trade?</h3><p>My NBA simulator weighs player performance, age and contracts across 5,173 player-seasons. It checks salary cap constraints and estimates how a trade changes a roster.</p><p>I trained a 150-tree random forest on 360 team-seasons. Its predictions were off by 6.83 wins on average.</p><small>Python · pandas · scikit-learn · NBA API</small>${link(github+'/nba-offseason-simulator','View on GitHub')}${go('Projects','All projects')}`,
 IronSight:()=>`<h3>Squat analysis · In progress</h3><p>I wanted to see what happens during each rep. IronSight tracks body landmarks in a lifting video, smooths out jitter and calculates joint angles to identify the phases of a squat.</p><p>It produces an annotated video and a JSON file for further analysis.</p><small>Python · OpenCV · MediaPipe</small>${link(github+'/iron-sight','View on GitHub')}${go('Projects','All projects')}`,
 Kumon:()=>`<h3>From barcode to attendance report</h3><p>I replaced a paid subscription with a check-in system for 310+ students and 12 employees. Barcode scans record attendance and staff hours, with live alerts and two years of reporting history.</p><small>Next.js · Supabase · Vercel</small>${link('https://kumon-cico.vercel.app/','Open site')}${go('Projects','All projects')}`,
 Experience:()=>jobs.map(([title,date,body])=>`<h3>${title}</h3><small>${date}</small><p>${body}</p>`).join('<hr>'),
 Resume:()=>`<h3>Ryan Kappil</h3><p>Texas A&M University · B.S. Computer Engineering<br>Expected December 2027</p>${link('assets/documents/Ryan-Kappil.pdf','View résumé (PDF)')}<a download href="assets/documents/Ryan-Kappil.pdf">Download résumé ↓</a>`,
 Contact:()=>link('mailto:ryangkappil@gmail.com','ryangkappil@gmail.com')+link('https://www.linkedin.com/in/ryan-kappil/','LinkedIn')+link(github,'GitHub'),
 TV:()=>`<div style="padding:40px 15px;text-align:center;background:#110e24;border:5px solid #53436b"><small>CH 0${channel+1} / 04</small><h3 style="font-size:32px">${shows[channel]}</h3></div><button id="next">Next channel ▷</button>`,
 Hiking:()=>`<h3>Out on the trail</h3><p>When I need a break from screens, I like hiking. The mountain view in this room is my dream backdrop for a day of coding.</p><button id="view">Hide controls for the view</button>`
}
const modal=$('dialog')
let shots=0, goals=0
let portalBusy=false
// Decode large backgrounds while their entrance is playing.
const backgrounds=new Map()
function prepareBackground(name){
 if(backgrounds.has(name))return
 const image=new Image()
 image.src='assets/images/'+name+'.png'
 backgrounds.set(name,image)
 image.decode().catch(()=>backgrounds.delete(name))
}
async function zoomPortal(reverse=false,music=false,gym=false){
 const destination=gym?'gym.html':'garage.html'
 const [cx,cy,w,h]=gym?[.93,.87,.09,.11]:music?[.737,.65,.062,.13]:[.112,.35,.145,.253]
 if(portalBusy)return
 modal.close()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(!reverse&&!music)location.href=destination
  return
 }
 portalBusy=true
 const scene=$('#scene'), room=$('#world')
 // The menu can open the garage while the painting is offscreen on phones.
 const posterX=scene.offsetWidth*cx
 if(posterX<room.scrollLeft||posterX>room.scrollLeft+room.clientWidth)
  room.scrollLeft=posterX-room.clientWidth/2
 const rect=scene.getBoundingClientRect()
 const scale=Math.max(innerWidth/(rect.width*w),innerHeight/(rect.height*h))
 function frame(k,progress){
  const x=(innerWidth/2-rect.left)*progress-posterX*(k-1+progress)
  const y=(innerHeight/2-rect.top)*progress-rect.height*cy*(k-1+progress)
  return `translate3d(${x}px,${y}px,0) scale(${k})`
 }
 document.body.classList.add('entering')
 document.body.classList.toggle('returning',reverse)
 $('main').inert=true
 try{
  await scene.animate([
   {transform:frame(1,0),easing:'cubic-bezier(.45,0,.15,1)'},
   {transform:frame(scale,1),offset:.75,easing:'ease-in'},
   {transform:frame(scale*1.65,1)}
  ],{duration:1200,fill:'forwards',direction:reverse?'reverse':'normal'}).finished
 }finally{
  if(reverse||music)resetRoom()
  else{
   history.replaceState({garage:!gym,gym},'')
   location.href=destination+'#arrival'
  }
 }
}
function resetRoom(){
 if(!portalBusy)return
 $('#scene').getAnimations().forEach(a=>a.cancel())
 document.body.classList.remove('entering','returning')
 $('main').inert=false
 portalBusy=false
}
window.addEventListener('pageshow',e=>{
 if(e.persisted)resetRoom()
 const gym=location.hash==='#gym-return'||history.state?.gym
 if(gym||location.hash==='#return'||history.state?.garage){
  history.replaceState(null,'',location.href.split('#')[0])
  zoomPortal(true,false,gym)
 }
})
const coffee=$('#coffee')
let coffeeBusy=false
async function overhead(leaving=false,contact=false){
 if(coffeeBusy)return
 coffeeBusy=true
 if(!leaving){
  modal.close()
  const world=$('#world'),dot=$('.dot[data-page="About"]')
  if(dot.getBoundingClientRect().left<0 || dot.getBoundingClientRect().right>innerWidth)
   world.scrollLeft=dot.offsetLeft-innerWidth/2
  coffee.showModal()
  coffee.scrollTop=0
 }
 const dot=$('.dot[data-page="About"]').getBoundingClientRect()
 const cup=coffee.querySelector('.cup')
 const x=dot.left+dot.width/2-innerWidth/2,y=dot.top+dot.height/2-cup.getBoundingClientRect().top-cup.offsetHeight/2
 const size=$('#scene').offsetHeight*.06/cup.offsetWidth
 const options={duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:leaving?550:850,
  direction:leaving?'reverse':'normal',easing:'cubic-bezier(.42,0,.23,1)'}
 const animations=[
  cup.animate([
   {transform:`translate(${x}px,${y}px) scale(${size}) rotateX(79deg)`,opacity:0},
   {transform:`translate(${x*.62}px,${y*.95}px) scale(.3) rotateX(56deg)`,opacity:1,offset:.34},
   {transform:'none',offset:.85},{transform:'none'}],options),
  // Keep the full-screen desk flat. Only the mug needs perspective motion.
  coffee.querySelector('.desktopWood').animate([
   {opacity:0},{opacity:1,offset:.7},{opacity:1}],options),
  coffee.querySelector('.bio').animate([{opacity:0},{opacity:0,offset:.68},{opacity:1}],options),
  $('#coffeeBack').animate([{opacity:0},{opacity:0,offset:.7},{opacity:1}],options)
 ]
 await Promise.all(animations.map(a=>a.finished))
 if(leaving)coffee.close()
 coffeeBusy=false
 if(contact)openPage('Contact')
}
$('#coffeeBack').onclick=()=>overhead(true)
$('#coffeeContact').onclick=()=>overhead(true,true)
coffee.oncancel=e=>{e.preventDefault();overhead(true)}
function openPage(page,fromMonitor=false){
 if(page==='Sports'){enterSports();return}
 stopTerminal()
 if(page==='About'){overhead();return}
 modal.classList.toggle('workspace',page==='Projects')
 if(page==='Projects'){showProjects(fromMonitor);return}
 if(page==='Music'){openMusic();return}
 if(page==='Gym'){zoomPortal(false,false,true);return}
 if(page==='Dream garage'){zoomPortal();return}
 shots=goals=0
 $('#heading').textContent=page==='Kumon'?'Kumon CICO':page
 $('article').innerHTML=pages[page]()
 if(!modal.open) modal.showModal()
 modal.scrollTop=0
 $('#close').focus()
}
document.addEventListener('click',e=>{
 if(document.body.classList.contains('view')){document.body.classList.remove('view');return}
 const page=e.target.closest('[data-page]')?.dataset.page
 if(page)openPage(page,!!e.target.closest('.dot'))
 if(e.target.hasAttribute('data-shot') && shots<5){
   const aim=Number(e.target.dataset.shot), keeper=Math.floor(Math.random()*3)
   shots++
   if(aim!==keeper) goals++
   $('.goal span').style.left=(keeper*35+15)+'%'
   const ball=$('.goal i')
   ball.style.left=(aim*35+15)+'%'
   ball.animate([{left:'50%',top:'85%',scale:1.6},{top:'28%',scale:1}],{duration:350})
   $('#score').textContent=(aim===keeper?'Saved! ':'Goal! ')+goals+' scored · '+shots+' of 5 shots'
   if(shots===5) $('.shots').innerHTML=go('Soccer','Play again')
 }
 if(e.target.id==='next'){channel=(channel+1)%shows.length;openPage('TV');$('#next').focus()}
 if(e.target.id==='view'){modal.close();document.body.classList.add('view')}
 if(e.target===modal||e.target.id==='close')modal.close()
})
document.addEventListener('keydown',()=>document.body.classList.remove('view'))
if(!document.fullscreenEnabled)$('#full').remove()
else $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let audio, timer, beat=0
function play(){
 const note=[57,64,71,72,53,60,67,69,48,55,62,64,55,62,69,71][beat++%16]
 const oscillator=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime
 oscillator.frequency.value=440*2**((note-69)/12)
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(.055,t+.06)
 gain.gain.exponentialRampToValueAtTime(.0001,t+2.4)
 oscillator.connect(gain).connect(audio.destination)
 oscillator.start();oscillator.stop(t+2.5)
}
$('#sound').onclick=()=>{
 audio??=new AudioContext()
 if(timer){clearInterval(timer);timer=null;audio.suspend()}
 else{audio.resume();play();timer=setInterval(play,430)}
 $('#sound').setAttribute('aria-pressed',String(!!timer))
 $('#waves').setAttribute('d',timer?'M16 8q4 4 0 8M19 5q7 7 0 14':'m16 9 6 6m0-6-6 6')
}
