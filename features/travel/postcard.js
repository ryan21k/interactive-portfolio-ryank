// Small landmark silhouettes share a 400 × 300 postcard coordinate system.
function postcard(name,chapter=1){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const path=d=>'<path d="'+d+'"/>'
 const box=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>'
 const gold=art=>'<g fill="#ffce86">'+art+'</g>'
 const tower=(x,y,w)=>box(x-w/2,y,w,250-y)+path('M'+(x-w*.72)+' '+y+'l'+w*.72+' -30 '+w*.72+' 30Z')
 const spire=(x,h)=>path('M'+x+' '+h+'l4 56 10 28h-5l7 34h-6l10 32h-40l10 -32h-6l7 -34h-5l10 -28Z')+box(x-12,h+140,24,65)
 const dome=(x,y,r)=>path('M'+(x-r)+' '+y+'Q'+(x-r)+' '+(y-r*.75)+' '+x+' '+(y-r*1.15)+'Q'+(x+r)+' '+(y-r*.75)+' '+(x+r)+' '+y+'Z')
 const peaks=(d,snow)=>path(d)+'<path fill="#ffded2" d="'+snow+'"/>'
 const clock='<circle cx="200" cy="132" r="15" fill="#ffe3a0"/><path stroke="#221d39" stroke-width="3" d="M200 132l8 4"/><path class="minute" stroke="#221d39" stroke-width="2" d="M200 120v12"/>'
 const scenes=chapter===1&&{
  'United States':repeat(2,i=>box(86+i*218,95,10,155)+box(102+i*218,95,10,155)+repeat(4,j=>box(86+i*218,103+j*24,26,6)))+box(0,195,400,7)+'<path fill="none" stroke="currentColor" stroke-width="4" d="M0 180Q72 157 99 99Q208 255 317 99Q355 175 400 180"/>'+repeat(17,i=>box(108+i*12,112+65*Math.sin(i*Math.PI/16),1,83-65*Math.sin(i*Math.PI/16))),
  Canada:path('M182 250L197 114V48H199V19H201V48H203V114L218 250Z M178 112H222L216 130H184Z')+gold(box(180,116,40,3)),
  Mexico:repeat(9,i=>box(65+12*i,235-i*14,270-i*24,15))+box(174,101,52,22)+gold(path('M186 123H214L231 250H169Z'))+repeat(22,i=>box(185-i*.72,124+i*6,30+i*1.44,2)),
  England:tower(200,104,42)+tower(200,78,24)+box(198,33,4,23)+box(173,105,54,6)+box(174,151,52,6)+clock+gold(repeat(5,i=>box(184+7*i,166,3,65))),
  Turkey:dome(200,168,62)+box(138,167,124,84)+repeat(6,i=>tower([69,92,121,279,308,331][i],96+i%3*10,7))+repeat(4,i=>dome(129+i*47,200,27)+box(102+i*47,199,54,52))+gold(repeat(11,i=>box(111+i*17,211,5,13))),
  India:dome(200,154,47)+box(198,77,4,36)+box(122,171,156,80)+box(153,153,94,31)+repeat(4,i=>tower([77,104,296,323][i],135,9))+gold(dome(200,213,23)+box(177,212,46,39)+repeat(2,i=>box(136+i*116,195,12,21))),
  Italy:path('M81 250V137Q183 97 319 185V250Z')+gold(repeat(3,j=>repeat(10-j*2,i=>'<path d="M'+(96+i*22)+' '+(238-j*30)+'v-12a7 7 0 0 1 14 0v12Z"/>'))),
  Japan:peaks('M0 250Q109 207 182 93H220Q285 206 400 250Z','M143 146L182 93H220L260 150L220 129L213 147L189 120L173 142L177 125Z'),
  'South Korea':path('M0 250Q205 115 400 250Z')+box(195,103,10,107)+box(183,94,34,22)+box(198,35,4,60)+gold(box(182,100,36,4)),
  Brazil:path('M48 250L128 212L180 198H220L269 221L340 250Z M175 207L184 124L104 102L104 94L186 99L200 103L214 99L296 94V102L216 124L225 207Z')+'<circle cx="200" cy="87" r="13"/>',
  Morocco:box(171,105,58,145)+box(186,78,28,29)+dome(200,79,14)+box(199,46,2,25)+gold(box(170,115,60,5)+repeat(3,i=>box(180+i*15,139,10,21))),
  Germany:box(74,130,252,22)+box(96,119,208,12)+repeat(6,i=>box(90+i*41,150,15,100)+box(86+i*41,151,23,7))+box(174,107,52,14)+repeat(4,i=>box(177+i*13,94,8,16)+dome(181+i*13,94,5)),
  Switzerland:peaks('M0 250L107 176L189 61L222 76L255 155L400 250Z','M107 176L189 61L222 76L255 155L216 104L204 143L190 87L170 132L175 108Z'),
  Thailand:spire(200,39)+spire(142,102)+spire(258,102)+box(159,180,82,75)+gold(repeat(5,i=>box(184-i*4,166+i*10,32+i*8,3))),
  Norway:peaks('M0 250V88L110 144L160 250ZM400 250V60L299 118L267 250Z','M306 116L400 60V101L367 99L347 132L341 107Z')+gold(path('M80 130L89 134L106 250H100Z')),
  Australia:path('M58 232Q95 191 153 204Q140 152 89 117Q174 113 204 181Q222 103 301 95Q249 154 257 198Q301 171 353 181L309 235Z M54 235H347V250H54Z')+gold(path('M154 204L184 232L159 228Z M204 181L221 231L210 228Z M257 198L247 228L256 221Z')),
  France:'<path fill-rule="evenodd" d="M119 250Q184 175 197 69H203Q216 175 281 250H249Q200 180 151 250Z M182 187L200 131L218 187Z"/>'+box(198,36,4,40)+box(190,71,20,6)+box(149,189,102,8)+box(177,135,46,5),
  Dubai:repeat(7,i=>box(162+i*6,219-i*26,76-i*11,35+i*26))+box(199,25,2,80)+gold(repeat(5,i=>box(191+i*5,143+i*13,1,93-i*13))),
  Netherlands:path('M157 250L178 141H222L243 250Z')+dome(200,141,28)+gold(box(191,205,18,45))+'<g class="sails">'+repeat(4,i=>'<g transform="rotate('+(30+90*i)+' 200 143)">'+box(198,39,5,104)+box(203,39,14,70)+'</g>')+'</g>',
  Spain:repeat(6,i=>{const x=125+i*30,y=[141,105,64,64,105,141][i];return tower(x,y,19)+gold(box(x-3,y+8,6,32))})+box(116,187,169,65)+gold(dome(200,222,16)+box(184,221,32,29)),
  Portugal:box(125,191,177,60)+box(158,112,90,104)+repeat(7,i=>box(158+i*13,105,9,9))+repeat(2,i=>tower(152+i*98,120,15))+gold(repeat(4,i=>box(169+i*20,132,9,18))),
  Greece:path('M71 155L200 108L329 155Z')+box(83,154,234,12)+repeat(8,i=>box(94+i*29,165,11,74)+box(91+i*29,166,17,5))+box(79,236,242,16)+box(60,244,280,10)
 }
 const cool=['Norway','Canada','Switzerland','Japan','South Korea'].includes(name)
 const sky=cool?['#121546','#486daf','#83f4e7']:['#231344','#ab486c','#ffbc71']
 const ink='#1a1634'
 return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient></defs>
 <rect width="400" height="300" fill="url(#sky)"/>
 <g fill="#fff6d3"><g class="stars">${repeat(46,i=>box(i*97%400,i*i*13%107,1.3,1.3))}</g><circle class="sun" cx="276" cy="134" r="39"/></g>
 <g class="clouds" fill="#ffe9c2" opacity=".4">${repeat(12,i=>box(i*137%400-30,90+i*29%110,29+i*5,1.5))}</g>
 ${chapter===1?'<g class="flock" fill="none" stroke="#211932" stroke-width="2">'+repeat(3,i=>'<path transform="translate('+(118+i*22)+' '+(82-i%2*13)+')" d="M-8 -3Q-2 -4 0 1Q2 -4 8 -3"/>')+'</g>':''}
 <path fill="${sky[1]}" d="M0 182L55 148L113 195L205 162L288 208L346 168L400 190V255H0Z"/>
 <g fill="${ink}" color="${ink}">${chapter===1?scenes[name]:''}${box(0,249,400,51)}</g>
 ${chapter===1?'':travelSubject(name,chapter)}
 <g class="ripples" fill="${sky[2]}" opacity=".48">${repeat(41,i=>box(i*53%400,254+i*7%45,4+i%19,1))}</g></svg>`
}
