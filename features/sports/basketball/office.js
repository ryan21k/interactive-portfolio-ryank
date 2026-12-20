const office=$('#office')
const offers=[
 {name:'J. Ellis',position:'Guard',years:3,cost:12},
 {name:'D. Banks',position:'Forward',years:2,cost:18},
 {name:'M. Reyes',position:'Center',years:4,cost:9}
]
let simulationTimer,officeScreen='gm'
function drawOffers(){
 $('#offers').innerHTML=offers.map(o=>`<span>${o.name}<b>${o.signed?'Signed':'$'+o.cost+'M'}</b></span>`).join('')
}
pages.Contracts=()=>`<small>SIMULATED • ANNUAL SALARY</small>
 <p>Try signing a player to see how your projected wins change.</p>`+
 offers.map((o,i)=>`<button data-offer="${i}" aria-pressed="${!!o.signed}">
 <span>${o.name} · ${o.position}<br><small>${o.years} years · $${o.cost}M / yr</small></span>
 <b>${o.signed?'Undo':'Sign +'}</b></button>`).join('')+
 `<p>Annual commitments · $${offers.reduce((sum,o)=>sum+(o.signed?o.cost:0),0)}M</p>`
modal.addEventListener('click',event=>{
 const btn=event.target.closest('[data-offer]')
 if(!btn)return
 const i=btn.dataset.offer
 offers[i].signed=!offers[i].signed
 $('article').innerHTML=pages.Contracts()
 document.querySelectorAll('[data-offer]')[i].focus()
 drawOffers()
 simulateSeason()
})
function simulateSeason(){
 const base=38+offers.reduce((sum,o)=>sum+(o.signed?o.cost/3:0),0)
 const samples=Array.from({length:20},()=>Math.round(base+Math.random()*16-8))
 $('#projection').textContent=Math.round(samples.reduce((a,b)=>a+b,0)/samples.length)+' / 82'
 const graph=$('#analytics polyline')
 graph.setAttribute('points',samples.map((wins,i)=>[i*240/19,62-(wins-28)*1.8].join(',')).join(' '))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  graph.getAnimations().forEach(a=>a.cancel())
  graph.animate([{strokeDasharray:'700',strokeDashoffset:700},{strokeDasharray:'700',strokeDashoffset:0}],{duration:1100})
 }
}
function centerMonitor(id,smooth=false){
 officeScreen=id
 const view=$('#deskView'),screen=$('#'+id)
 view.scrollTo({left:screen.offsetLeft+(screen.offsetWidth-view.clientWidth)/2,
  behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})
}
function visitOffice(){
 if(!office.hidden)return
 sports.inert=true
 office.hidden=false
 drawOffers()
 centerMonitor('gm')
 simulateSeason()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  simulationTimer=setInterval(simulateSeason,3600)
 $('#gm').focus({preventScroll:true})
}
function leaveOffice(){
 clearInterval(simulationTimer)
 office.hidden=true
 sports.inert=false
 $('#boxOffice').focus({preventScroll:true})
}
$('#analytics').onclick=simulateSeason
$('#leaveOffice').onclick=leaveOffice
for(const button of document.querySelectorAll('[data-screen]')){
 button.onclick=()=>centerMonitor(button.dataset.screen,true)
}
window.addEventListener('resize',()=>{if(!office.hidden)centerMonitor(officeScreen)})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!office.hidden&&!modal.open)leaveOffice()
})
