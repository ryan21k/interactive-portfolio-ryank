const T=THREE, get=s=>document.querySelector(s)
const canvas=get('canvas'), scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.05,80)
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
scene.background=new T.Color(0x151129)
scene.fog=new T.FogExp2(0x161129,.018)
const paint=(color,shine=30)=>new T.MeshPhongMaterial({color,shininess:shine,side:T.DoubleSide})
const glow=color=>new T.MeshBasicMaterial({color})
const dark=paint(0x10101a),metal=paint(0x9497aa)
const white=glow(0xfff9de),red=glow(0xff2444),ice=glow(0xaffaff)
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const obj=new T.Mesh(geo,mat)
 obj.position.set(x,y,z)
 parent.add(obj)
 return obj
}
const overviewGeometries=new WeakMap()
function withOverview(geometry,overview){
 overviewGeometries.set(geometry,overview)
 return geometry
}
const cube=new T.BoxGeometry()
function box(parent,mat,x,y,z,w,h,d){
 const obj=mesh(parent,cube,mat,x,y,z)
 obj.scale.set(w,h,d)
 return obj
}
// Studio strips reflected in the paint and glazing.
function texture(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'))
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
// Periodic, seeded noise keeps the surface maps seamless when tiled.
function surfaceMaps(){
 const size=128, heights=new Float32Array(size*size)
 let seed=731
 const layers=[8,16,32,64].map(cells=>({
  cells,
  values:Float32Array.from({length:cells*cells},()=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   return seed/4294967296
  })
 }))
 const smooth=t=>t*t*(3-2*t)
 const mix=(a,b,t)=>a+(b-a)*t
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  heights[y*size+x]=layers.reduce((height,{cells,values},i)=>{
   const u=x*cells/size,v=y*cells/size,ix=Math.floor(u),iy=Math.floor(v)
   const at=(dx,dy)=>values[((iy+dy)%cells)*cells+(ix+dx)%cells]
   const a=smooth(u-ix),b=smooth(v-iy)
   return height+mix(mix(at(0,0),at(1,0),a),mix(at(0,1),at(1,1),a),b)*.55**i
  },0)
 }
 const normal=new Uint8Array(size*size*4),roughness=new Uint8Array(normal.length)
 const height=(x,y)=>heights[((y+size)%size)*size+(x+size)%size]
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=4*(y*size+x)
  const dx=height(x-1,y)-height(x+1,y),dy=height(x,y-1)-height(x,y+1)
  const length=Math.hypot(dx,dy,1)
  normal.set([128+127*dx/length,128+127*dy/length,128+127/length,255],i)
  roughness.set([255,170+45*height(x,y),255,255],i)
 }
 const map=data=>{
  const result=new T.DataTexture(data,size,size)
  result.wrapS=result.wrapT=T.RepeatWrapping
  result.repeat.set(4,4)
  result.generateMipmaps=true
  result.minFilter=T.LinearMipmapLinearFilter
  result.magFilter=T.LinearFilter
  result.anisotropy=4
  result.needsUpdate=true
  return result
 }
 return {normalMap:map(normal),roughnessMap:map(roughness)}
}
const microSurface=surfaceMaps()
const rubber=new T.MeshStandardMaterial({
 color:0x11111a,roughness:.97,side:T.DoubleSide,...microSurface,normalScale:new T.Vector2(.55,.55)
})
function carPaint(color,metalness,roughness){
 return new T.MeshPhysicalMaterial({
  color,metalness,roughness,side:T.DoubleSide,...microSurface,
  normalScale:new T.Vector2(.045,.045),clearcoat:.72,clearcoatRoughness:.19,
  clearcoatNormalMap:microSurface.normalMap,clearcoatNormalScale:new T.Vector2(.018,.018)
 })
}
const studio=texture(512,256,c=>{
 c.scale(.5,.5)
 const gradient=c.createLinearGradient(0,0,0,512)
 for(const [y,col] of [[0,'#878ea4'],[.3,'#363e55'],[.46,'#b7c6de'],[.53,'#12121b'],[1,'#535567']])gradient.addColorStop(y,col)
 c.fillStyle=gradient;c.fillRect(0,0,1024,512)
 for(let i=0;i<8;i++){
  c.fillStyle='#ffffff';c.fillRect(i*128,112,106,22);c.fillRect(i*128,154,106,4)
  c.fillStyle='#e2edff';c.fillRect(i*128,197,75,16)
  c.fillStyle='#171b25';c.fillRect(i*128+80,175,34,89)
 }
})
studio.mapping=T.EquirectangularReflectionMapping
scene.environment=studio
const finish=(color,metalness=.7,roughness=.23)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
const black=finish(0x12141a),chrome=finish(0xdde5f2,.94,.17),tint=finish(0x142133,.47,.115)
const cars=[]
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i/n,i))
// Indexed surface patches share normals along the length of each panel.
function patchGeometry(m,n,sample){
 const geo=new T.PlaneGeometry(1,1,m,n),p=geo.attributes.position
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)p.setXYZ(j*(m+1)+i,...sample(i/m,j/n))
 geo.computeVertexNormals()
 return geo
}
function patch(parent,mat,m,n,sample){
 const geo=patchGeometry(m,n,sample)
 if(m*n>=400){
  // Keep longitudinal sampling around wheel cutouts, where silhouettes matter most.
  const columns=Math.ceil(m/(m>=600?2:3)),rows=Math.max(1,Math.ceil(n/3))
  withOverview(geo,patchGeometry(columns,rows,sample))
 }
 return mesh(parent,geo,mat)
}
function tube(r,points){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 return withOverview(
  new T.TubeGeometry(curve,Math.max(16,points.length*3),r,12),
  new T.TubeGeometry(curve,Math.max(8,points.length),r,6)
 )
}
function line(group,mat,r,points){
 return mesh(group,tube(r,points),mat)
}
const sphereGeometry=withOverview(new T.SphereGeometry(1,48,28),new T.SphereGeometry(1,20,12))
function oval(group,mat,x,y,z,a,b,c){
 const obj=mesh(group,sphereGeometry,mat,x,y,z)
 obj.scale.set(a,b,c)
 return obj
}
const wheelParts=new Map()
function wheelPart(key,create){
 if(!wheelParts.has(key))wheelParts.set(key,create())
 return wheelParts.get(key)
}
// Sample the rounded shoulders and sidewalls as one continuous tire surface.
const tireProfile=new T.SplineCurve([
 [0,-.118],[.292,-.118],[.327,-.114],[.35,-.092],[.36,-.054],
 [.362,0],[.36,.054],[.35,.092],[.327,.114],[.292,.118],[0,.118]
].map(([radius,offset])=>new T.Vector2(radius,offset)))
const tireGeometry=withOverview(
 new T.LatheGeometry(tireProfile.getPoints(48),128),
 new T.LatheGeometry(tireProfile.getPoints(24),48)
)
function wheelRing(radius,thickness){
 return wheelPart(`ring:${radius}:${thickness}`,()=>withOverview(
  new T.TorusGeometry(radius,thickness,16,128),
  new T.TorusGeometry(radius,thickness,8,48)
 ))
}
function wheel(g,s,z,cad,covered=false){
 const y=.362,x=.825*s
 const disc=(r,d,w,mat)=>mesh(g,wheelPart('disc'+r+':'+w,()=>new T.CylinderGeometry(r,r,w,128)),mat,x+s*d,y,z).rotation.z=Math.PI/2
 const ring=(r,d,t,mat)=>mesh(g,wheelRing(r,t),mat,x+s*d,y,z).rotation.y=Math.PI/2
 mesh(g,tireGeometry,rubber,x,y,z).rotation.z=Math.PI/2
 disc(.292,.124,.022,black)
 disc(.221,.137,.008,finish(0x686970,.7,.42))
 ring(.282,.149,.009,chrome)
 ring(.268,.146,.009,black)
 oval(g,paint(0xca1612),x+s*.148,y,z-.175,.018,.111,.046)
 // Rotate two shared spoke shapes around the axle. The Phantom has solid covers.
 const count=covered?0:cad?6:5
 for(let i=0;i<count;i++){
  const a=2*Math.PI*i/count
  for(const branch of [-1,1]){
   const spoke=r=>wheelPart(`spoke:${s}:${branch}:${r}`,()=>{
    const point=(radius,offset,d)=>[s*d,radius*Math.cos(offset),radius*Math.sin(offset)]
    return tube(r,[point(.035,0,.154),point(.13,.055*branch,.166),point(.27,branch*.21+.08,.15)])
   })
   mesh(g,spoke(cad?.012:.017),black,x,y,z).rotation.x=a
   mesh(g,spoke(.003),chrome,x+s*.014,y,z).rotation.x=a
  }
 }
 disc(.056,.166,.024,black);ring(.045,.18,.003,chrome)
 for(let i=0;i<5;i++)oval(g,metal,x+s*.181,y+.034*Math.sin(i*1.257),z+.034*Math.cos(i*1.257),.004,.005,.005)
}
// Ground-contact occlusion for the chassis and tire contact patches.
function groundOcclusion(g,length,axle,wheelX){
 const map=texture(128,256,c=>{
  const ellipse=(x,y,rx,ry,opacity)=>{
   c.save()
   c.translate(x,y);c.scale(rx,ry)
   const gradient=c.createRadialGradient(0,0,0,0,0,1)
   gradient.addColorStop(0,`rgba(0,0,0,${opacity})`)
   gradient.addColorStop(.48,`rgba(0,0,0,${opacity*.72})`)
   gradient.addColorStop(1,'rgba(0,0,0,0)')
   c.fillStyle=gradient;c.fillRect(-1,-1,2,2)
   c.restore()
  }
  ellipse(64,128,57,120,.48)
  for(const s of [-1,1])for(const z of [-axle,axle]){
   ellipse(64+s*wheelX*128/3,128+z*256/length,12,17,.72)
  }
 })
 mesh(g,new T.PlaneGeometry(3,length),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,.008,0).rotation.x=-Math.PI/2
}
function car(cad){
 const g=new T.Group()
 cars.push(g);scene.add(g)
 g.position.x=cad?2.55:-2.55
 g.rotation.y=cad?-.52:.52
 const body=carPaint(cad?0x5399c5:0x999ea5,.68,.34)
 const wheelbase=cad?1.47:1.46
 const width=z=>.946+.032*Math.exp(-(((Math.abs(z)-wheelbase)/.48)**2))-.084*Math.max(0,Math.abs(z)-1.74)**2
 const height=z=>.973-.022*z-.162*Math.max(0,(z-.83)/1.67)**1.7-.047*Math.max(0,-z-1.95)
 const warp=(x,z)=>z-Math.sign(z)*Math.max(0,(Math.abs(z)-1.95)/.55)**2*(.105*x*x+.163*x**8)
 const hood=(x,z)=>height(z)-.063*x*x+.024*Math.exp(-(((Math.abs(x)-.55)/.09)**2))*Math.max(0,Math.min(1,z-.6))
 const side=(z,y)=>width(z)-.065*(y-.59)**2+.013*Math.exp(-(((y-.35)/.047)**2))-.019*Math.max(0,(y-.77)*6)
 const bottom=z=>{
  const d=Math.abs(Math.abs(z)-wheelbase)
  return d<.398?.36+Math.sqrt(.398**2-d*d):.155
 }
 patch(g,body,112,128,(u,v)=>{
  const z=v*5-2.5,x=(2*u-1)*width(z)*.91
  return [x,hood(x,z),warp(x,z)]
 })
 for(const s of [-1,1]){
  // Rolled shoulders and flared arches
  patch(g,body,280,22,(u,v)=>{
   const z=u*5-2.5,a=.91*width(z),t=v*Math.PI/2
   const y=hood(a,z)-.077*(1-Math.cos(t))
   const x=a+(side(z,y)-a)*Math.sin(t)
   return [s*x,y,warp(x,z)]
  })
  patch(g,body,600,36,(u,v)=>{
   const z=u*5-2.5,y=bottom(z)+(hood(.91*width(z),z)-.077-bottom(z))*v,x=side(z,y)
   return [s*x,y,warp(x,z)]
  })
  for(const z of [-wheelbase,wheelbase]){
   wheel(g,s,z,cad)
   const arch=t=>{
    const a=Math.PI*t,q=z+.398*Math.cos(a),y=.36+.398*Math.sin(a)
    return [s*side(q,y),y,q]
   }
   patch(g,rubber,96,1,(u,v)=>{const [x,y,q]=arch(u);return [x-s*v*.29,y,q]})
   line(g,body,.009,range(61,(_,i)=>arch(i/60)))
  }
  for(const z of [-1.45,-.31,.93]){
   line(g,rubber,.003,range(33,(_,i)=>{
    const t=i/32,q=z+(z<-1?.41:.034)*t*t,y=.879-t*(z<-1?.64:.706)
    return [s*(side(q,y)+.002),y,q]
   }))
  }
  for(const z of [-1.15,-.16])oval(g,body,s*.956,.79,z,.023,.024,.102)
  box(g,black,s*.93,.157,0,.078,.054,2.12)
  line(g,black,.024,[[s*.857,.933,.69],[s*1.018,1,.633]])
  oval(g,black,s*1.02,1.035,.61,.133,.066,.093)
  oval(g,body,s*1.02,1.057,.614,.129,.052,.09)
  oval(g,chrome,s*1.02,1.035,.538,.098,.043,.014)
  line(g,black,.003,range(41,(u)=>{const x=s*(.72-.31*u),z=.96+1.54*u;return [x,hood(x,z)+.002,warp(x,z)]}))
 }
 box(g,rubber,0,.16,0,1.38,.08,4.61)
 groundOcclusion(g,6.3,wheelbase,.825)

 // Cabin profile, with a separate rear deck on the sedan
 const roof=new T.CatmullRomCurve3((cad?
 [[-1.99,.966],[-1.62,1.178],[-1.13,1.403],[-.68,1.465],[-.12,1.46],[.25,1.4],[.99,.93]]:
 [[-2.29,.97],[-1.82,1.151],[-1.15,1.354],[-.62,1.427],[-.1,1.421],[.26,1.361],[1.04,.928]]).map(([z,y])=>new T.Vector3(z,y,0)))
 function cabin(u,v){
  const {x:z,y:h}=roof.getPoint(u),b=height(z)-.057
  const r=.873-.34*(h-b)
  return [v*r,h-.036*v*v,z+.082*(1-v*v)*(2*u-1)]
 }
 for(const [a,b,mat] of [[0,.062,body],[.062,cad?.322:.367,tint],[cad?.322:.367,.79,body],[.79,1,tint]]){
  patch(g,mat,56,64,(u,v)=>cabin(a+u*(b-a),2*v-1))
 }
 for(const s of [-1,1]){
  function windowPoint(u,v){
   const [x,h,z]=cabin(u,s),base=height(z)-.058
   return [x+(.876*s-x)*v,h+(base-h)*v,z]
  }
  patch(g,body,152,16,windowPoint)
  function pane(u,v){
   const q=(cad?.147:.135)+u*(cad?.829:.844)
   const [x,y,z]=windowPoint(q,.055+v*.924)
   return [x+s*.006,y,z]
  }
  patch(g,tint,144,20,pane)
  for(const edge of [0,1])line(g,black,.009,range(65,(_,i)=>pane(i/64,edge)))
  for(const u of [0,.198,.56,1])line(g,black,u===.56?.019:.009,[pane(u,0),pane(u,.5),pane(u,1)])
  line(g,body,.023,range(70,(u)=>cabin(u,s)))
 }
 // Wrap front and rear graphics over the curved bumper surfaces.
 for(const end of [-1,1]){
  const z=end*2.5
  const surface=(u,v)=>{
   const a=.91*width(z),t=2*u-1
   const lip=hood(a,z)-.077
   const outer=side(z,lip)
   const edge=Math.max(0,(Math.abs(t)*outer-a)/(outer-a))
   const top=hood(Math.min(a,Math.abs(t)*outer),z)-.077*(1-Math.sqrt(Math.max(0,1-edge*edge)))
   const y=top*(1-v)+.155*v
   const x=t*side(z,Math.min(lip,y))
   return [x,y,warp(x,z)+end*.025*Math.sin(v*Math.PI)*(1-t*t)]
  }
  patch(g,body,144,32,surface)
  const map=fascia(cad,end===1)
  if(end<0){map.repeat.x=-1;map.offset.x=1}
  patch(g,new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false}),144,32,(u,v)=>{
   const [x,y,z]=surface(u,v)
   return [x,y,z+end*.004]
  })
  patch(g,black,70,4,(u,v)=>{
   const x=(2*u-1)*.936
   return [x,.137-.039*v,warp(x,z)+end*(.048+.03*Math.sin(v*Math.PI))]
  })
  if(!cad){
   for(let i=0;i<4;i++)mesh(g,new T.TorusGeometry(end>0?.043:.028,.006,8,28),chrome,(i-1.5)*(end>0?.07:.045),end>0?.565:.862,end*2.53)
  }
 }
 line(g,black,cad?.04:.02,range(61,(_,i)=>{
  const x=(i/30-1)*.82
  return [x,1.007+(cad?.065:0)-.05*x*x,warp(x,-2.5)]
 }))
 for(const s of [-1,1]){
  for(const offset of [.541,.719]){
   const x=s*offset,z=warp(x,-2.5)-.041
   mesh(g,new T.TorusGeometry(.073,.009,10,32),chrome,x,.229,z)
   mesh(g,new T.CircleGeometry(.073,32),rubber,x,.229,z+.001)
  }
 }
}

function fascia(cad,front){
 return texture(1536,512,c=>{
  c.scale(1.5,1.5)
  const ink='#090b12',led='#edffff',ruby='#ff263c'
  function poly(path,fill,edge='#171921',w=3){
   c.beginPath()
   path.forEach(([x,y])=>c.lineTo(x,y));c.closePath()
   c.fillStyle=fill;c.fill()
   c.strokeStyle=edge;c.lineWidth=w;c.stroke()
  }
  function vent(path){
   poly(path,ink)
   c.save();c.clip();c.beginPath()
   for(let j=0;j<27;j++)for(let i=0;i<47;i++){
    const x=i*23+j%2*11.5,y=j*13
    c.moveTo(x+14,y)
    for(let a=1;a<=6;a++)c.lineTo(x+14*Math.cos(a*Math.PI/3),y+8*Math.sin(a*Math.PI/3))
   }
   c.strokeStyle='#30333c';c.lineWidth=1.6;c.stroke();c.restore()
  }
  if(front){
   if(cad){
    vent([[191,48],[238,30],[786,30],[833,48],[733,152],[512,167],[291,152]])
    vent([[199,304],[230,209],[512,222],[794,209],[825,304]])
   }else vent([[280,31],[744,31],[826,109],[727,283],[297,283],[198,109]])
  }else{
   vent([[50,326],[126,246],[898,246],[974,326]])
   poly([[387,121],[637,121],[626,185],[398,185]],ink)
   c.fillStyle='#eceff4';c.textAlign='center';c.font='bold 27px monospace';c.fillText(cad?'BLACKWING':'RS 7',512,164)
   if(!cad){c.fillStyle=ruby;c.fillRect(76,87,872,10)}
  }
  for(let s=0;s<2;s++){
   c.save()
   if(s){c.translate(1024,0);c.scale(-1,1)}
   if(front&&cad){
    vent([[32,91],[133,109],[207,180],[189,302],[52,302]])
    poly([[15,16],[97,32],[197,52],[126,88],[86,97],[73,255],[45,262],[39,74]],ink)
    poly([[21,23],[83,45],[68,244],[55,250],[52,69]],led)
    poly([[87,53],[163,58],[112,71],[88,70]],led)
   }else if(front){
    vent([[21,258],[55,144],[97,142],[227,278],[63,300]])
    poly([[16,18],[278,40],[201,101],[67,91]],ink)
    for(let i=0;i<12;i++){
     const x=45+i*16,y=36+Math.sin(i*.25)*17
     poly([[x,y],[x+8,y],[x+23,y+17],[x+13,y+17]],led,led,1)
    }
   }else if(cad){
    poly([[15,50],[210,55],[103,86],[131,206],[78,204],[53,79]],ink)
    poly([[22,55],[186,60],[87,70],[111,195],[91,193],[66,69]],ruby)
   }else{
    poly([[8,120],[74,53],[379,86],[265,119]],'#430b19')
    c.fillStyle=ruby;c.fillRect(54,86,339,9)
    for(let i=0;i<14;i++)c.fillRect(80+i*18,63+i*1.4,10,21-i*1.3)
   }
   c.restore()
  }
  if(cad){
   c.translate(512,front?85:78);if(!front)c.scale(.67,.67)
   poly([[-55,-23],[55,-23],[40,13],[0,29],[-40,13]],'#d4d8e0')
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    c.fillStyle=['#b72924','#e5af46','#153065'][(i+j)%3];c.fillRect(-39+i*27,-17+j*11,24,9)
   }
  }
 })
}
car(false);car(true)

// Each station describes depth, half-width, shoulder height and roof height.
function flagship(phantom){
 const g=new T.Group()
 cars.push(g);scene.add(g)
 const body=carPaint(phantom?0x07080c:0xe00816,phantom?.62:.37,.29)
 const gold=finish(0xffcb64,.6,.23)
 const stations=phantom?[
  [-2.88,.88,1.02,1.06],[-2.65,.96,1.1,1.13],[-2.22,.99,1.13,1.18],
  [-1.65,.99,1.14,1.57],[-1.38,.98,1.14,1.63],[-.3,.98,1.14,1.64],
  [.16,.98,1.14,1.58],[.89,.99,1.13,1.17],[1.85,1,1.11,1.15],[2.7,.97,1.07,1.12],[2.88,.92,1.02,1.1]
 ]:[
  [-2.4,.94,.79,.83],[-2.16,1.02,.84,.87],[-1.45,1.02,.88,.96],
  [-.82,.97,.85,1.09],[-.46,.95,.81,1.134],[.12,.94,.79,1.12],
  [.45,.96,.78,1.02],[1.25,1,.74,.77],[1.52,1,.73,.734],[2.06,.955,.56,.57],[2.4,.8,.422,.44]
 ]
 const length=stations.at(-1)[0],axle=phantom?1.79:1.36
 function profile(z){
  const i=Math.max(1,stations.findIndex(p=>p[0]>=Math.min(length,z)))
  const a=stations[i-1],b=stations[i],t=(z-a[0])/(b[0]-a[0])
  return a.map((v,k)=>v+t*(b[k]-v))
 }
 const roofWidth=(w,h,r)=>w-.083-(r-h)*(phantom?.29:.64)
 const depth=u=>(2*u-1)*length
 const well=phantom?.438:.393
 for(const s of [-1,1]){
  patch(g,body,680,30,(u,v)=>{
   const z=depth(u),[,w,h]=profile(z),d=Math.abs(Math.abs(z)-axle)
   const low=d<well?well-.033+Math.sqrt(well*well-d*d):.133
   return [s*(w-.028*v**6-.038*(1-v)**4),low+(h-low)*v,z]
  })
  patch(g,body,224,16,(u,v)=>{
   const z=depth(u),[,w,h,r]=profile(z)
   return [s*((w-.028)*(1-v)+roofWidth(w,h,r)*v),h+(r-h)*v,z]
  })
  const pane=(z,v)=>{
   const [,w,h,r]=profile(z)
   return [s*((w-.028)*(1-v)+roofWidth(w,h,r)*v+.007),h+(r-h)*v,z]
  }
  const lo=phantom?-1.75:-.84,hi=phantom?.78:1.08
  patch(g,tint,144,12,(u,v)=>pane(lo+(hi-lo)*u,.04+.86*v))
  for(const v of [.04,.9])line(g,phantom?chrome:black,.009,range(65,(_,i)=>pane(lo+(hi-lo)*i/64,v)))
  for(const z of phantom?[-1.44,-.49]:[-.63])line(g,black,.023,[pane(z,0),pane(z,1)])
  for(const z of [-axle,axle]){
   const start=g.children.length
   wheel(g,s,z,false,phantom)
   if(phantom){
    for(const obj of g.children.slice(start)){
     obj.position.y*=1.12;obj.position.z=z+(obj.position.z-z)*1.12
     obj.scale.multiplyScalar(1.12)
     obj.position.x-=s*.039
    }
    oval(g,black,s*1.019,.406,z,.019,.303,.303)
    for(const radius of [.293,.084])mesh(g,wheelRing(radius,.011),radius>.2?chrome:gold,s*1.039,.406,z).rotation.y=1.571
   }
  }
  box(g,black,s*.949,.129,0,.084,.054,2*(axle-well))
  const y=phantom?1.19:.893
  line(g,black,.018,[[s*.835,y-.09,.67],[s*1.045,y,.57]])
  oval(g,black,s*1.051,y,.56,.119,.061,.103)
  if(phantom){
   line(g,gold,.005,range(80,u=>{const [z,w,h]=profile(depth(u));return [s*(w-.006),h-.079,z]}))
   for(const z of [-.645,-.34])oval(g,chrome,s*.987,.955,z,.021,.023,.115)
   for(const z of [-.49,.864])line(g,rubber,.005,[[s*.96,1.14,z],[s*.986,.87,z],[s*.986,.42,z],[s*.953,.17,z]])
   box(g,black,s*.69,.836,2.886,.376,.163,.028)
   box(g,white,s*.69,.898,2.904,.343,.015,.01)
   box(g,chrome,s*.69,.785,2.905,.301,.009,.01)
   box(g,black,s*.69,.39,2.887,.33,.105,.025)
   box(g,white,s*.69,.39,2.904,.26,.009,.013)
   box(g,chrome,s*.742,.764,-2.894,.176,.305,.03)
   box(g,red,s*.742,.764,-2.916,.149,.281,.021)
   box(g,black,s*.742,.764,-2.934,.091,.217,.02)
   box(g,chrome,s*.634,.237,-2.897,.279,.112,.044)
   box(g,rubber,s*.634,.237,-2.924,.243,.084,.03)
   line(g,gold,.011,[[0,1.12,2.79],[0,1.19,2.8],[s*.043,1.23,2.74]])
  }else{
   patch(g,black,10,2,(u,v)=>{
    const z=-.956+u*(.73-.43*v)
    return [s*(profile(z)[1]+.007),.207+v*(.552-.12*u),z]
   })
   patch(g,black,10,2,(u,v)=>{
    const z=1.83+.425*u
    return [s*(.82-.33*u-.138*v),profile(z)[3]+.013,z]
   })
   for(const v of [-1,1])line(g,white,.011,[[s*(.675+.075*v),.654,1.924],[s*.576,.588,2.053],[s*.455,.507,2.2]])
   patch(g,black,4,1,(u,v)=>[s*(.25+u*.541+v*.105*(1-u)),.133+v*.239,2.412])
   box(g,black,s*.409,.997,-2.125,.066,.328,.136).rotation.x=-.32
   box(g,black,s*.948,1.14,-2.16,.04,.116,.312)
   box(g,red,s*.686,.687,-2.436,.416,.027,.018)
   for(let j=0;j<3;j++)box(g,red,s*(.55+j*.117),.696,-2.449,.016,.082,.018).rotation.z=s*.76
   mesh(g,new T.TorusGeometry(.077,.012,8,32),chrome,s*.303,.484,-2.451)
   mesh(g,new T.CircleGeometry(.077,32),rubber,s*.303,.484,-2.456)
  }
 }
 for(const end of [-1,1]){
  const z=end*length,[,w,h,r]=profile(z)
  patch(g,body,40,2,(u,v)=>[(2*u-1)*(w-.022),r-.04+v*(.04+.024*Math.sin(u*Math.PI)),z])
  patch(g,body,28,3,(u,v)=>[(2*u-1)*(w-.022),.13+v*(r-.13),z])
  box(g,black,0,.124,z,1.96*w,.04,.073)
 }
 const panels=phantom?[-length,-2.2,-1.58,.13,.9,length]:[-length,-1.55,-.82,.17,1.27,length]
 for(let i=1;i<panels.length;i++){
  patch(g,i%2?body:tint,80,48,(u,v)=>{
   const z=panels[i-1]+u*(panels[i]-panels[i-1]),[,w,h,r]=profile(z)
   return [(2*v-1)*roofWidth(w,h,r),r+.024*Math.sin(v*Math.PI),z]
  })
 }
 if(phantom){
  box(g,chrome,0,.736,2.894,.87,.691,.05)
  box(g,rubber,0,.723,2.925,.8,.609,.027)
  for(let i=-13;i<=13;i++)box(g,chrome,i*.029,.721,2.946,.011,.602,.022)
  box(g,chrome,0,.94,-2.895,1.09,.042,.05)
  box(g,rubber,0,.72,-2.9,.56,.158,.035)
 }else{
  box(g,black,0,1.139,-2.16,1.92,.047,.262).rotation.x=.1
  box(g,rubber,0,.533,-2.415,1.818,.395,.033)
  for(let i=-4;i<=4;i++)box(g,black,i*.183,.196,-2.38,.035,.183,.25)
  for(let i=0;i<6;i++)box(g,black,0,profile(-1.99+i*.18)[3]+.044,-1.99+i*.18,.962,.029,.115).rotation.x=-.29
  oval(g,gold,0,.515,2.275,.042,.015,.05)
 }
 box(g,rubber,0,.14,0,1.32,.085,1.93*length)
 groundOcclusion(g,2.55*length,axle,phantom?.786:.825)
}
flagship(true);flagship(false)


// Industrial bays, illuminated inspection rails and numbered shutters
const floorNormal=microSurface.normalMap.clone()
floorNormal.repeat.set(150,150)
const floor=new T.MeshStandardMaterial({color:0x282538,roughness:.94,normalMap:floorNormal,normalScale:new T.Vector2(.65,.65)})
const wall=paint(0x242138),trim=paint(0x403a58)
box(scene,floor,0,-.06,0,100,.12,100).receiveShadow=true
const grid=new T.GridHelper(100,100,0x514966,0x514966)
grid.position.y=.002
scene.add(grid)
const accents=[0xff9864,0x68caff,0xfbd17b,0xff4654]
for(let i=0;i<4;i++){
 const side=new T.Group()
 side.rotation.y=i*Math.PI/2
 side.scale.x=2
 side.position.set(-12*Math.sin(side.rotation.y),0,-12*Math.cos(side.rotation.y))
 scene.add(side)
 box(side,wall,0,4,-13,26,8,.3)
 for(let x=-12;x<=12;x+=3){
  box(side,trim,x,4,-12.7,.22,8,.36)
  box(side,white,x,3.3,-12.5,.055,3.6,.06)
 }
 box(side,trim,0,1,-12.7,26,.14,.32)
 box(side,white,0,6,-12.6,26,.05,.32)
}
const shutters=new T.Group(),ceiling=new T.Group()
scene.add(shutters,ceiling)
const vehicleGeometry=cars.map(vehicle=>vehicle.children.flatMap(part=>{
 const overview=overviewGeometries.get(part.geometry)
 return overview?[[part,part.geometry,overview]]:[]
}))
cars.forEach((vehicle,i)=>{
 for(const part of vehicle.children){
  if(part.material.transparent)continue
  part.castShadow=true
  part.receiveShadow=true
 }
 vehicle.position.x=(i-1.5)*4.27
 vehicle.rotation.y=[.31,.28,-.25,-.32][i]
 const x=vehicle.position.x, light=glow(accents[i])
 const bay=new T.Group()
 scene.add(bay);bay.position.x=x;bay.rotation.y=vehicle.rotation.y
 for(const sign of [-1,1]){
  box(bay,light,sign*1.39,.009,0,.035,.01,5.9)
  box(bay,light,0,.009,sign*2.95,2.81,.01,.035)
  box(bay,white,sign*1.39,4.4,0,.13,.07,5.9)
  box(bay,white,0,4.4,sign*2.95,2.81,.07,.13)
 }
 const lights=new T.Group()
 ceiling.add(lights);lights.position.copy(bay.position);lights.rotation.copy(bay.rotation)
 for(const part of [...bay.children])if(part.position.y>4)lights.add(part)
 const wx=x*1.48
 box(shutters,dark,wx,2.78,-10.11,6.18,5.52,.07)
 for(let j=0;j<23;j++)box(shutters,dark,wx,.14+j*.24,-10,6.18,.225,.2)
 for(const s of [-1,1])box(shutters,light,wx+s*3.1,2.78,-9.87,.075,5.55,.1)
 box(shutters,light,wx,5.55,-9.87,6.23,.075,.1)
 const label=document.createElement('canvas')
 label.width=1024;label.height=256
 const ctx=label.getContext('2d')
 ctx.fillStyle='#'+accents[i].toString(16);ctx.font='900 128px monospace';ctx.textAlign='center'
 ctx.fillText(['01 / AUDI','02 / CADILLAC','03 / PHANTOM','04 / SVJ'][i],512,175)
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace
 mesh(shutters,new T.PlaneGeometry(6,1.5),new T.MeshBasicMaterial({map,transparent:true}),wx,3.65,-9.83)
 const lamp=new T.PointLight(accents[i],12,12)
 lamp.position.set(x,3,-3);scene.add(lamp)
})
scene.add(new T.HemisphereLight(0xfff4ff,0x9988ab,1.65))
const sun=new T.DirectionalLight(0xfff4ed,2.1)
sun.position.set(-3,6,4)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-10,right:10,top:7,bottom:-7,near:.1,far:19})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1024,1024)
sun.shadow.radius=3
sun.shadow.bias=-.00015
sun.shadow.normalBias=.025
scene.add(sun)
const facts=[
 [
 ['4.0 L V8','The RS 7 Sportback performance produces 630 PS. Its full 850 Nm of torque is available from just 2,300 rpm.'],
 ['Eight gears','An eight-speed tiptronic transmission pairs the V8 with a hydraulic torque converter.'],
 ['Quattro','A self-locking center differential connects the front and rear axles for permanent all-wheel drive.'],
 ['Two electrical systems','The RS 7 runs both a conventional 12-volt system and a 48-volt electrical network.']
 ],
 [
 ['Hand-built V8','The 2024 CT5-V Blackwing’s supercharged 6.2-liter V8 delivers 668 hp and 659 lb-ft of torque.'],
 ['Three pedals','Cadillac made a six-speed manual standard. The optional automatic adds four more gears.'],
 ['A sedan record','For the 2024 model year, the Blackwing was the most powerful sedan Cadillac had ever built.'],
 ['Magnetic Ride Control','The fourth generation of Cadillac’s adaptive suspension comes standard on the Blackwing.']
 ]
]
facts.push([
 ['A century of Phantom','The first Phantom arrived in 1925. Rolls-Royce marked its centenary in 2025 with a special collection.'],
 ['Aluminium architecture','Phantom VIII introduced the aluminium spaceframe that Rolls-Royce calls the Architecture of Luxury.'],
 ['Art in the doors','The Centenary collection recreates one of Henry Royce’s oil paintings in the rear door panels.'],
 ['The Gallery','Behind a sheet of glass stretching across the dashboard, owners can display a work of art commissioned for their car.']
],[
 ['Zero to 100','The Aventador SVJ coupé accelerates from rest to 100 km/h in 2.8 seconds.'],
 ['Four-wheel steering','The rear wheels steer too, helping the SVJ turn tightly at low speeds and stay stable at high speeds.'],
 ['Active wing','Air channels inside the rear wing let the ALA system change downforce on either side during a turn.'],
 ['Naturally aspirated V12','The 6.5-liter V12 produces 770 CV at 8,500 rpm without a turbocharger or supercharger.']
])
let selected=-1,angle=0,pitch=.13,zoom=1,focus=0,yaw=0,distance=12,last=-1

const buttons=[get('#audi'),get('#cad'),get('#phantom'),get('#svj')]
const angles=[...document.querySelectorAll('#angles button')]
function choose(i){
 selected=i;zoom=1;pitch=i<0?.19:.13
 vehicleGeometry.forEach((parts,index)=>{
  for(const [part,detail,overview] of parts)part.geometry=index===i?detail:overview
 })
 angle=i<0?0:cars[i].rotation.y+(i>=2?.69:-.69)
 last=-1
 get('article').hidden=get('#angles').hidden=i<0
 get('#help').textContent=i<0?'Select a car to explore • Drag to orbit':'Drag or use arrow keys to discover facts'
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 document.body.style.setProperty('--accent',i<0?'#ffae78':'#'+accents[i].toString(16))
 draw()
}
function updateFact(){
 if(selected<0)return
 const index=(Math.round((yaw-cars[selected].rotation.y)*2/Math.PI)%4+4)%4
 if(last===index)return
 last=index
 const [title,body]=facts[selected][index]
 get('article b').textContent='0'+(index+1)+' / 04   •   '+title
 get('article p').textContent=body
 angles.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}
let frame,tilt=pitch
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
function requestDraw(){
 if(frame===undefined)frame=requestAnimationFrame(draw)
}
function draw(){
 cancelAnimationFrame(frame)
 frame=undefined
 const wide=selected<0
 const target=wide?0:cars[selected].position.x
 const aspect=Math.max(1.24,camera.aspect)
 camera.fov=2*Math.atan(Math.tan(Math.PI/9)*aspect/camera.aspect)*180/Math.PI
 const radius=(wide?Math.max(12,25/aspect):Math.max(8,9.4/aspect)*(selected===2?1.14:1))*zoom
 const speed=matchMedia('(prefers-reduced-motion: reduce)').matches?1:.16
 focus+=(target-focus)*speed
 yaw+=wrap(angle-yaw)*speed
 tilt+=(pitch-tilt)*speed
 distance+=(radius-distance)*speed
 
 camera.position.set(focus+Math.sin(yaw)*distance*Math.cos(tilt),.8+distance*Math.sin(tilt),Math.cos(yaw)*distance*Math.cos(tilt))
 camera.lookAt(focus,wide?.91:.8,0)
 shutters.visible=camera.position.z> -9.4
 for(const obj of shutters.children)if(obj.material.map)obj.visible=wide
 ceiling.visible=camera.position.y<4.25
 camera.near=.05
 cars.forEach((car,i)=>{
  const dx=car.position.x-focus
  car.visible=wide||i===selected||dx*Math.sin(yaw)<2
 })
 camera.updateProjectionMatrix()
 if(!wide)camera.projectionMatrix.elements[9]=-Math.min(.48,(185+290*(1-zoom))/innerHeight)
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 updateFact()
 renderer.render(scene,camera)
 if(Math.abs(target-focus)+Math.abs(radius-distance)+Math.abs(wrap(angle-yaw))+Math.abs(pitch-tilt)>.001)requestDraw()
}

function resize(){
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 draw()
}
window.addEventListener('resize',resize)
buttons.forEach((b,i)=>b.onclick=()=>choose(i))
get('#reset').onclick=()=>choose(-1)
angles.forEach((b,i)=>b.onclick=()=>{angle=cars[selected].rotation.y+i*Math.PI/2;draw()})
function scaleBy(amount){
 zoom=T.MathUtils.clamp(zoom*amount,.73,1.09)
 requestDraw()
}
get('aside button').onclick=()=>scaleBy(.88)
get('aside button:last-child').onclick=()=>scaleBy(1.14)
canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(.001*e.deltaY))}
let drag
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,angle,pitch}
}
canvas.onpointermove=e=>{
 if(!drag)return
 angle=drag.angle+(drag.x-e.clientX)*.009
 pitch=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*.005,.04,.73)
 requestDraw()
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
  const hit=ray.intersectObjects(cars.filter(c=>c.visible))[0]
  if(hit) choose(cars.indexOf(hit.object.parent))
 }
 drag=null
}
window.onkeydown=e=>{
 if(e.key==='Escape'){if(selected<0)returnToRoom();else choose(-1)}
 if(e.key==='ArrowRight')angle+=.24
 if(e.key==='ArrowLeft')angle-=.24
 if(e.key==='ArrowUp')pitch=Math.min(.73,pitch+.08)
 if(e.key==='ArrowDown')pitch=Math.max(.04,pitch-.08)
 draw()
}
let leaving=false
async function returnToRoom(){
 if(leaving)return
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  location.href='index.html#return'
  return
 }
 leaving=true
 document.body.classList.add('leaving')
 await get('#arrival').animate([{opacity:0},{opacity:1}],{
  duration:680,delay:220,easing:'ease-in-out',fill:'both'
 }).finished
 location.href='index.html#return'
}
get('header a').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 returnToRoom()
}
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 leaving=false
 document.body.classList.remove('leaving')
 get('#arrival').getAnimations().forEach(a=>a.cancel())
})
renderer.setSize(innerWidth,innerHeight)
camera.aspect=innerWidth/innerHeight
choose(-1)







