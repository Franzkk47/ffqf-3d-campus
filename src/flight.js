import {courts, lowerLevel} from './approaches'

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
// Approximate swept camera collision against a grid of walls, slabs and steps.
// Narrow balusters and vegetation stay permeable. No physics engine needed.
export function airspace(){
  const grid=new Map(),cell=8
  const key=(x,z)=>Math.floor(x/cell)*1024+Math.floor(z/cell)
  function add(x,y,z,w,h,d,ry,rx,rz){
    if(rx||rz||Math.abs(Math.sin(ry*2))>.001||Math.max(w,d)<.55||(y+h*.5<.36&&y-h*.5>-.36))return
    if(Math.abs(Math.sin(ry))>.5)[w,d]=[d,w]
    if(Math.min(w,d)<.1&&h<.8)return
    const b=[x-w/2-.29,x+w/2+.29,y-h/2-.3,y+h/2+.32,z-d/2-.29,z+d/2+.29]
    for(let i=Math.floor(b[0]/cell);i<=Math.floor(b[1]/cell);i++){
      for(let j=Math.floor(b[4]/cell);j<=Math.floor(b[5]/cell);j++){
        const id=i*1024+j
        if(!grid.has(id))grid.set(id,[])
        grid.get(id).push(b)
      }
    }
  }
  function floor(x,z){
    for(const c of courts)if(x>c.left+.4&&x<c.right-.4&&z>c.start+.4&&z<c.end-.4)return lowerLevel+.67
    return .67
  }
  function blocked(x,y,z){
    if(y<floor(x,z))return true
    return grid.get(key(x,z))?.some(b=>x>b[0]&&x<b[1]&&y>b[2]&&y<b[3]&&z>b[4]&&z<b[5])
  }
  function move(p,dx,dy,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.22))
    for(let j=0;j<n;j++){
      for(const k of [1,0,2]){
        const old=p[k],delta=[dx,dy,dz][k]/n
        if(!delta)continue
        const inside=blocked(...p)
        p[k]=clamp(old+delta,[-248,-3.1,-135][k],[144,165,221][k])
        if(!inside&&blocked(...p))p[k]=old
      }
    }
  }
  function launch(x,z,h){
    x=clamp(x,-248,144);z=clamp(z,-135,221)
    let y=h
    for(const b of grid.get(key(x,z))||[]){
      if(x>b[0]&&x<b[1]&&z>b[4]&&z<b[5])y=Math.max(y,b[3]+1.65)
    }
    return [x,y,z]
  }
  return {add,move,launch,blocked}
}
