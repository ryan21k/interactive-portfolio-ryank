// Vector motifs use the same 400 × 300 coordinates as the landmark postcards.
function travelSubject(name,chapter){
 const ink='#211932',wine='#8c3446',red='#f35c52',gold='#ffbd54',cream='#fff0bb',jade='#65d8b0',leaf='#237a69',brown='#a95633',pink='#ff98b5',blue='#4b709c'
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const g=(transform,art)=>`<g transform="${transform}">${art}</g>`
 const turn=(a,art,x=200,y=150)=>g('rotate('+[a,x,y].join(' ')+')',art)
 const path=(d,c=ink,w=0,s=ink)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
 const line=(d,c,w=3)=>path(d,'none',w,c)
 const oval=(x,y,r,h,c,w=0,stroke=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
 const dot=(x,y,r,c,w)=>oval(x,y,r,r,c,w)
 const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const flower=(x,y,c,r=10)=>many(6,i=>turn(i*60,oval(x,y-r*.68,r*.45,r*.65,c),x,y))+dot(x,y,r*.36,gold)
 const leaves=(x,y)=>path('M'+x+' '+y+'q-21 -2 -19 -18q18 0 19 18q3 -20 20 -17q-1 17 -20 17',jade,2)
 const motion=(kind,art,delay=0)=>`<g class="${kind}" style="animation-delay:-${delay}s">${art}</g>`
 const blossoms=[[141,87],[155,120],[188,116],[222,99],[246,91],[266,74],[227,129],[265,128],[137,153]]
 const petals=()=>blossoms.map(([x,y],i)=>g('translate('+x+' '+y+')',
  `<g class="petal" style="--fall:${234-y}px;--wind:${i%2?26:-26}px;animation-duration:${4.2+i%4*.6}s;animation-delay:-${i*1.71}s">
   ${path('M0 6Q-9 -2 -2 -6L0 -4L2 -6Q8 0 0 6',i%2?pink:'#ffd1df')}
  </g>`)).join('')
 const confetti=many(12,i=>motion('confetti',rect(109+i*17,54,4,8,[red,gold,jade,pink][i%4]),i*.73))
 const steam=many(3,i=>motion('vapor',line('M'+(178+i*22)+' 111q10 -10 0 -22t0 -21',cream,3),i*.83))
 const cup=(body,tea)=>line('M244 139c54 -17 45 45 -8 39',ink,16)+line('M244 139c54 -17 45 45 -8 39',body,9)+oval(200,204,79,13,cream,4)+path('M146 130Q149 205 200 205T254 130Z',body,4)+oval(200,130,54,12,cream,4)+oval(200,133,45,8,tea)+many(7,i=>dot(164+i*12,159,3,ink))
 const loaf=path('M114 165Q109 125 145 124H255Q291 125 286 165Q284 179 261 179H139Q116 179 114 165',gold,4)+many(5,i=>line('M'+(146+i*26)+' 131l-11 23',cream,6))
 const notes=many(3,i=>motion('melody',g('translate('+(126+65*i)+' '+(98-i%2*32)+')',oval(0,0,8,5,cream)+line('M7 0v-24l10 5',cream,3)),i*.83))
 const strings=(round)=>turn(round?38:24,path(round?'M200 116Q122 191 181 212Q229 229 236 187Q236 151 200 116':'M179 160C149 113 251 113 221 160C214 173 253 176 233 207Q200 235 167 207C147 176 186 173 179 160',gold,4)+rect(194,57,12,110,brown)+rect(190,47,20,30,gold,5)+dot(200,162,12,ink)+rect(184,193,32,6,brown)+many(4,i=>rect(195+i*3,58,1,136,cream)))
 const jar=(x,y,c)=>g('translate('+x+' '+y+')',path('M-23 0Q-42 40 -21 69H21Q42 40 23 0Z',c,4)+rect(-31,-6,62,12,ink,4)+line('M-27 24Q0 32 27 24M-26 44Q0 52 26 44',gold,4))
 const drops=many(5,i=>motion('rain',g('translate('+(138+i*31)+' '+(87+i%2*17)+')',path('M0 -21Q-19 4 0 6Q19 4 0 -21',jade,2)),i*.83))
 const waves=many(3,i=>motion('wave',line('M104 '+(192+i*13)+'q12 9 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0',jade,4),i*.83))
 const culture={
 'United States':()=>notes+turn(-14,path('M114 134H217Q249 134 274 104V181Q246 151 217 151H114Z',gold,4)+line('M153 148C99 211 260 210 221 148',gold,10)+many(3,i=>rect(166+i*16,116,8,59,cream,3))+oval(275,142,9,38,brown,3)),
 Canada:()=>line('M145 70L211 204H275M255 70L189 204H125',cream,12)+line('M215 204H275M185 204H125',red,13)+motion('puck',oval(200,222,18,6,ink))+line('M178 90h44M190 78v24',gold,5),
 Mexico:()=>many(7,i=>flower(200+74*Math.cos(Math.PI*i/6),148-74*Math.sin(Math.PI*i/6),i%2?red:gold,14))+path('M170 205V182C111 128 170 94 200 94S289 128 230 182V205Z',cream,4)+many(2,i=>flower(177+i*46,146,ink,15))+path('M200 160l-7 13h14Z')+line('M180 189h40M190 183v12M200 183v12M210 183v12',ink)+flower(200,114,pink,8),
 England:()=>steam+cup(cream,brown)+flower(200,163,red,12)+oval(143,209,36,12,gold,3)+oval(143,200,36,9,wine,2)+oval(143,193,36,11,cream,3),
 Turkey:()=>steam+line('M227 131L286 78',gold,9)+path('M165 120H236Q235 148 254 184Q266 217 200 216T146 184Q165 148 165 120',brown,4)+oval(200,120,36,8,ink)+line('M155 173H245M151 188H249',gold,5)+many(7,i=>dot(164+12*i,181,3,cream)),
 India:()=>motion('powder',many(80,i=>dot(200+Math.cos(i*7)*((i*17)%89),147+Math.sin(i*7)*((i*17)%89),2+i%8,[gold,red,jade,pink][i%4])))+many(3,i=>g('translate('+(144+i*56)+' '+(187+i%2*20)+')',path('M-33 0Q0 -57 33 0Z',[red,jade,gold][i])+path('M-34 0Q0 51 34 0Z',cream,3))),
 Italy:()=>path('M110 66H290Q272 131 245 141L286 223H240L225 140Q261 128 266 82Q200 124 134 82Q139 128 175 140L160 223H114L155 141Q128 131 110 66',red,4)+path('M153 124Q200 146 247 124Q243 201 200 207Q157 201 153 124',cream,3)+path('M163 144l29 10Q173 168 163 144M237 144l-29 10Q227 168 237 144')+line('M186 178q14 13 28 0',wine),
 Japan:()=>line('M114 220Q141 137 230 113L279 69M150 156L142 89M200 122L265 130',brown,10)+blossoms.map(([x,y])=>flower(x,y,pink,16)).join('')+petals(),
 'South Korea':()=>jar(144,122,brown)+jar(255,106,wine)+jar(200,147,brown)+leaves(196,141)+leaves(252,99),
 Brazil:()=>many(11,i=>turn(i*14-70,oval(200,100,12,47,[red,gold,jade,pink][i%4],2),200,160))+path('M122 136Q159 122 200 149Q241 122 278 136Q257 211 200 181Q143 211 122 136',gold,4)+path('M143 149Q176 148 184 172Q152 180 143 149M257 149Q224 148 216 172Q248 180 257 149')+dot(200,168,9,jade),
 Morocco:()=>steam+path('M149 125H251L235 214H165Z',jade,4)+path('M156 143H244L233 204H167Z',brown)+many(7,i=>dot(170+i*10,172,4,gold))+leaves(204,146)+line('M165 188H235M162 157H238',cream,3),
 Germany:()=>line('M110 82Q200 138 290 82',cream)+many(9,i=>path('M'+(110+i*20)+' '+(82+28*Math.sin(i*Math.PI/9))+'l10 20 10 -1v-18Z',i%2?blue:cream))+path('M110 177L200 114L290 177V215H110Z',cream,4)+many(5,i=>rect(119+i*36,177,17,38,blue))+path('M179 215V184Q200 151 221 184V215Z'),
 Switzerland:()=>notes+path('M110 123L251 181Q270 185 265 141L291 146Q292 216 245 199L110 130Z',gold,3)+line('M248 197V218',brown,7)+oval(278,144,15,5,brown),
 Thailand:()=>drops+path('M123 135Q200 257 277 135Z',cream,4)+oval(200,135,77,14,jade,3)+flower(200,126,pink,17)+waves,
 Norway:()=>line('M134 220V71',cream,6)+motion('flag',rect(137,77,143,98,red)+rect(172,77,24,98,cream)+rect(137,114,143,24,cream)+rect(178,77,12,98,ink)+rect(137,120,143,12,ink)),
 Australia:()=>many(4,i=>rect(125+i*49,i%3?68:104,5,i%3?145:109,cream))+motion('football',turn(32,oval(201,143,34,59,red,4)+line('M201 112v52M191 125h20M191 137h20M191 149h20',cream,4))),
 France:()=>turn(-52,loaf)+turn(-68,loaf,225,118)+path('M136 162L185 144L222 165L267 149L240 232H161Z',brown,4)+line('M176 194h54M183 205h40',cream,4),
 Dubai:()=>waves+motion('boat',path('M105 159Q200 180 295 159L268 191H141Z',brown,4)+line('M143 164V121H255V164M200 170V78',gold,5)+path('M121 123L145 101H248L275 123Z',cream,3)+path('M201 78h38l-10 8 10 8h-38Z',red)),
 Netherlands:()=>many(2,i=>oval(145+i*110,176,41,41,ink,5))+many(2,i=>oval(145+i*110,176,36,36,'none',2,cream)+g('translate('+(145+i*110)+' 176)',motion('spokes',many(4,j=>g('rotate('+j*45+')',line('M0 -35V35',blue,2))))))+line('M145 176L179 126L202 176H145M202 176L236 122L255 176M179 126H236L231 102H248M179 126L170 108',jade,6)+line('M155 107h31',cream,8)+dot(202,176,8,gold),
 Spain:()=>many(13,i=>turn(i*13-78,path('M200 207L184 90Q200 73 216 90Z',i%2?wine:red,2)+line('M200 207V111',gold,2),200,207))+flower(200,207,gold,11),
 Portugal:()=>notes+strings(true),
 Greece:()=>notes+strings(false)
 }
 if(chapter===0){
  const festive=['Mexico','Germany','Brazil','Norway'].includes(name)
  const sway=['Italy','Spain','Brazil'].includes(name)
  const art=culture[name]()
  return oval(200,235,96,9,ink)+(sway?motion('sway',art):art)+(festive?confetti:'')
   +(name==='South Korea'?many(5,i=>motion('bubble',dot(149+i*25,112,3+i%3,jade,1),i*.77)):'')
   +(name==='France'?motion('breadSteam',steam):'')
 }
 const plate=oval(200,210,102,27,ink)+oval(200,200,104,29,cream,4)+oval(200,199,85,18,gold)
 const specks=(x,y,w,h,c,n=28)=>many(n,i=>oval(x+w*Math.cos(i*2.4)*Math.sqrt(i/n),y+h*Math.sin(i*2.4)*Math.sqrt(i/n),2.8,1.4,c))
 const bowl=(fill,food)=>steam+path('M108 145Q119 219 200 225Q281 219 292 145Z',blue,4)+oval(200,145,92,34,cream,4)+oval(200,145,82,27,fill)+food+line('M131 186Q200 227 269 186',jade,4)
 const cheese=(x,y)=>oval(x,y,30,25,brown,3)+oval(x,y-5,27,19,gold)+specks(x,y-6,22,16,cream,8)
 const round=(c)=>oval(200,159,95,66,brown,4)+oval(200,153,95,65,gold,3)+oval(200,153,82,54,c)
 const flatbread=(x,y)=>g('translate('+x+' '+y+')',path('M-47 7Q-49 -58 30 -28Q56 -21 47 12Z',brown,3)+many(12,i=>dot(i*7-37,-10-i*5%13,7,[leaf,red,cream,brown][i%4]))+path('M-46 7Q-31 -30 12 -14Q43 -8 47 12Q0 36 -46 7',gold,3)+specks(0,5,36,11,brown,10))
 const egg=(x,y)=>oval(x,y,31,22,cream,2)+dot(x,y,13,gold)
 const syrup=line('M130 157q10 20 20 0t20 0t20 0t20 0t20 0t20 0t20 0',wine,5)
 const cube=(x,y)=>g('translate('+x+' '+y+')',path('M-31 -19L5 -33L32 -18L-4 -4Z','#894634',3)+path('M-31 -19L-4 -4V30L-31 14Z',brown,3)+path('M-4 -4L32 -18V15L-4 30Z','#63303a',3)+specks(0,-18,27,10,cream,19)+specks(8,7,16,12,cream,10))
 const pretzel='M150 203C192 191 229 82 261 116C320 190 253 211 200 211C147 211 80 190 139 116C171 82 208 191 250 203'
 const foods={
 'United States':()=>bowl(brown,oval(200,142,35,20,cream)+specks(200,142,31,16,gold)+many(9,i=>dot(200+57*Math.cos(i*.7),145+16*Math.sin(i*.7),6,i%2?leaf:red))+leaves(199,141)),
 Canada:()=>bowl(brown,many(15,i=>turn(i*31%76-38,rect(144+i*7,103+i*17%30,8,42,gold,3),148+i*7,145))+syrup+many(11,i=>rect(142+i*11,127+i*7%24,11,9,cream,4))),
 Mexico:()=>plate+flatbread(169,145)+flatbread(230,163)+flatbread(176,191)+leaves(246,197),
 England:()=>plate+many(4,i=>oval(167+i*19,160+i*8,51,26,brown,4)+oval(167+i*19,160+i*8,43,19,'#de8371'))+cheese(142,184)+leaves(242,153)+leaves(267,161),
 Turkey:()=>plate+oval(200,166,77,44,'none',40)+line('M122 166a78 44 0 1 0 156 0a78 44 0 1 0 -156 0',brown,33)+many(48,i=>turn(i*19,oval(200+(74+i%3*4)*Math.cos(i*.8),166+(38+i%4*4)*Math.sin(i*.8),3,1.7,cream),200+(74+i%3*4)*Math.cos(i*.8),166+(38+i%4*4)*Math.sin(i*.8))),
 India:()=>plate+many(3,i=>oval(152+i*46,130,25,14,ink)+oval(152+i*46,126,23,11,[cream,red,jade][i]))+turn(-14,rect(105,156,183,51,brown,18)+rect(105,156,183,38,gold,18)+oval(278,181,13,24,brown,3)+oval(278,181,8,17,gold)+specks(188,176,76,19,brown,35)),
 Italy:()=>round(red)+many(8,i=>oval(200+57*Math.cos(.785*i),153+34*Math.sin(.785*i),17,12,cream))+leaves(201,160)+leaves(236,145)+leaves(172,184),
 Japan:()=>plate+many(3,i=>g('translate('+(152+i*47)+' '+(176-i%2*42)+')',path('M-38 19L-10 -32Q0 -45 10 -32L38 19Q47 34 23 34H-23Q-47 34 -38 19',cream,4)+specks(0,0,22,19,gold,12)+rect(-14,3,28,32,ink,3))),
 'South Korea':()=>bowl(cream,many(8,i=>oval(200+51*Math.cos(.785*i),145+16*Math.sin(.785*i),20,10,[red,leaf,brown,gold][i%4]))+egg(200,141)),
 Brazil:()=>plate+[[154,170],[236,177],[199,199],[187,151],[224,134],[185,115]].map(([x,y])=>cheese(x,y)).join(''),
 Morocco:()=>oval(200,199,95,27,brown,4)+path('M108 190Q159 169 179 102H221Q241 169 292 190Q200 223 108 190Z',brown,4)+oval(200,100,23,11,gold,4)+line('M141 171Q200 192 259 171M121 185Q200 212 279 185',gold,4)+many(7,i=>dot(155+i*15,153+9*Math.sin(i*.52),4,jade)),
 Germany:()=>plate+line(pretzel,ink,27)+line(pretzel,brown,20)+many(10,i=>dot(145+i*12,207-10*Math.cos(i*.69),2,cream)),
 Switzerland:()=>round(gold)+many(90,i=>turn(i*37,rect(200+72*Math.cos(i*2.4)*Math.sqrt(i/90),153+47*Math.sin(i*2.4)*Math.sqrt(i/90),10,3,i%3?brown:cream,1),200+72*Math.cos(i*2.4)*Math.sqrt(i/90),153+47*Math.sin(i*2.4)*Math.sqrt(i/90)))+leaves(204,155),
 Thailand:()=>plate+oval(161,166,45,42,cream,3)+specks(161,158,36,30,gold,44)+many(7,i=>turn(-20,oval(215+i*7,124+i*11,38,10,gold,2),215+i*7,124+i*11))+leaves(207,124),
 Norway:()=>many(5,i=>turn(i*72,path('M200 158Q133 102 170 87Q192 80 200 103Q208 80 230 87Q267 102 200 158',gold,4)+many(3,j=>line('M180 '+(110+j*9)+'h40',brown,3))+line('M192 107v27M205 107v27',brown),200,158))+flower(200,157,cream,19)+dot(200,157,12,red),
 Australia:()=>plate+cube(160,177)+cube(231,179)+cube(199,130),
 France:()=>plate+path('M117 187L150 94L279 128L249 218Z',brown,4)+path('M142 168L175 119L253 146L226 195Z',wine,3)+egg(199,157)+leaves(239,190),
 Dubai:()=>plate+[[153,172],[185,184],[227,178],[248,157],[191,143],[218,126],[170,119]].map(([x,y])=>dot(x,y,23,brown,3)+dot(x-3,y-4,17,gold)+specks(x,y,16,15,cream,8)).join('')+syrup,
 Netherlands:()=>many(3,i=>g('translate(0 '+(-i*16)+')',oval(200,196,89,34,brown,4)+oval(200,189,89,34,gold,3)))+many(11,i=>line('M'+(130+i*13)+' 147l12 22',brown,2)+line('M'+(142+i*13)+' 147l-12 22',brown,2)),
 Spain:()=>line('M120 138Q73 115 93 167H128M280 138Q327 115 307 167H272',ink,10)+round(gold)+specks(200,150,78,47,brown,86)+many(11,i=>oval(200+57*Math.cos(i*.57),152+34*Math.sin(i*.57),10,6,i%2?red:leaf))+leaves(200,156),
 Portugal:()=>plate+many(3,i=>g('translate('+(150+i*50)+' '+(159+i%2*35)+')',path('M-39 -6L-27 21Q0 37 27 21L39 -6Z',brown,3)+oval(0,-8,40,22,gold,3)+oval(0,-8,31,15,cream)+specks(0,-8,26,11,brown,12))),
 Greece:()=>plate+path('M112 174L215 111L286 177V201L112 197Z',leaf,4)+path('M112 174L215 111L286 177Z',gold,4)+line('M117 181L282 185M117 194L282 197',cream,4)+many(5,i=>line('M'+(141+i*20)+' 168l31 -21',brown))+leaves(235,191)
 }
 const warm=['Mexico','England','India','Italy','Morocco','Germany','Switzerland','France','Spain','Greece'].includes(name)
 const glints=many(3,i=>g('translate('+[124,267,241][i]+' '+[111,105,79][i]+')',
  motion('glint',path('M0 -11L2 -2L9 0L2 2L0 11L-2 2L-9 0L-2 -2Z',cream),i*.96)))
 return foods[name]()+(warm?motion('dishSteam',steam):'')+glints
}
