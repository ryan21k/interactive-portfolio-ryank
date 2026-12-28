/* Export CMU Graphics Lab take 07_01 (MotionBuilder BVH conversion).
 * Usage: node tools/export-neuer-walk.cjs /path/to/07_01.bvh
 */
const fs = require('node:fs');
const path = require('node:path');
const T = require('../vendor/three/three.min.js');
const [header,motion] = fs.readFileSync(process.argv[2],'utf8').split(/\bMOTION\s*/);
const tokens = header.match(/[^\s{}]+|[{}]/g);
let index=1, channel=0;
function readJoint(){
 const type=tokens[index++];
 const name=tokens[index++];
 index+=2;
 const offset=new T.Vector3(...tokens.slice(index,index+=3).map(Number));
 const channels=tokens[index]==='CHANNELS'
  ? tokens.slice(index+2,index+=2+Number(tokens[index+1])) : [];
 const start=channel;
 channel+=channels.length;
 const children=[];
 while(tokens[index]!=='}') children.push(readJoint());
 index++;
 return {name,offset,channels,start,children};
}
const hips=readJoint();
const axes={X:new T.Vector3(1,0,0),Y:new T.Vector3(0,1,0),Z:new T.Vector3(0,0,1)};
const frames=motion.trim().split(/\r?\n/).slice(2).map(line=>{
 const values=line.trim().split(/\s+/).map(Number), pose={};
 function solve(j,parentPosition,parentRotation){
  const p=j.offset.clone(),q=new T.Quaternion();
  j.channels.forEach((c,k)=>{
   const value=values[j.start+k];
   if(c.endsWith('position'))p[c[0].toLowerCase()]+=value;
   else q.multiply(new T.Quaternion().setFromAxisAngle(axes[c[0]],value*Math.PI/180));
  });
  p.applyQuaternion(parentRotation).add(parentPosition);
  q.premultiply(parentRotation);
  pose[j.name]={p,q};
  j.children.forEach(child=>solve(child,p,q));
 }
 solve(hips,new T.Vector3(),new T.Quaternion());
 return pose;
});

// Crop a full stride and remove the traveling root. Coordinates are in rig units.
const first=76,last=208,step=3,scale=.05;
const start=frames[first].Hips.p,end=frames[last].Hips.p;
const stride=(end.z-start.z)*scale;
const samples=[];
for(let k=first;k<=last;k+=step){
 const t=(k-first)/(last-first),f=frames[k],hip=f.Hips.p;
 const torso=new T.Euler().setFromQuaternion(f.Spine1.q,'YXZ');
 const rootX=T.MathUtils.lerp(start.x,end.x,t);
 const rootZ=T.MathUtils.lerp(start.z,end.z,t);
 const legs=[],arms=[];
 for(const [s,side] of [[-1,'Right'],[1,'Left']]){
  const foot=f[side+'Foot'].p,toe=f[side+'ToeBase'].p;
  const pitch=Math.atan2(foot.y-toe.y,Math.hypot(toe.z-foot.z,toe.x-foot.x));
  const arm=f[side+'Arm'].p,hand=f[side+'Hand'].p;
  legs.push(s*.10+(foot.x-rootX)*scale*.30,-.813+(foot.y-1.12-.50*t)*scale,
   (foot.z-rootZ)*scale,(pitch-.286)*.7,
   T.MathUtils.clamp((toe.x-foot.x)/2,-.25,.25));
  arms.push(s*.192+(hand.x-arm.x)*scale,.598+(hand.y-arm.y)*.059,-.022+(hand.z-arm.z)*.055);
 }
 samples.push([(hip.x-rootX)*scale,(hip.y-16.65-.55*t)*scale,torso.x*.45,torso.y*.65,torso.z*.65,...legs,...arms]);
}
// Distribute the small difference between the two captured strides' boundary poses.
const drift=samples.at(-1).map((value,i)=>value-samples[0][i]);
const rows=samples.slice(0,-1).map((row,i)=>row.map((v,j)=>+(v-drift[j]*(i/(samples.length-1)-.5)).toFixed(5)));
const output='// CMU Graphics Lab Motion Capture Database, take 07_01 (https://mocap.cs.cmu.edu/).\n'
 + '// Sample order: pelvis X/Y, chest XYZ, ankle XYZ + pitch/yaw (R/L), wrist XYZ (R/L).\n'
 + 'const neuerWalk = {stride: '+stride.toFixed(5)+', frames: [\n'+rows.map(row=>' '+JSON.stringify(row)).join(',\n')+'\n]}\n';
fs.writeFileSync(path.join(__dirname,'../features/sports/soccer/neuer-walk.js'),output);
