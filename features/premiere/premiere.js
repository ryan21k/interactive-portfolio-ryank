// The opening screen is independent of the room's own navigation and audio.
const openTV=(()=>{
 const find=id=>document.getElementById(id)
 const screen=find('premiere'),room=document.querySelector('main')
 const returning=['#return','#gym-return','#music','#room'].includes(location.hash)||history.state?.gym||history.state?.garage
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const picks=[
  ['Ryan’s Room','Interactive portfolio','Step into my room. Explore my projects, shoot hoops in Houston, or take a spin around the world. Every glowing dot opens something new.','assets/images/room.png'],
  ['Friends','Comedy · New York City','Six friends navigate work, love and the occasional apartment swap. Somehow, there’s always time for one more coffee at Central Perk.','features/premiere/friends.svg'],
  ['The Office','Workplace comedy · Scranton','A documentary crew follows the employees of Dunder Mifflin, where selling paper competes with elaborate pranks and very long meetings.','features/premiere/office.svg'],
  ['Abbott Elementary','Workplace comedy · Philadelphia','A group of Philadelphia teachers finds inventive ways to support their students, even when the school budget barely covers the basics.','features/premiere/abbott.svg'],
  ['Ted Lasso','Sports comedy · Richmond','An American football coach takes charge of an English soccer club. He has a lot to learn about the sport and a few ideas about building a team.','features/premiere/ted.svg']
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
  card.innerHTML='<img alt="" src="'+src+'"><span>'+name+'</span>'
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
  const [name,genre,summary,src]=picks[i]
  find('keyArt').style.backgroundImage='url("'+src+'")'
  find('featureTitle').textContent=name
  find('featureTitle').className='pick'+i
  find('series').textContent=i?'RYAN’S TOP PICKS':'A RYAN KAPPIL ORIGINAL'
  find('ranking').innerHTML=i?genre:'<b>#1</b> Trending in the US'
  find('synopsis').textContent=summary
  find('playRoom').textContent=i?'← Ryan’s Room':'▶　Play'
  find('previewRoom').hidden=!!i
  list()
 }
 find('streamHome').onclick=()=>{listed=false;choose(0)}
 find('streamList').onclick=()=>{listed=!listed;list()}
 find('savePick').onclick=()=>{
  if(saved.has(active))saved.delete(active)
  else saved.add(active)
  try{localStorage.setItem('ryan-picks',JSON.stringify([...saved]))}catch{}
  list()
 }
 const art=find('keyArt'),poster=cards[0].querySelector('img')
 let shot=0,automatic=false
 function stopTrailer(){
  clearTimeout(delay)
  preview=automatic=false
  art.replaceChildren()
  if(poster.getAttribute('src')!==picks[0][3])poster.src=picks[0][3]
  art.classList.remove('previewing')
  find('previewRoom').textContent='Trailer'
  find('previewRoom').setAttribute('aria-pressed','false')
 }
 function trailer(auto=false){
  if(booting||preview)return
  clearTimeout(delay)
  preview=true;automatic=auto;shot=0
  find('previewRoom').textContent='Stop trailer'
  find('previewRoom').setAttribute('aria-pressed','true')
  function next(){
   if(shot===scenes.length){stopTrailer();return}
   const [label,file]=scenes[shot++]
   const img=new Image()
   img.alt=label
   img.src='assets/images/trailer/'+file+'.jpg'
   const caption=document.createElement('span')
   caption.textContent=label
   if(active)poster.src=img.src
   else{
    art.classList.add('previewing')
    art.replaceChildren(img,caption)
   }
   delay=setTimeout(next,1950)
  }
  next()
 }
 function hover(){
  if((!active||this===cards[0])&&!preview&&!motion.matches&&matchMedia('(hover:hover)').matches){
   clearTimeout(delay)
   delay=setTimeout(()=>trailer(true),350)
  }
 }
 function unhover(){
  if(!preview||automatic)stopTrailer()
 }
 for(const el of [cards[0],find('featureTitle')]){
  el.onmouseenter=hover;el.onmouseleave=unhover
 }
 find('previewRoom').onclick=()=>preview?stopTrailer():trailer()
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
 find('directRoom').onclick=enter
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
