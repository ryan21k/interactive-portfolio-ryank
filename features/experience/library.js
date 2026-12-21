const openLibrary=(()=>{
 const books=[
  {
   label:'Changepond',org:'Changepond Technologies',role:'AI Solutions Intern',date:'May – August 2026',
   color:'#176269',icon:'M6 6h20v20H6z M11 11h10v10H11z M11 2v4m5-4v4m5-4v4M11 26v4m5-4v4m5-4v4M2 11h4m-4 5h4m-4 5h4m20-10h4m-4 5h4m-4 5h4',
   title:'One place for employee requests',
   text:[
    'I built a portal for time off, leave requests and timesheets across three employee roles using React, FastAPI and PostgreSQL.',
    'I connected Gemini to internal policy documents using pgvector so employees could ask questions in the same portal.',
    'Numerous employees took part in testing and reviews. I used their feedback to refine the workflows and wrote tests with pytest, Jest and Playwright.'
   ]
  },
  {
   label:'TAMU SEC',org:'Texas A&M Student Engineers’ Council',role:'Technical & Leadership',
   color:'#763149',icon:'M11 8L3 16l8 8M21 8l8 8-8 8M19 4l-6 24',
   chapters:[
     {role:'Project Developer',date:'January 2026 – Present',
      title:'Experience being a web developer',
      text:[
       'I helped maintain  internal web platforms on the Systems Administration Committee.',
       'Collaborated in an Agile development environment to test, troubleshoot and debug internal applications.'
      ]
     },
     {role:'EnVision Operations Coordinator',date:'Spring 2026',
      title:'Behind the scenes of EnVision',
      text:['I managed logistics for the EnVision Scholars Conference, which brought more than 90 high school students to Texas A&M’s Zachry Engineering Education Complex.',
       'I organized the schedule, coordinated resources and handled venue logistics from planning through the day of the conference.']
     }
   ]
  },
  {
   label:'UNT',org:'University of North Texas · Department of Mechanical Engineering',role:'ML Researcher',fullRole:'Machine Learning Researcher',date:'May – July 2023',
   color:'#3d497a',icon:'M5 3v24h24M9 21l6-6 4 2 9-11M22 6h6v6M10 9h1m11 14h1',
   title:'Testing models against experiments',
   text:[
    'As an Undergraduate Research Fellow, I tested linear regression and random forest models against 11,000 experimental observations.',
    'I turned engineering requirements into features and built reproducible workflows in Python and C++ to compare predictions with measurements.',
    'My research received $4,500 in funding through a $4,000 TAMS Summer Research Scholarship and a $500 UNT research stipend.'
   ]
  },
  {
   label:'Chi Psi Beta',org:'Chi Psi Beta Fraternity, Inc.',role:'Professional Development Chair',date:'',
   color:'#604078',icon:'M3 10h26v17H3zM11 10V5h10v5M3 15l13 4 13-4M16 17v5',
   title:'Connecting members with opportunities',
   text:['I found and shared internships, co-ops and research opportunities with our chapter’s 40+ active members.',
    'Our members were pursuing careers in engineering, business and healthcare, so I tailored the opportunities I shared to each field.']
  },
  {
   label:'Kumon',org:'Kumon of Pearland-East',role:'Lead Tutor',fullRole:'Lead Tutor, Data Entry & Grading',date:'',
   color:'#205681',icon:'M2 11l14-7 14 7-14 7zM7 14v9q9 7 18 0v-9M29 12v11',
   title:'From tutoring to building Kumon CICO',
   text:[
    'I tutored 300+ students in subjects ranging from basic arithmetic to college-level math, helping them improve their assessment scores.',
    'I entered and analyzed progress data in CMS Standard, graded work on paper and in ClassNavi, and shared feedback with parents and the chief instructor.',
    'I mentored and trained 7+ new tutors on tasks assigned by the chief instructor.',
    'I later built the center’s barcode check-in and check-out system to track student attendance and staff hours.'
   ],
   project:'https://kumon-cico.vercel.app/'
  }
 ]
 const library=$('#library'),reader=$('#reader'),spread=$('#spread')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const number=i=>String(i+1).padStart(2,'0')
 const emblem=b=>`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${b.icon}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`
 const covers=books.map((b,i)=>{
  const button=document.createElement('button')
  button.className='volume'
  button.style.setProperty('--cloth',b.color)
  button.innerHTML=`<small>VOL. ${number(i)}</small>${emblem(b)}<strong>${b.label}</strong><span>${b.role}</span>`
  button.onclick=()=>read(i,true)
  $(i<3?'#technicalBooks':'#leadershipBooks').append(button)
  return button
 })
 let current=0
 function read(i,fromShelf=false){
  current=(i+books.length)%books.length
  const book=books[current],cover=covers[current],binding=$('#binding')
  const start=cover.getBoundingClientRect()
  for(const el of [spread,binding,$('#titlePage'),$('#workPage')])el.getAnimations().forEach(a=>a.cancel())
  spread.style.setProperty('--cloth',book.color)
  binding.innerHTML=cover.innerHTML
  const category=book.chapters?book.role:current<3?'Technical':'Leadership'
  $('#titlePage').innerHTML=`<small>${category} · Vol. ${number(current)}</small>${emblem(book)}<h2 id="roleTitle">${book.chapters?book.org:book.fullRole||book.role}</h2>`
  function showChapter(chapter){
   const heading=book.chapters?`<h3>${chapter.role}</h3><time>${chapter.date}</time><h4>${chapter.title}</h4>`:`<h3>${chapter.title}</h3>`
   $('#workPage').innerHTML=heading+chapter.text.map(p=>'<p>'+p+'</p>').join('')
   $('#workPage').scrollTop=0
   $('#titlePage').querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(book.chapters[i]===chapter)))
  }
  if(book.chapters){
   for(const chapter of book.chapters){
    const button=document.createElement('button')
    button.textContent=chapter.role
    button.onclick=()=>showChapter(chapter)
    $('#titlePage').append(button)
   }
  }else $('#titlePage').insertAdjacentHTML('beforeend',`<strong>${book.org}</strong><time>${book.date}</time>`)
  showChapter(book.chapters?.[0]||book)
  if(book.project)$('#workPage').insertAdjacentHTML('beforeend',link(book.project,'Open Kumon CICO'))
  $('#bookCount').textContent=number(current)+' / '+String(books.length).padStart(2,'0')
  if(!reader.open)reader.showModal()
  reader.scrollTop=$('#workPage').scrollTop=0
  if(reduced.matches)return
  const duration=fromShelf?410:170
  if(fromShelf){
   const end=binding.getBoundingClientRect()
   const x=start.left-end.left,y=start.top-end.top
   spread.animate([{transform:`translate(${x}px,${y}px) scale(${start.width/end.width},${start.height/end.height})`},{transform:'none'}],{duration,easing:'ease-out'})
  }
  binding.animate([{transform:'rotateY(0)',opacity:1},{transform:'rotateY(-88deg)',opacity:1,offset:.62},{transform:'rotateY(-175deg)',opacity:0}],
   {delay:duration,duration:480,fill:'backwards',easing:'ease-in-out'})
  $('#workPage').animate([{opacity:0},{opacity:1}],{duration:150,delay:duration-40,fill:'backwards'})
  $('#titlePage').animate([{transform:'rotateY(90deg)',opacity:0},{transform:'rotateY(0)',opacity:1}],{duration:320,delay:duration+210,fill:'backwards',easing:'ease-out'})
 }
 $('#prevBook').onclick=()=>read(current-1)
 $('#nextBook').onclick=()=>read(current+1)
 $('#shelve').onclick=()=>reader.close()
 reader.onclose=()=>covers[current].focus()
 reader.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   read(current+(e.key==='ArrowRight'?1:-1))
  }
 }
 $('#libraryExit').onclick=()=>library.close()
 return ()=>{
  if(library.open)return
  const dot=$('.dot[data-page="Experience"]'),world=$('#world')
  if(dot.getBoundingClientRect().right>innerWidth)world.scrollLeft=dot.offsetLeft-innerWidth/2
  const rect=dot.getBoundingClientRect()
  library.showModal()
  library.scrollTop=0
  if(reduced.matches)return
  const origin=(rect.left+rect.width/2)+'px '+(rect.top+rect.height/2)+'px'
  $('main').animate([{transform:'scale(1)',transformOrigin:origin},{transform:'scale(4)',transformOrigin:origin}],{duration:700,easing:'ease-in'})
  library.animate([{opacity:0,transform:'scale(.45)',transformOrigin:origin},{opacity:1,transform:'scale(1)',transformOrigin:origin}],
   {duration:480,delay:220,easing:'ease-out',fill:'backwards'})
 }
})()
