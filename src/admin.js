// South gate. The enclosed block and the spans over the two driveways
// share a single fourth-floor datum with the adjoining teaching wings.
export const admin={width:22,north:79.8,south:99.8,bridge:87.35}
export function administration({box,ball,colors:C},H,a,b){
  const {width:w,north:n,south:s,bridge:j}=admin
  const x=(a+b)/2,l=x-w/2,r=x+w/2,z=(n+s)/2,d=s-n
  const brick='#e6a475',trim='#536785',dark='#374961',cream='#ffe0b4'
  const third=2*H+.26,roof=3*H+.26
  const sides=[-1,1]
  function windows(cx,y,edge,width,height,sign,side=false){
    const count=Math.round(width/1.35),pitch=width/count
    const band=(u,v,h,depth,color,offset,light)=>{
      if(side)box(edge+sign*offset,y,cx+u,depth,h,v,color,0,0,0,light)
      else box(cx+u,y,edge+sign*offset,v,h,depth,color,0,0,0,light)
    }
    band(0,width,height,.13,dark,.04)
    for(let k=0;k<count;k++)
      band((k+.5-count/2)*pitch,pitch-.083,height-.17,.06,k%4===1?'#63849b':C.glass,.125,k%5===1?.62:.12)
  }
  // Enclosed ground floor and recessed entry doors on both faces.
  box(x,H/2,z,w-.86,H,d-.82,brick)
  for(const sign of sides){
    const edge=z+sign*(d/2-.41)
    windows(x,1.88,edge,5,3.25,sign)
    for(const q of sides){
      windows(x+q*6.64,2,edge,6.23,3.39,sign)
      box(x+q*.14,1.65,edge+sign*.24,.06,.83,.08,C.light)
      box(x+q*2.81,2.08,edge+sign*.18,.38,4.16,.46,cream)
    }
    box(x,3.84,edge+sign*.81,8.85,.23,2.07,trim)
    box(x,.15,edge+sign*.78,8.65,.23,1.98,cream)
    box(x,.086,edge+sign*1.91,9.05,.17,.39,brick)
    box(x+sign*7.5,.3,n-.42,4.64,.5,1.28,brick)
    ball(x+sign*7.5,.8,n-.42,2.25,.63,.6,'#619c86')
  }
  // At level three a single passage cuts across the block. Glazing on
  // the south facade stays flush with the rooms, with no second path.
  for(let f=1;f<=2;f++){
    const y=f*H
    box(x,y+.055,z,w,.41,d,C.wall)
    box(x,y-.16,z,w+.08,.074,d+.08,trim)
    for(const [lo,hi] of f===1?[[n,s]]:[[n,j],[j+3.25,s]]){
      box(x,y+H/2,(lo+hi)/2,w,H,hi-lo,C.wall)
      for(const sign of sides){
        const count=f===1?3:1,pitch=(hi-lo)/count
        for(let k=0;k<count;k++)windows(lo+(k+.5)*pitch,y+2.22,x+sign*w/2,pitch-1.27,1.66,sign,true)
      }
    }
    for(const sign of sides){
      const edge=z+sign*d/2
      for(const q of sides)windows(x+q*5.13,y+2.28,edge,9.55,1.69,sign)
      box(x,y+1.37,edge+sign*.09,w,.15,.32,'#b88064')
    }
  }
  for(const sign of sides)windows(x,third+2.03,sign===1?j:j+3.25,w-1.1,1.41,sign)
  // The central slab projects north of the bridges. Parapets follow
  // the exposed outline only, leaving both seams completely open.
  box(x,roof-.20,z,w,.32,d,C.roof)
  const guard=(cx,cz,W,D,y)=>{
    box(cx,y+.58,cz,W,1.16,D,C.wall)
    box(cx,y+1.19,cz,W+.045,.09,D+.045,trim)
  }
  guard(x,n+.16,w,.32,roof)
  for(const edge of [l,r])guard(edge+(edge===l?.16:-.16),(n+j)/2,.32,j-n,roof)
  for(const [lo,hi] of [[a,l],[r,b]]){
    const mid=(lo+hi)/2,len=hi-lo
    for(const level of [third,roof]){
      box(mid,level-.24,(s+j)/2,len,.40,s-j,C.wall)
      box(mid,level-.45,(s+j)/2,len,.06,s-j,trim)
      guard(mid,j+.16,len,.32,level)
      if(level===third)guard(mid,s-.16,len,.32,level)
      for(const v of [89.2,93.6,98])box(mid,level-.52,v,.77,.08,.46,C.light,0,0,0,-1.65)
    }
    box(mid,third-.02,(s+j)/2,len,.04,s-j,'#ad7d65')
  }
  for(let k=-2;k<=2;k++)box(x+k*4,roof-.41,j+1.62,.81,.1,.38,C.light,0,0,0,-1.65)
  guard(x,s-.16,b-a,.32,roof)
  // Flush paving in large, lightly differentiated panels. No upstands
  // between the north terrace, bridge and either fourth-floor landing.
  for(const [lo,hi,front,count] of [[a,l,j,5],[l,r,n,9],[r,b,j,5]]){
    const rows=front===n?8:5,W=(hi-lo)/count,D=(s-front)/rows
    for(let i=0;i<count;i++)for(let k=0;k<rows;k++)
      box(lo+(i+.5)*W,roof-.032,front+(k+.5)*D,W-.024,.064,D-.024,
        ['#a9b6ba','#adbbbf','#b0bcc0'][(i*3+k*7+i*k)%3])
  }
}
