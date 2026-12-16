const bedroom=$('#bedroom'), player=new Audio()
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const titles=['Classic, Pt. 2','Deep in my bag','Burning Bridges','Noble','butterflies']
const genreList=['Rap/Hip-hop','RnB','Pop','Spanish Music','Rock']
let queue=[],cursor=0,active=false,inTransit=false,resumeAmbient=false
const songButtons=tracks.map(([,artist],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML=`<small>0${i+1}</small><div>${titles[i]}<span>${artist}</span></div>`
 btn.onclick=()=>{cursor=queue.indexOf(i);startTrack()}
 $('#songs').append(btn)
 return btn
})
for(const genre of genreList){
 const link=document.createElement('a')
 link.textContent=genre
 link.href='https://music.apple.com/us/search?term='+encodeURIComponent(genre)
 link.target='_blank';link.rel='noopener'
 link.title='Explore '+genre+' on Apple Music'
 $('#genres').append(link)
}
for(let i=0;i<albums.length;i+=2){
 const column=document.createElement('div')
 for(const [artist,title,url,cover] of albums.slice(i,i+2)){
  const link=document.createElement('a')
  link.href=url;link.target='_blank';link.rel='noopener'
  link.title=artist+' • '+title
  const img=new Image()
  link.textContent=title
  img.alt=title
  img.onload=()=>link.replaceChildren(img)
  img.src=cover
  column.append(link)
 }
 column.append(albums[i][0]);$('#covers').append(column)
}
function shuffle(){
 const previous=queue.at(-1)
 queue=tracks.map((_,i)=>i)
 for(let i=queue.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[queue[i],queue[j]]=[queue[j],queue[i]]
 }
 if(previous===queue[0])queue.push(queue.shift())
 cursor=0
}
function status(message){
 $('#trackInfo span').textContent=message
}
let preview=true,failed=0,request=0
async function startTrack(){
 const id=++request,index=queue[cursor]
 const [,artist,url,clip]=tracks[index]
 $('#trackInfo strong').textContent=titles[index]+' · '+artist
 $('#trackInfo a').href=url
 $('#progress').value=0
 songButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 status('Shuffle · Loading…')
 // Optional user-supplied recordings follow the wall order, 1.mp3 through 5.mp3.
 for(const source of [fullTracks[index],clip].filter(Boolean)){
  if(!active||id!==request)return
  preview=source===clip
  player.src=source
  try{
   await player.play()
   return
  }catch(error){
   if(!active||id!==request||error.name==='AbortError')return
   if(error.name==='NotAllowedError'){status('Press play to start');return}
  }
 }
 if(++failed<tracks.length)step(1)
 else status('Audio unavailable · Retry or open Apple Music')
}
function step(direction){
 cursor+=direction
 if(cursor<0)cursor=queue.length-1
 if(cursor===queue.length)shuffle()
 startTrack()
}
player.onended=()=>step(1)
player.onplaying=()=>{
 failed=0
 status(preview?'Shuffle · Apple Music preview':'Shuffle · Full track')
 $('#toggleSong').textContent='Ⅱ'
 $('#toggleSong').setAttribute('aria-label','Pause')
 bedroom.classList.add('playing')
}
player.onpause=()=>{
 $('#toggleSong').textContent='▶'
 $('#toggleSong').setAttribute('aria-label','Play')
 bedroom.classList.remove('playing')
}
player.ontimeupdate=()=>{$('#progress').value=player.currentTime/player.duration*100||0}
$('#progress').oninput=e=>{if(Number.isFinite(player.duration))player.currentTime=player.duration*e.target.value/100}
$('#prevSong').onclick=()=>step(-1)
$('#nextSong').onclick=()=>step(1)
$('#toggleSong').onclick=()=>{
 if(!player.paused)player.pause()
 else if(player.error||!player.currentSrc){failed=0;startTrack()}
 else player.play().catch(()=>startTrack())
}
function wall(id){
 bedroom.dataset.wall=id
 for(const btn of document.querySelectorAll('[data-wall] button[data-wall]'))btn.setAttribute('aria-pressed',btn.dataset.wall===id)
 for(const el of document.querySelectorAll('.wall'))el.inert=!!id&&id!==el.id
}
const narrow=matchMedia('(max-aspect-ratio: 5/4)')
function overview(){wall(narrow.matches?'records':'')}
narrow.onchange=overview
for(const btn of document.querySelectorAll('#wallNav button')){
 btn.onclick=()=>wall(!narrow.matches&&bedroom.dataset.wall===btn.dataset.wall?'':btn.dataset.wall)
}
$('#studio').onclick=e=>{if(e.target.id==='studio')overview()}
async function reveal(reverse){
 if(motion.matches)return
 const opts={duration:760,fill:'both',direction:reverse?'reverse':'normal',easing:'ease-out'}
 const flash=bedroom.animate([{filter:'brightness(4) sepia(.6)'},{filter:'brightness(1)'}],opts)
 const zoom=$('#studio').animate([{scale:1.23},{scale:1}],opts)
 await flash.finished
 flash.cancel();zoom.cancel()
}
async function openMusic(){
 if(active||inTransit)return
 inTransit=active=true
 resumeAmbient=!!timer
 if(timer)$('#sound').click()
 failed=0;shuffle();startTrack()
 overview()
 await zoomPortal(false,true)
 $('main').inert=true
 bedroom.hidden=false
 history.pushState({music:true},'','#music')
 $('#leaveMusic').focus()
 await reveal(false)
 inTransit=false
}
async function closeMusic(){
 if(!active||inTransit)return
 inTransit=true;active=false;request++
 player.pause();player.removeAttribute('src');player.load()
 await reveal(true)
 bedroom.hidden=true
 await zoomPortal(true,true)
 $('main').inert=false
 $('.dot[data-page="Music"]').focus({preventScroll:true})
 if(resumeAmbient)$('#sound').click()
 inTransit=false
}
$('#leaveMusic').onclick=()=>{if(!inTransit)history.back()}
window.addEventListener('popstate',()=>{
 if(history.state?.music&&!active){history.replaceState(null,'',location.href.split('#')[0]);openMusic()}
 else if(active)closeMusic()
})
document.addEventListener('keydown',e=>{
 if(!active||inTransit)return
 if(e.key==='Escape')$('#leaveMusic').click()
})
