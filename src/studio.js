import {played,clears,pullStart} from './timing.js'
import {layout} from './layout.js'
import {simulate} from './fall.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import pieces from './pieces.json'

const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function setup(root,onClick,onPull){
const renderer=new T.WebGLRenderer({canvas:root,antialias:true,preserveDrawingBuffer:true,alpha:false})

renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16
const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1.8,.1,180)
scene.background=new T.Color(0x0b151b)
const studio=new T.Scene();studio.background=new T.Color(0x191919)
function soft(x,y,z,w,h,c,p){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(p),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m)
}
soft(-6,12,0,13,4,0xfff2d9,5);soft(8,10,-9,12,3,0xfdf5e0,9)
soft(-10,0,4,1,18,0xb9e8ff,6);soft(11,0,3,1,19,0xffffff,6);soft(-9,0,7,.35,18,0xffffff,7)
soft(1,3,10,9,.5,0xfff8e1,6);soft(-4,-3,-9,15,2,0xf1bd80,2.2);soft(0,-9,3,17,15,0x203338,.9)
const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(studio,.025).texture;pm.dispose()
function tex(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
const bg=tex(2048,768,(g,w,h)=>{
 let a=g.createRadialGradient(1024,476,5,1024,476,640);a.addColorStop(0,'#55534e');a.addColorStop(.5,'#252529');a.addColorStop(1,'#101014');g.fillStyle=a;g.fillRect(0,0,w,h)
 for(let i=0;i<w;i+=10)for(let j=0;j<h;j+=10){g.fillStyle='rgba(240,222,188,'+(.06+.17*Math.pow(Math.cos(i*.01+j*.012),4))+')';g.fillRect(i,j,1.4,1.4)}
})
const wall=new T.Mesh(new T.PlaneGeometry(180,34),new T.MeshBasicMaterial({map:bg,toneMapped:false}));wall.position.set(0,9,-18);scene.add(wall);const back=wall.clone();back.rotation.y=-Math.PI/2;back.position.set(40,9,22);scene.add(back)
const floor=new Reflector(new T.PlaneGeometry(150,150),{textureWidth:768,textureHeight:432,color:0x24211e,multisample:0,clipBias:.001})
floor.rotation.x=-Math.PI/2;floor.position.y=-.013;scene.add(floor)
const deck=tex(1024,1024,(g,w,h)=>{let a=g.createRadialGradient(512,508,20,512,508,455);a.addColorStop(0,'#454343');a.addColorStop(.5,'#222225');a.addColorStop(1,'#101014');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#ddc9ab55';for(let i=0;i<w;i+=9)for(let j=0;j<h;j+=9)g.fillRect(i,j,1,1)})
const mat=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshBasicMaterial({map:deck,transparent:true,opacity:.82,depthWrite:false,toneMapped:false}));mat.rotation.x=-Math.PI/2;mat.renderOrder=-50;mat.position.y=-.008;scene.add(mat)
function glow(col,size,opacity){
 let m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:shade,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity}));m.rotation.x=-Math.PI/2;m.renderOrder=-10;scene.add(m);return m
}
const shade=tex(128,128,(g)=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'white');a.addColorStop(.42,'#fff6');a.addColorStop(1,'#fff0');g.fillStyle=a;g.fillRect(0,0,128,128)})
const shadows=[];for(let i=-2;i<=2;i++){
 let s=new T.Mesh(new T.PlaneGeometry(7,7),new T.MeshBasicMaterial({map:shade,color:0x000000,transparent:true,opacity:1,depthWrite:false}));s.rotation.x=-Math.PI/2;s.renderOrder=-40;shadows.push(s);scene.add(s)
}
let sun=new T.DirectionalLight(0xfff6eb,1.25);sun.position.set(-7,13,3);scene.add(sun)
const geometry=new RoundedBoxGeometry(3.27,.638,1.074,2,.065)
const glass=new T.MeshPhysicalMaterial({color:0xfff3da,roughness:.085,metalness:.48,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide,transmission:0,thickness:1.21,ior:1.49,attenuationDistance:1.55,attenuationColor:0x8ab9ce,clearcoat:.28,clearcoatRoughness:.06,envMapIntensity:1.45})
glass.forceSinglePass=true
glass.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.25);
 float band=pow(0.5+0.5*sin(vViewPosition.x*3.0+vViewPosition.y*1.35),6.);
 outgoingLight+=vec3(.46,.39,.34)*rim*.95+vec3(.13,.105,.085)*band;
 diffuseColor.a=clamp(.118+rim*.36+length(outgoingLight)*.055,.15,.89);
 #include <opaque_fragment>`)
}
const matlit=(color,emissive)=>new T.MeshPhysicalMaterial({color,emissive,emissiveIntensity:.64,roughness:.16,clearcoat:1,metalness:.15,envMapIntensity:.8})
const yellow=matlit(0xffff00,0xeaea00),ice=matlit(0x92c5ec,0x356b9d),amber=matlit(0xff5e21,0xe32903)
const splinters=[0xfdfa54,0x97c3ee,0xf5e4d2,0xbceaff].map(c=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide,metalness:.68,roughness:.08,emissive:c,emissiveIntensity:.12}))
const shards=pieces.map(([v,verts,idx])=>{let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo=geo.toNonIndexed();geo.computeVertexNormals();return geo})
const outlines=new T.EdgesGeometry(new T.BoxGeometry(3.215,.586,1.02))
const edgeMat=new T.LineBasicMaterial({color:0xffebcd,transparent:true,opacity:.19,depthWrite:false})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
let group,items=[],bits=[],links=[],time=0,angle=0,dist,focus=-1,grab,drag=0,aim,selected
const pending=matlit(0xd7b6fc,0x6d428b),checked=matlit(0xffc583,0x7c4820),mint=matlit(0x77e8bd,0x205a41),flash=matlit(0xfff7d5,0x92856c)
let fallSim,breakAt=Infinity,simSign=0
let direction=-1,returnFrame=0,span=0,height=0
const pullTime=.92,travel=3.54
function releaseTime(f){return pullTime*(.5-Math.sin(Math.asin(1-2*clamp(f))/3))}
const titleTex=(label,color)=>new T.MeshBasicMaterial({map:tex(640,100,g=>{g.fillStyle=color;g.textAlign='center';g.font='bold 52px Arial';g.fillText(label,320,70,596)}),transparent:true,depthWrite:false,toneMapped:false})
let single=false,claims=0
// One clock for the rendered pull, the counter and the start of free fall.
function build(name,list,seed,jiang=false){
 claims=list.filter(a=>a.lost).length
 single=jiang&&(claims>0||jiang==='sensitivity')&&claims<=20
 if(single)list=[...list.filter(a=>a.lost),...Array.from({length:65-claims},()=>({support:true}))]
 fallSim?.dispose();fallSim=null;breakAt=Infinity
 if(group){scene.remove(group);group.traverse(m=>{if(m.material?.map&&m.material.map!==shade){m.material.map.dispose();m.material.dispose()}if(m.userData.own){m.geometry.dispose();m.material.dispose()}})}
 group=new T.Group();scene.add(group);items=[];bits=[];links=[];angle=0;focus=-1;drag=0
 cancelAnimationFrame(returnFrame);grab=null;direction=-1
 const total=list.length+1,n=single?1:total<=48?1:total<=180?3:5
 const h=single?22*.64:Math.ceil(total/(3*n))*.64
 height=h;span=(n-1)*5.68+3.32
 shadows.forEach((s,k)=>{s.visible=k<n;s.position.set(Math.ceil(k/2)*(k%2?-1:1)*5.68,.001,k===0&&n>1?3.76:0)})
 aim=V(0,Math.max(.7,h*.49),n===1?0:1.6)
 const sx=0
 let count=0
 const hot=list.filter(x=>x.pool||x.lost||x.dependent||x.priority).length
 const {source,slots,remaining}=single?played(seed,claims):layout(total,n,hot,seed)
 let slot=0,other=0
 for(let j=-1;j<list.length;j++){
  const a=list[j],place=j<0?source:(a.lost||a.pool||a.dependent||a.priority)?slots[slot++]:remaining[other++],i=Math.floor(place/n),k=place%n,row=Math.floor(i/3),col=i%3,side=row%2===1
  const tower=Math.ceil(k/2)*(k%2?-1:1)
  const pos=V(tower*5.68+(side?(col-1)*1.09:0),.32+row*.64,(n>1&&k===0?3.76:0)+(side?0:(1-col)*1.09))
  const color=j<0?yellow:a.lost?ice:a.pool?mint:a.dependent?checked:a.priority?pending:glass
  // Tiny placement differences keep the courses from behaving like welded slabs.
  const phase=place*71.13+(seed%65536)*.074
  const yaw=(side?Math.PI/2:0)+(j<0?0:.006*Math.sin(phase*2))
  if(j>=0)pos[side?'z':'x']+=.055*Math.sin(phase)
  let o=new T.Mesh(geometry,color);o.position.copy(pos);o.rotation.y=yaw;group.add(o)
  o.add(new T.LineSegments(outlines,edgeMat))
  if(j<0||a.lost||a.pool||a.dependent||a.priority||list.length<=12){
   const label=new T.Mesh(new T.PlaneGeometry(3.14,.5),titleTex(j<0?name:(a.name||'Study')+'  '+(a.year||''),color===glass?'#edfbff':'#061f2e'))
   if(side){
    const end=new T.Mesh(new T.PlaneGeometry(.93,.43),titleTex(j<0?name:(a.name||'').split(' ')[0],'#061f2e'))
    end.rotation.y=-Math.PI/2;end.position.x=-1.64;o.add(end)
   }
   label.position.z=.55;label.renderOrder=6;o.add(label)
  }
  let start=j<0?0:a.lost?.92+.18*count++:Infinity
  items.push({o,pos,start,color,side,j,a,yaw,single})
  if(single)continue
  if(Number.isFinite(start)){
   const point=pos.clone().add(V(j<0?-.8:(j%2?1:-1)*.6,0,j<0?0:3.55))
   const impact=j<0?pullTime+Math.sqrt(Math.max(0,pos.y-.32)/22.5):start
   let it=items.at(-1);it.impact=impact;it.point=j<0?point:pos.clone();it.pose=new T.Quaternion()
   shards.forEach((geo,b)=>{
    let m=new T.Mesh(geo,splinters[j<0?0:1+b%3]);group.add(m)
    let v=V(...pieces[b][0]);bits.push({m,it,point:it.point,impact,v,seed:b*13+j*71})
   })
  }
  if(j>=0&&(a.pool||a.lost||a.dependent)){
   const p=items[0].pos.clone(),q=pos.clone();q.z+=.6
   let curve=new T.QuadraticBezierCurve3(p,p.clone().lerp(q,.5).add(V(0,1.5+Math.abs(q.x-sx)*.15,2.3)),q)
   const line=new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(64)),new T.LineBasicMaterial({color:a.lost?0x87ceff:a.pool?0x92f4bb:0xf5e4d2,transparent:true,opacity:.5,depthWrite:false}));line.userData.own=true;group.add(line)
   links.push({line,start:a.lost?start-.7:.37+j*.002})
  }
 }
 selected=new T.LineSegments(outlines,new T.LineBasicMaterial({color:0xffff12,depthTest:false,transparent:true}));selected.userData.own=true;selected.geometry=outlines.clone();selected.renderOrder=12;group.add(selected)
 breakAt=single?(claims?clears(claims-1,claims):Infinity):.92
 draw(0)
 return single?(claims?breakAt+6.2:2.6):5.6+Math.max(0,count-1)*.18
}
function draw(t){
 if(!group)return
 time=t
 for(const {o,pos,start,color,side,yaw,impact,point,j,a} of items){
  o.position.copy(pos);o.rotation.set(0,yaw,0);o.material=color===glass&&a?.passages?.length?checked:color
  if(single){
   o.visible=true
   if(j<0){
    const f=drag||smooth(t/pullTime)
    o.position.x+=direction*(f*travel+smooth((t-.92)/.62)*13)
    o.position.y+=smooth((t-.92)/.62)*.7
    o.visible=t<1.54
   }else if(a.lost){
    const start=pullStart(j,claims),end=clears(j,claims),phase=(t-start)/(end-start)
    const away=smooth((t-end)/(j===claims-1?.84:.38))
    const extent=travel*smooth(phase)+away*31
    const sign=side?1:-1
    o.position[side?'z':'x']+=sign*extent
    if(t>=start-.13&&t<end)o.material=amber
    o.visible=away<1
   }
   continue
  }
  let d=t-start;o.visible=d<0||t<impact
  if(j<0){
   const f=drag||smooth(t/pullTime),fall=Math.max(0,t-pullTime)
   point.x=pos.x+direction*(travel+Math.max(0,impact-pullTime)*1.6)
   o.position.x+=direction*(f*travel+fall*1.6)
   o.position.y-=22.5*fall*fall
   o.rotateX(fall*.74);o.rotateY(-direction*fall*.51)
   continue
  }
  if(a.lost&&d<0&&d>-.16)o.material=amber
 }
 const elapsed=t-breakAt
 if(single?elapsed>=0:t>0){
  if(!fallSim||simSign!==direction){fallSim?.dispose();fallSim=simulate(single?[items[0],...items.filter(it=>it.a?.support)]:items,direction);simSign=direction}
  fallSim.at(single?elapsed/3.6:t)
 }
 for(const {m,it,point,impact,v,seed} of bits){
  const d=t-impact;m.visible=d>=0;if(!m.visible)continue
  const s=1-Math.exp(-d*2.7)
  m.position.copy(v).applyQuaternion(it.pose).add(point)
  m.position.x+=s*Math.sin(seed)*1.46
  m.position.z+=s*(1.1+1.62*Math.cos(seed))
  const y=m.position.y-.075,vy=1.5+.85*Math.sin(seed*3)
  const hit=(vy+Math.sqrt(Math.max(0,vy*vy+60*y)))/30
  m.position.y=.075+(d<hit?Math.max(0,y+vy*d-15*d*d):Math.abs(Math.sin((d-hit)*9))*.54*Math.exp(-(d-hit)*3))
  m.rotation.set(s*3,seed*s,seed*.24*s);m.scale.setScalar(1-.62*s)
 }
 for(let {line,start} of links){let d=t-start;line.visible=d>=0&&d<1.6;line.geometry.setDrawRange(0,Math.floor(65*clamp(d/.67)));line.material.opacity=.8*clamp(1.6-d)}
 let target=single&&focus>=claims?null:items[focus+1]?.o;selected.visible=focus>=0&&target?.visible
 if(selected.visible){selected.position.copy(target.position);selected.quaternion.copy(target.quaternion)}
 const w=root.clientWidth||850,h=root.clientHeight||480
 if(root._w!==w||root._h!==h){renderer.setSize(w,h,false);root._w=w;root._h=h}
 cam.aspect=w/h;cam.fov=36;cam.updateProjectionMatrix()
 const rise=smooth(t/.83)*(1-smooth((t-1.1)/1.35))
 const open=elapsed<0?0:smooth(fallSim.dropped()/Math.max(3,height*.72))
 const rot=angle-.36+.12*smooth(t/5)-.16*open
 const breadth=span*Math.abs(Math.cos(rot))+(span>4?8:3.3)*Math.abs(Math.sin(rot))
 const zoom=Math.max(9,height*1.9+4.4,(Math.max(11.7,breadth+1.6)/cam.aspect)*1.66+3.8)*(1-.14*rise)
 const shot=aim.clone()
 shot.y=mix(aim.y,items[0].pos.y+.55,rise*.7)
 shot.x=direction*rise*1.15
 shot.y=mix(shot.y,height*.28,open)
 shot.z+=open*height*.56
 shot.x+=open*height*.04
 const sweep=mix(zoom,Math.max(zoom*1.26,22,2.06*(span+height*1.15)/cam.aspect),open)
 
 
 cam.position.copy(shot).add(V(Math.sin(rot)*sweep, sweep*(.21+.35*open),Math.cos(rot)*sweep))
 if(single){
   const az=angle-.84
   const distance=Math.max(30,21/cam.aspect)
   shot.set(0,6.25,cam.aspect>1?3.4:3.1)
   cam.position.copy(shot).add(V(Math.sin(az)*distance,1.65,Math.cos(az)*distance))
  }
  cam.lookAt(shot);renderer.render(scene,cam)
}
function pick(e){
 const r=root.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam)
 if(items[0]?.o.visible&&ray.intersectObject(items[0].o,false).length)return -1
 let hit=ray.intersectObjects(items.filter(a=>a.o.visible).map(a=>a.o),false)[0]
 const it=items.find(x=>x.o===hit?.object);return it?.a?.support?undefined:it?.j
}
function springBack(){
 const amount=drag,start=performance.now()
 function step(now){const f=clamp((now-start)/230);drag=amount*(1-smooth(f));draw(time);if(f<1)returnFrame=requestAnimationFrame(step)}
 returnFrame=requestAnimationFrame(step)
}
root.onpointerdown=e=>{
 if(!items.length||grab)return
 cancelAnimationFrame(returnFrame);drag=0
 const j=pick(e),p=items[0].pos
 const dx=(p.clone().add(V(travel,0,0)).project(cam).x-p.clone().project(cam).x)*root.clientWidth/2
 grab=[e.clientX,e.clientY,angle,j,dx,e.pointerId];root.setPointerCapture(e.pointerId)
}
root.onpointermove=e=>{
 if(!grab){const hit=pick(e);root.style.cursor=hit===-1?'ew-resize':hit==null?'grab':'pointer';return}
 if(e.pointerId!==grab[5])return
 if(grab[3]===-1&&time===0){
  const dx=e.clientX-grab[0]
  direction=dx*(grab[4]||1)>0?1:-1
  drag=clamp(Math.abs(dx)/Math.max(28,Math.abs(grab[4])))
 }else angle=grab[2]+(e.clientX-grab[0])*.008
 draw(time)
}
root.onpointerup=e=>{
 if(!grab||e.pointerId!==grab[5])return
 const [x,y,,j]=grab;grab=null
 const tap=Math.hypot(e.clientX-x,e.clientY-y)<6
 if(j===-1&&time===0){
  if(!tap&&drag<.48){springBack();return}
  const from=releaseTime(drag);drag=0;onPull(from);return
 }
 if(j!=null&&j>=0&&tap)onClick(j)
 draw(time)
}
root.onpointercancel=()=>{grab=null;springBack()}
new ResizeObserver(()=>draw(time)).observe(root)
return {build,draw,collapsed:()=>time>=breakAt&&fallSim?.dropped()>.55,refresh:()=>draw(time),highlight:i=>{focus=i;draw(time)}}
}
