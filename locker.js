const locker=$('#locker')
const favorites=[
 ['Cristiano Ronaldo','RONALDO',7,'#cc2842','#123e35'],
 ['Neymar','NEYMAR',10,'#ffda53','#115c45'],
 ['Robert Lewandowski','LEWANDOWSKI',9,'#fff9ed','#be1838'],
 ['Sergio Ramos','RAMOS',4,'#1952a5','#ffcd59']
]
for(const [name,label,number,color,trim] of favorites){
 const jersey=document.createElement('div')
 jersey.innerHTML=`<svg viewBox="0 0 130 156" aria-hidden="true">
  <path fill="none" stroke="#d8b38e" stroke-width="3" d="M65 0q14 3 0 13v5L30 35h70L65 18"/>
  <path fill="${color}" d="M46 18Q65 31 84 18L108 26L128 65L105 76L99 64V147H31V64L25 76L2 65L22 26Z"/>
  <path fill="none" stroke="${trim}" stroke-width="6" d="M45 20Q65 38 85 20M5 61L27 71M103 71L125 61M31 140H99"/>
  <path fill="#09032224" d="M31 64L39 53L42 139H31M99 64L91 53L88 139H99"/>
  <g text-anchor="middle" font-family="Arial" font-weight="900" fill="${color==='#cc2842'?'white':trim}">
   <text x="65" y="53" font-size="${label.length>8?8:11}">${label}</text>
   <text x="65" y="112" font-size="53">${number}</text>
  </g></svg><span>${name}</span>`
 $('#jerseys').append(jersey)
}
const positionsOnPitch=[
 ['Center-back','Cover the middle, track runs and protect the goal.'],
 ['Right-back','Defend the right flank and support attacks out wide.'],
 ['Central defensive midfielder','Shield the back line and connect defense to midfield.']
]
const markers=[...document.querySelectorAll('#halfPitch button')]
function showPosition(index){
 markers.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index))
 const [role,detail]=positionsOnPitch[index]
 $('#roleDetails').innerHTML=`<b>${role}</b><p>${detail}</p>`
}
markers.forEach((btn,i)=>btn.onclick=()=>showPosition(i))
$('#openLocker').onclick=()=>{
 $('#pitchMenu').hidden=$('#returnFork').hidden=true
 locker.hidden=false
 locker.scrollTop=0
 showPosition(0)
 $('#closeLocker').focus({preventScroll:true})
}
function closeLocker(){
 locker.hidden=true
 $('#pitchMenu').hidden=$('#returnFork').hidden=false
 stadium(1)
 $('#openLocker').focus({preventScroll:true})
}
$('#closeLocker').onclick=closeLocker
