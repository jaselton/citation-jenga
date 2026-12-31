import R from '@dimforge/rapier3d-compat'
export const ready=R.init()
export function simulate(items,direction=-1){
 const single=items[0].single,world=new R.World({x:0,y:single?-22.4:-45,z:0}),hz=single?150:90
 world.timestep=(single?2.5:1)/hz;world.numSolverIterations=single?9:6
 world.createCollider(R.ColliderDesc.cuboid(70,.1,70).setTranslation(0,-.1,0).setFriction(.42).setRestitution(.28))
 // Pull against loaded contacts. The yellow block stays in the solver until clear.
 const src=items[0].pos
 const pull=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(src.x,src.y,src.z))
 world.createCollider(R.ColliderDesc.cuboid(1.629,.319,.53).setFriction(single?.025:.15).setFrictionCombineRule(single?R.CoefficientCombineRule.Min:R.CoefficientCombineRule.Average),pull)
 if(single)pull.setEnabled(false)
 const blocks=items.slice(1).map(it=>{
  const {pos,side}=it
  const rb=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(pos.x,pos.y,pos.z).setRotation({x:0,y:Math.sin(it.yaw/2),z:0,w:Math.cos(it.yaw/2)}).setAngularDamping(.11).setLinearDamping(.035))
  world.createCollider(R.ColliderDesc.cuboid(1.629,.319,.53).setFriction(single?.37:.16).setRestitution(single?.19:.37),rb)
  return {rb,it,remove:single?Infinity:Math.round((it.start)*hz)}
 })
 const frames=[],drops=[]
 function capture(){
  const a=new Float32Array(blocks.length*7)
  let m=0,drop=0
  for(const {rb,it} of blocks){
   const p=rb.translation(),q=rb.rotation()
   a[m++]=p.x;a[m++]=p.y;a[m++]=p.z;a[m++]=q.x;a[m++]=q.y;a[m++]=q.z;a[m++]=q.w
   if(single||!it.a.lost)drop=Math.max(drop,it.pos.y-p.y)
  }
  frames.push(a);const prev=drops.at(-1)||0;drops.push(prev+Math.max(0,drop-prev)*.037)
 }
 capture()
 function step(){
  const t=frames.length/hz,u=Math.min(1,t/.92)
  if(!single&&t<.92)pull.setNextKinematicTranslation({x:src.x+direction*3.54*u*u*(3-2*u),y:src.y,z:src.z})
  else if(pull.isEnabled())pull.setEnabled(false)
  for(const {rb,it,remove} of blocks){
   if(remove!==frames.length-1)continue
   it.point.copy(rb.translation());it.pose.copy(rb.rotation())
   rb.setEnabled(false)
  }
  world.step();capture()
 }
 let drop=0
 return {dispose:()=>world.free(),dropped:()=>drop,at(sec){
  const f=Math.round(sec*hz)
  while(frames.length<=f)step()
  const frame=frames[f];drop=drops[f]
  let m=0
  for(const {it} of blocks){
   it.o.position.fromArray(frame,m);it.o.quaternion.fromArray(frame,m+3);m+=7
  }
 }}
}
