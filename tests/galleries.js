import * as T from 'three'
import assert from 'node:assert/strict'
import {admin} from '../src/admin'
import {airspace} from '../src/flight'
import {makeKit} from '../src/kit'
import {garden} from '../src/garden'
import {terrain} from '../src/terrain'
import {buildings} from '../src/buildings'
import {axis} from '../src/axis'
import {sports} from '../src/sports'

const scene=new T.Scene(),dark={value:0},space=airspace(),boxes=[],plans=[]
const kit=makeKit(scene,dark,garden(scene,dark),{
  add(x,y,z,w,h,d,ry,rx,rz){
    space.add(x,y,z,w,h,d,ry,rx,rz)
    if(rx||rz||Math.abs(Math.sin(2*ry))>.001)return
    if(Math.abs(Math.sin(ry))>.5)[w,d]=[d,w]
    boxes.push({x,z,w,d,low:y-h/2,high:y+h/2})
  }
})
terrain(scene,kit,dark)
buildings(kit,plan=>plans.push(plan))
axis(kit);sports(kit)

// Rasterize real floor decks and obstacles, then flood each wing separately.
// Never allow a shortcut outside the galleries, through a railing or via another storey.
let passed=0,crossings=0,steel=0
for(const {side,wing,f,left,right,cores,landing,outer,inside,links,vec,base} of plans){
  const step=.15,x0=left,z0=86.35,nx=Math.floor((right-left)/step)+1,nz=91
  const cells=new Uint8Array(nx*nz),floor=base+.26
  const point=(x,z)=>Math.round((z-z0)/step)*nx+Math.round((x-x0)/step)
  for(let {x,z,w,d,low,high} of boxes){
    const slab=Math.abs(high-floor)<.08
    if(!slab&&(high<floor+.09||low>floor+1.95))continue
    if(side%2)[w,d]=[d,w]
    const [u,v]=[[x,z],[-z,x],[-x,-z],[z,-x]][side]
    const r=slab?0:.32
    const a=Math.max(0,Math.ceil((u-w/2-r-x0)/step)),b=Math.min(nx-1,Math.floor((u+w/2+r-x0)/step))
    if(a>b)continue
    const c=Math.max(0,Math.ceil((v-d/2-r-z0)/step)),e=Math.min(nz-1,Math.floor((v+d/2+r-z0)/step))
    for(let j=c;j<=e;j++)for(let i=a;i<=b;i++)cells[j*nx+i]|=slab?1:2
  }
  const start=point(cores[0]-2.53,86.5),end=point(cores[1]+2.53,86.5)
  const queue=[]
  function visit(idx){
    if(cells[idx]!==1)return
    const x=x0+idx%nx*step,z=z0+Math.floor(idx/nx)*step
    if(space.blocked(...vec(x,floor+1.62,z)))return
    cells[idx]=4;queue.push(idx)
  }
  visit(start)
  for(let i=0;i<queue.length;i++){
    const k=queue[i]
    if(k%nx)visit(k-1)
    if(k%nx<nx-1)visit(k+1)
    visit(k-nx);visit(k+nx)
  }
  const errors=[]
  if(cells[start]!==4||cells[end]!==4)errors.push('端梯 '+cells[start]+'/'+cells[end])
  if(f){
    if(cells[point(landing,86.5)]!==4)errors.push('钢梯')
    else steel++
  }
  for(const [runs,z] of [[inside,88.83],[outer,98.5]])for(const [a,b] of runs){
    for(let x=Math.max(a,left)+.6;x<Math.min(b,right)-.5;x+=.3){
      if(cells[point(x,z)]!==4){errors.push('廊段 '+[x.toFixed(1),z]);break}
    }
  }
  for(const [a,b] of links){
    const x=(a+b)/2
    const p=vec(x,floor+1.62,88.83),q=vec(x,floor+1.62,98.5)
    space.move(p,...q.map((v,i)=>v-p[i]))
    if(cells[point(x,93.7)]!==4||p.some((v,i)=>Math.abs(v-q[i])>.001))errors.push('横廊 '+x)
    else crossings++
  }
  // Sample the actual collision volumes as well as the floor plans. Flood
  // fill alone passes even when a second corridor continues behind a room.
  const includes=(runs,x)=>runs.some(([a,b])=>x>=a&&x<=b)
  const boundaries=[left,right,...outer.flat(),...inside.flat(),...links.flat()]
  const label='南东北西'[side]+wing+' '+(f+1)+'F'
  for(let i=0;i<outer.length;i++){
    const [a,b]=outer[i]
    assert.ok(a>=left&&b<=right&&a<b&&(!i||a>outer[i-1][1]),label)
    const turns=links.filter(([lo,hi])=>lo>=a&&hi<=b)
    const bridge=side===1&&wing===0&&f===2
    assert.equal(turns.length,bridge?1:2,label)
    assert.equal(turns[0][0],a,label)
    assert.equal(turns.at(-1)[1],b,label)
    if(!bridge)assert.ok(turns[1][0]>turns[0][1]+1,label)
  }
  for(let x=left+.05;x<right;x+=.1){
    const court=includes(inside,x),street=includes(outer,x),turn=includes(links,x)
    assert.ok(court||street,label+' 断廊 '+x)
    assert.equal(court&&street,turn,label+' 双廊 '+x)
    if(boundaries.some(t=>Math.abs(x-t)<.45))continue
    for(const [z,open] of [[88.83,court],[93.68,turn],[98.5,street]]){
      const free=!space.blocked(...vec(x,floor+1.62,z))
      assert.equal(free,open,label+' 通行与墙体不符 '+[x,z])
    }
  }
  if(errors.length)console.error('南东北西'[side],wing,f+1,errors)
  else passed++
}
console.log('两端平台与廊段',passed,'/ 32，钢梯平台',steel,'/ 24，横廊',crossings)
assert.equal(passed,32)
assert.equal(steel,24)
assert.equal(crossings,plans.reduce((sum,p)=>sum+2*p.outer.length,0)-1)
console.log('内外单侧通行及换边墙体检查通过')

// Check both entrances actually converge on the same corner platform.
// Test only links already in the model, including the south gallery
// around the administration wing and the east dining roof bridge.
let connections=0
function follow(name,y,route){
  const p=[route[0][0],y,route[0][1]]
  for(const [x,z] of route){
    space.move(p,x-p[0],0,z-p[2])
    if(space.blocked(...p)||Math.hypot(p[0]-x,p[2]-z)>.001){
      console.error(name,'受阻',p);process.exitCode=1;return
    }
  }
  connections++
}
for(let f=0;f<4;f++)for(const x of [-1,1])for(const z of [-1,1])
  follow('转角',1.88+4.18*f,[[86.39*x,88.83*z],[86.39*x,86.39*z],[88.83*x,86.39*z]])
for(const f of [2,3])follow('南门连廊',1.88+4.18*f,[[-2,89.04],[5,89.04],[5,89.94],[42,89.94],[42,89.04],[49,89.04]])
follow('东食堂屋顶',10.24,[[98.5,5],[98.5,-7]])
for(let f=0;f<4;f++)follow('西南转角平台',1.88+4.18*f,
  [[-98.5,81],[-98.5,99],[-92,99],[-92,88.83],[-85,88.83]])
console.log('转角、跨接与西南外廊延伸',connections,'/ 23')
assert.equal(connections,23)

// Check the roof with the same eye height used by flight. Include the
// previously lower northern half, both seams and both teaching entrances.
const fourth=3*4.18+.26,eye=fourth+1.62
const decks=boxes.filter(b=>Math.abs(b.high-fourth)<.001)
const {north,south,bridge,width}=admin
const west=23.5-width/2,east=23.5+width/2
for(let x=.75;x<46.5;x+=.5){
  const start=x<west||x>east?bridge:north
  for(let z=start+.75;z<south-.65;z+=.5){
    assert.ok(decks.some(b=>Math.abs(x-b.x)<=b.w/2&&Math.abs(z-b.z)<=b.d/2),'天台缺少齐平的地面 '+[x,z])
    if(z<bridge+.65&&(x<west+.65||x>east-.65))continue // parapet and camera radius
    for(const h of [.42,1.62])assert.ok(!space.blocked(x,fourth+h,z),'天台受阻 '+[x,z])
  }
}
follow('西侧上天台',eye,[[-4.8,88.83],[14,88.83],[14,80.8],[33.6,80.8],[33.6,98.8],[14,98.8],[14,88.83],[50,88.83]])
follow('东侧上天台',eye,[[50,88.83],[33.6,88.83],[33.6,80.51],[23.5,80.51],[23.5,88.83],[-4.8,88.83]])
for(const x of [6,41])follow('门洞',1.88,[[x,103],[x,78]])
assert.ok(space.blocked(23.5,1.88,94),'首层不能架空')
assert.ok(!space.blocked(23.5,6,75),'图书馆南侧应留空')
assert.equal(connections,27)
console.log('南门两侧通道、行政楼首层、四楼到天台双向通行及全平台标高检查通过')
