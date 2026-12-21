// The opening screen is independent of the room's own navigation and audio.
const openTV=(()=>{
 const find=id=>document.getElementById(id)
 const screen=find('premiere'),room=document.querySelector('main')
 const returning=['#return','#gym-return','#music','#room'].includes(location.hash)||history.state?.gym||history.state?.garage
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const picks=[
  ['Ryan’s Room','Interactive portfolio','Step into my room. Explore my projects, shoot hoops in Houston, or take a spin around the world. Every glowing dot opens something new.','assets/images/room.png'],
  ['Friends','Comedy · New York City','Six friends navigate work, love and the occasional apartment swap. Somehow, there’s always time for one more coffee at Central Perk.','features/premiere/friends.jpg'],
  ['The Office (US)','Workplace comedy · Scranton','A documentary crew follows the employees of Dunder Mifflin, where selling paper competes with elaborate pranks and very long meetings.','features/premiere/office.jpg'],
  ['Abbott Elementary','Workplace comedy · Philadelphia','A group of Philadelphia teachers finds inventive ways to support their students, even when the school budget barely covers the basics.','features/premiere/abbott.jpg'],
  ['Ted Lasso','Sports comedy · Richmond','An American football coach takes charge of an English soccer club. He has a lot to learn about the sport and a few ideas about building a team.','features/premiere/ted.jpg']
 ]
 // Stream Apple's public pilot previews and Ted Lasso promo directly, including on file://.
 const shows=[
  null,
  ['friends','https://video-ssl.itunes.apple.com/itunes-assets/Video126/v4/73/c6/4b/73c64b49-4247-d485-f22a-cea5956c3351/mzvf_13248191714180450083.640x478.h264lc.U.p.m4v'],
  ['office','https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/96/15/ea/9615eaee-76a8-f153-6613-23fa9a6a0c2d/mzvf_17300558570068542521.640x480.h264lc.U.p.m4v'],
  ['abbott','https://video-ssl.itunes.apple.com/itunes-assets/Video116/v4/1c/5b/79/1c5b793b-b548-e116-4bc4-f4f158f593f1/mzvf_5125768708662525883.640x478.h264lc.U.p.m4v'],
  ['ted','https://play-edge.itunes.apple.com/WebObjects/MZPlayLocal.woa/hls/subscription/playlist.m3u8?cc=US&svcId=tvs.vds.4105&a=6789654568&isExternal=true&brandId=tvs.sbd.4000&id=1460337941&l=en-US&aec=UHD']
 ]
 const scenes=[
  ['Build something','projects'],['Pick a ride','garage'],['Take the pitch','pitch'],
  ['Train with IronSight','gym'],['Explore the world','travel'],['Open my bookshelf','books']
 ]
 let saved=new Set(),active=0,listed=false,preview=false,delay,sequence,booting=false
 try{saved=new Set(JSON.parse(localStorage.getItem('ryan-picks')||'[]'))}catch{}
 let fromTV=false
 screen.hidden=!!returning
 room.inert=!returning
 const cards=picks.map(([name,,,src],i)=>{
  const card=document.createElement('button')
  card.className='pick pick'+i
  card.setAttribute('aria-label',name)
  card.innerHTML='<img alt="" src="'+src+'">'+(i?'':'<span>'+name+'</span>')
  card.onclick=()=>{
   listed=false
   choose(i)
   screen.scrollTop=0
   find('featureTitle').focus({preventScroll:true})
  }
  return card
 })
 function list(){
  const row=find('titles')
  find('pickTitle').textContent=listed?'My List':'Ryan’s Top Picks'
  find('streamHome').setAttribute('aria-pressed',String(!listed))
  find('streamList').setAttribute('aria-pressed',String(listed))
  row.replaceChildren(...cards.filter((_,i)=>!listed||saved.has(i)))
  if(!row.children.length)row.textContent='Your list is empty. Select + on a title to save it here.'
  cards.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===active)))
  const button=find('savePick'),added=saved.has(active)
  button.textContent=added?'✓':'＋'
  button.title=added?'Remove from My List':'Add to My List'
  button.setAttribute('aria-label',button.title)
 }
 function choose(i){
  stopTrailer()
  active=i
  display(i)
  list()
 }
 function display(i){
  const [name,genre,summary,cover]=picks[i]
  const src=i?'assets/images/trailer/'+shows[i][0]+(i===1?1:0)+'.jpg':cover
  find('keyArt').style.backgroundImage='url("'+src+'")'
  find('featureTitle').textContent=name
  find('featureTitle').className='pick'+i
  find('series').textContent=i?'RYAN’S TOP PICKS':'A RYAN KAPPIL ORIGINAL'
  find('ranking').innerHTML=i?genre:'<b>#1</b> Trending in the US'
  find('synopsis').textContent=summary
  find('playRoom').textContent=i?'← Ryan’s Room':'▶　Play'

 }
 find('streamHome').onclick=()=>{listed=false;choose(0)}
 find('streamList').onclick=()=>{listed=!listed;list()}
 find('savePick').onclick=()=>{
  if(saved.has(active))saved.delete(active)
  else saved.add(active)
  try{localStorage.setItem('ryan-picks',JSON.stringify([...saved]))}catch{}
  list()
 }
 const art=find('keyArt'),toggle=find('previewRoom')
 let automatic=false,stream,hlsReady,frameTimer,session=0
 function stopTrailer(){
  session++
  clearTimeout(delay)
  clearTimeout(frameTimer)
  stream?.destroy()
  stream=null
  const video=art.querySelector('video')
  if(video){
   video.pause()
   video.removeAttribute('src')
   video.load()
  }
  if(preview)display(active)
  find('feature').style.height=''
  preview=automatic=false
  art.replaceChildren()
  art.classList.remove('previewing')
  toggle.textContent='Trailer'
  toggle.setAttribute('aria-pressed','false')
 }
 function loadHls(){
  if(!hlsReady)hlsReady=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://cdn.jsdelivr.net/npm/hls.js@1.6.13/dist/hls.light.min.js'
   script.onload=()=>resolve(window.Hls)
   script.onerror=()=>{hlsReady=null;reject(new Error('HLS unavailable'))}
   document.head.append(script)
  })
  return hlsReady
 }
 async function playVideo(url,token){
  const video=document.createElement('video')
  video.muted=true
  video.playsInline=true
  video.autoplay=true
  video.onplaying=()=>{
   if(token!==session)return
   clearTimeout(delay)
   clearTimeout(frameTimer)
   video.classList.add('playing')
  }
  video.onended=()=>{if(token===session)stopTrailer()}
  // Leave the local preview running if playback never starts.
  video.onerror=()=>{if(video.classList.contains('playing'))video.onended()}
  art.append(video)
  if(url.includes('.m3u8')&&window.MediaSource){
   const Hls=await loadHls().catch(()=>null)
   if(token!==session)return
   if(!Hls?.isSupported()){video.src=url;return}
   stream=new Hls({maxBufferLength:12})
   stream.on(Hls.Events.ERROR,(_,error)=>{if(error.fatal)video.onerror()})
   stream.loadSource(url)
   stream.attachMedia(video)
  }else video.src=url
 }
 function trailer(i,auto=false){
  if(booting||preview)return
  clearTimeout(delay)
  const token=++session
  preview=true
  automatic=auto
  // Keep the hovered card under the pointer while the feature copy changes.
  if(auto)find('feature').style.height=find('feature').offsetHeight+'px'
  display(i)
  toggle.textContent='Stop trailer'
  toggle.setAttribute('aria-pressed','true')
  art.classList.add('previewing')
  const img=new Image(),caption=document.createElement('span')
  art.append(img,caption)
  let shot=0
  function next(){
   const [label,file]=i?[picks[i][0],shows[i][0]+(shot+1)]:scenes[shot]
   img.alt=label
   img.src='assets/images/trailer/'+file+'.jpg'
   caption.textContent=label
   if(++shot<(i?4:scenes.length))frameTimer=setTimeout(next,i?2600:1950)
  }
  next()
  delay=setTimeout(stopTrailer,i?10400:scenes.length*1950)
  if(i&&navigator.onLine)playVideo(shows[i][1],token)
 }
 for(const el of [...cards,find('featureTitle')]){
  el.onmouseenter=()=>{
   if(preview||motion.matches||!matchMedia('(hover:hover)').matches)return
   clearTimeout(delay)
   delay=setTimeout(()=>trailer(el===find('featureTitle')?active:cards.indexOf(el),true),350)
  }
  el.onmouseleave=()=>{if(!preview||automatic)stopTrailer()}
 }
 toggle.onclick=()=>preview?stopTrailer():trailer(active)
 async function enter(){
  clearTimeout(sequence)
  stopTrailer()
  screen.hidden=true
  if(fromTV){
   fromTV=false
   await zoomPortal(true,'tv')
   room.inert=false
   document.querySelector('.dot[data-page="TV"]').focus({preventScroll:true})
   return
  }
  room.inert=false
  history.replaceState({inRoom:true},'',location.href)
  find('menu').focus({preventScroll:true})
  if(!motion.matches)room.animate([{opacity:0},{opacity:1}],650)
 }
 function boot(){
  if(active){listed=false;choose(0);return}
  if(fromTV){enter();return}
  if(booting)return
  booting=true
  setRoomSound(true)
  stopTrailer()
  find('browse').hidden=true
  const panel=find('bootRoom'),logs=find('bootLines'),message=find('welcome')
  panel.hidden=false
  find('skipSequence').focus({preventScroll:true})
  function welcome(){
   logs.hidden=true
   message.hidden=false
   if(!motion.matches)message.animate([{opacity:0},{opacity:1}],350)
   sequence=setTimeout(enter,4800)
  }
  if(motion.matches){welcome();return}
  // Simulated terminal output only. Nothing is executed.
  const modules=['room','travel','sports','projects','experience','music','garage','gym']
  const lines=['$ cd ~/ryan/portfolio','$ ./configure --mode=interactive','✓ file system ready']
  for(const name of modules){
   const hash=Math.random().toString(16).slice(2,10)
   lines.push('$ mount ./features/'+name,'  '+hash+'  [████████████] 100%','✓ '+name+' ready')
  }
  lines.push('$ run checks','✓ 8/8 modules online','$ launch room')
  let i=0
  function print(){
   logs.textContent=lines.slice(Math.max(0,i-13),++i).join('\n')
   sequence=setTimeout(i===lines.length?welcome:print,i===lines.length?350:55+Math.random()*42)
  }
  sequence=setTimeout(print,400)
 }
 find('playRoom').onclick=boot
 find('directRoom').onclick=()=>{
  if(!fromTV)setRoomSound(true)
  enter()
 }
 find('skipSequence').onclick=enter
 screen.onkeydown=e=>{
  if(e.key!=='Escape')return
  if(booting)enter()
  else if(preview)stopTrailer()
  else if(active||listed){listed=false;choose(0)}
  else if(fromTV)enter()
 }
 choose(0)
 return async function(){
  if(portalBusy||!screen.hidden)return
  await zoomPortal(false,'tv')
  room.inert=true
  fromTV=true
  booting=listed=false
  find('bootRoom').hidden=true
  find('browse').hidden=false
  find('directRoom').textContent='← Back to room'
  choose(0)
  screen.hidden=false
  screen.scrollTop=0
  find('directRoom').focus({preventScroll:true})
  if(!motion.matches)find('browse').animate([{opacity:0},{opacity:1}],300)
 }
})()
