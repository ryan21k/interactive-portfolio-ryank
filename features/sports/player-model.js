function addPlayerFace(T, root, skin, hair, {y,width,jaw,depth=.132,brow,noseWidth,eyeSpacing,hairline}){
 const face=new T.Group()
 face.position.set(0,y,.016)
 root.add(face)
 const height=.151
 const contour=v=>v<0?1+(.19+jaw)*v:1-.04*v
 const shape=(x,y)=>{
  const cheeks=.008*Math.exp(-((Math.abs(x)-.56)**2/.09+(y+.17)**2/.14))
  const sockets=.012*Math.exp(-((Math.abs(x)-eyeSpacing)**2/.045+(y-.14)**2/.035))
  const bridge=.016*Math.exp(-(x*x/.026+(y-.01)**2/.21))
  const chin=.008*Math.exp(-(x*x/.19+(y+.72)**2/.045))
  return cheeks-sockets+bridge+chin
 }
 const scalp=new T.SphereGeometry(1,40,28),vertices=scalp.attributes.position
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),v=vertices.getY(i),z=vertices.getZ(i)
  vertices.setXYZ(i,x*width*contour(v),v*height,z*depth+Math.max(0,z)*shape(x,v))
 }
 scalp.computeVertexNormals()
 face.add(new T.Mesh(scalp,skin))
 if(hairline){
  const [front,thickness,part]=hairline
  const cap=new T.SphereGeometry(1,40,16,0,Math.PI*2,0,Math.PI/2)
  const points=cap.attributes.position
  for(let i=0;i<points.count;i++){
   const px=points.getX(i),py=points.getY(i),pz=points.getZ(i)
   const angle=Math.atan2(px,pz)
   const fringe=front+.36*(1-Math.cos(angle))+.08*Math.sin(angle*3+part)
   const theta=Math.acos(py)*fringe/(Math.PI/2)
   const v=Math.cos(theta),r=Math.sin(theta)
   const volume=thickness*v*v
   points.setXYZ(i,Math.sin(angle)*r*(width+.003)*contour(v),v*(height+.002)+volume,Math.cos(angle)*r*(depth+.005))
  }
  cap.computeVertexNormals()
  face.add(new T.Mesh(cap,hair))
 }
 const detail=new T.SphereGeometry(1,16,10)
 const shade=(factor,roughness=.82)=>new T.MeshStandardMaterial({color:skin.color.clone().multiplyScalar(factor),roughness})
 const earCrease=shade(.64),lip=shade(.69),nose=shade(.96)
 const sclera=new T.MeshStandardMaterial({color:0xc8bcb0,roughness:.42})
 const iris=new T.MeshStandardMaterial({color:0x35261d,roughness:.38})
 function oval(mat,x,y,z,w,h,d){
  const mesh=new T.Mesh(detail,mat)
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);face.add(mesh)
  return mesh
 }
 const tipZ=depth+.02
 oval(nose,0,-.029,tipZ,noseWidth,.022,.02)
 oval(lip,0,-.071,depth-.011,.032,.005,.007)
 for(const side of [-1,1]){
  oval(skin,side*(width-.004),-.014,-.013,.017,.032,.019).rotation.z=-side*.24
  oval(earCrease,side*(width+.006),-.012,.001,.007,.017,.005)
  oval(nose,side*.014,-.039,tipZ-.007,.012,.009,.011)
  oval(earCrease,side*.013,-.045,tipZ-.001,.006,.003,.004)
  const x=side*width*eyeSpacing
  oval(sclera,x,.022,depth-.017,.019,.007,.009).rotation.y=side*.31
  oval(iris,x,.022,depth-.009,.006,.006,.003)
  oval(hair,x,.044,depth-.018,.024,brow,.005).rotation.z=-side*.13
 }
}

function athleteLimb(T, start, end, fullness){
 const profile=[[start*.94,-.5],[start,-.39],[start*fullness,-.17],[(start+end)*.54,.06],[end*1.19,.31],[end,.5]]
 return new T.LatheGeometry(profile.map(([radius,y])=>new T.Vector2(radius,y)),20)
}

function paintKitFabric(context,width,height){
 for(let y=1;y<height;y+=5){
  for(let x=2+y%2;x<width;x+=6){
   context.fillStyle='#00000019';context.fillRect(x,y,2,2)
   context.fillStyle='#ffffff13';context.fillRect(x,y+2,2,1)
  }
 }
}
