const projects=[
 ['GMVision','NBA trade simulator','#ffab61','#713749',
  '<circle cx="32" cy="32" r="21" fill="currentColor"/><path d="M12 26Q32 38 52 26M25 12L39 52M13 41Q39 31 40 13M22 50Q30 32 51 39" fill="none"/>'],
 ['IronSight','AI squat analysis','#b99aff','#49327c',
  '<path fill="currentColor" d="M5 28H59V36H5Z M10 20H17V44H10Z M47 20H54V44H47Z M17 14H25V50H17Z M39 14H47V50H39Z" transform="rotate(-28 32 32)"/><path d="M6 19V7H18M46 57H58V45" stroke="white" fill="none"/>'],
 ['Kumon CICO','Check-in & operations','#6ee5ea','#225279',
  '<path fill="currentColor" d="M10 12H54V52H10Z"/><path fill="white" d="M15 18H49V46H15Z"/><path d="M21 23V41M26 23V41M34 23V41M42 23V41M30 23V41M39 23V41"/><path stroke="#ff4871" d="M7 31H57"/>'],
 ['80° Boba','Point of sale','#ff99b9','#733451',
  '<path fill="white" d="M33 22L42 4H48L39 22Z"/><path fill="currentColor" d="M15 20H49L44 56H20Z"/><path fill="white" d="M12 15H52V22H12Z"/><path stroke="white" d="M21 26L22 35"/>'+[[26,45],[34,48],[39,39],[30,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join('')]
]
pages['Kumon CICO']=pages.Kumon
pages['80° Boba']=()=>`<h3>Boba point-of-sale system</h3><p>80° Boba is a point-of-sale system for a boba shop.</p>${link('https://squad-80-pos.onrender.com/','Open live POS')}${go('Projects','All projects')}`
let terminalTimer,projectIndex=0
function stopTerminal(){clearTimeout(terminalTimer);projectResize.disconnect()}
modal.addEventListener('close',()=>{stopTerminal();projectIndex=0})
function showProjects(boot){
 $('#heading').textContent='Projects'
 const panel=$('article')
 panel.replaceChildren()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 if(!boot||matchMedia('(prefers-reduced-motion: reduce)').matches)return gallery()
 const rect=$('.dot[data-page="Projects"]').getBoundingClientRect()
 modal.animate([{transform:`translate(${rect.x+rect.width/2-innerWidth/2}px,${rect.y+rect.height/2-innerHeight/2}px) scale(.25)`,opacity:0},{transform:'none',opacity:1}],{duration:350,easing:'ease-out'})
 panel.innerHTML='<div class="console"><div class="logs" aria-hidden="true"></div><div class="bootStatus"><span role="status">Loading projects…</span><button id="skipBoot">Skip intro ↵</button></div></div>'
 $('#skipBoot').onclick=gallery
 $('#skipBoot').focus()
 const logs=$('.logs')
 // Display-only shell output. No commands are executed.
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 const lines=['$ cd ~/portfolio/projects',pick(['$ ls -1','$ tree -L 1','$ find . -type d -depth 1']),...projects.map(([name])=>'  ./'+name),pick(['$ npm run build','$ ./compile --parallel','$ make gallery'])]
 for(const [name] of projects){
  const key=Math.random().toString(16).slice(2,9)
  const bars=[3,8,13,18].map(n=>'  ['+'█'.repeat(n)+'·'.repeat(18-n)+'] '+Math.round(n/18*100)+'%')
  lines.push('  '+key+'  '+pick(['packing','indexing','rendering'])+'  '+name,...bars,'✓ '+name+' ready')
 }
 lines.push('$ ./launch --view=cards','✓ 4/4 projects mounted')
 function tick(){
  const line=lines.shift()
  const row=document.createElement('div')
  row.className=line.startsWith('$')?'cmd':line.startsWith('✓')?'done':''
  logs.append(row)
  let i=0
  function type(){
   i+=row.className==='cmd'?2:line.length
   row.textContent=line.slice(0,i)
   logs.scrollTop=logs.scrollHeight
   if(i<line.length)terminalTimer=setTimeout(type,23)
   else terminalTimer=setTimeout(lines.length?tick:gallery,lines.length?(line.includes('%')?24:54):340)
  }
  type()
 }
 tick()
}
function gallery(){
 stopTerminal()
 const panel=$('article')
 panel.innerHTML=`<div class="projectGrid" aria-label="Projects">${projects.map(([name,desc,color,shade,art],i)=>
 `<button class="project" data-page="${name}" style="--ink:${color};--shade:${shade}">
 <span class="cover"><svg viewBox="0 0 64 64" stroke="#1c142f" stroke-width="2.5" aria-hidden="true">${art}</svg></span>
 <span class="caption"><small>0${i+1} / 04</small><b>${name}</b><span>${desc}</span></span>
 </button>`).join('')}</div>
 <div class="projectBottom">${link(github,'More on GitHub')}<div class="slides"><button aria-label="Previous project">←</button><input type="range" aria-label="First visible project" min="0" value="0"><button aria-label="Next project">→</button></div></div>`
 const grid=$('.projectGrid'),cards=[...grid.children],controls=$('.slides')
 const [prev,slider,next]=controls.children
 function sync(){
  const step=cards[1].offsetLeft-cards[0].offsetLeft
  const max=Math.round((grid.scrollWidth-grid.clientWidth)/step)
  controls.hidden=!max
  slider.max=max
  slider.value=Math.round(grid.scrollLeft/step)
  prev.disabled=slider.valueAsNumber===0
  next.disabled=slider.valueAsNumber===max
 }
 function slide(n){
  grid.scrollLeft=cards[Math.max(0,Math.min(cards.length-1,n))].offsetLeft-cards[0].offsetLeft
  sync()
 }
 grid.onscroll=sync
 slider.oninput=()=>slide(slider.valueAsNumber)
 prev.onclick=()=>slide(slider.valueAsNumber-1)
 next.onclick=()=>slide(slider.valueAsNumber+1)
 grid.onclick=e=>{projectIndex=cards.indexOf(e.target.closest('.project'))}
 grid.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  cards[cards.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)]?.focus()
 }
 slide(projectIndex)
 cards[projectIndex].focus({preventScroll:true})
 projectResize.disconnect()
 projectResize.observe(grid)
 grid.sync=sync
}
const projectResize=new ResizeObserver(entries=>entries.forEach(({target})=>target.sync()))
modal.addEventListener('close',()=>projectResize.disconnect())
