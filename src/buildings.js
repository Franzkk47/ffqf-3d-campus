import {administration} from './admin'
import {teachingStair,dormStair} from './stairs'
// Local +z faces out. Openings follow a fixed grid of classroom bays.
// Numbers give the first and last open boundaries as fractions of each wing.
// Align the north elevations, and keep long paired window bands elsewhere.
const middle=[.32,.68], left=[0,.42], right=[.58,1]
const outerRows=[
  [[middle,middle,middle,null],[middle,middle,middle,null]],
  [[middle,right,right,null],[middle,left,left,null]],
  [[null,middle,middle,null],[null,middle,middle,null]],
  [[middle,left,left,null],[right,[.46,1],[.46,1],middle]]
]
function outerOpenings(length,side,wing,f){
  // On the southwest wing, keep the two- and
  // three-bay ribbons separate. On the south face they wrap the corner.
  if(side===3&&wing===1)return [
    [[26,100]],[[28,100]],[[23,33],[55,100]],[[23,36],[65,100]]
  ][f]
  if(side===0&&wing===0)return [
    [[35,70]],[[18,21],[48,70]],[[18,21],[48,70]],[[18,48],[66,79]]
  ][f]
  const count=Math.max(4,Math.round(length/7.7))
  const zone=outerRows[side][wing][f]
  return zone?[[100*Math.round(zone[0]*count)/count,100*Math.round(zone[1]*count)/count]]:[]
}

// Each exterior opening is a single detour from the courtyard side.
// Only a transverse passage has both edges open. The inner gallery ends
// at its far jamb and resumes at the next passage, never behind a room.
function galleries(start,end,side,wing,f,left,right,landing){
  const width=2.6,outer=[],inside=[],links=[]
  // The east link turns once and continues onto the dining hall roof.
  if(side===1&&wing===0&&f===2){
    const turn=[right-width,right]
    return {outer:[turn],inside:[[left,right]],links:[turn]}
  }
  let cursor=left
  for(const [u,v] of outerOpenings(end-start,side,wing,f)){
    let a=Math.max(left,start+(end-start)*u/100)
    let b=Math.min(right,start+(end-start)*v/100)
    // Give the short slit on the south facade room for two distinct turns.
    b=Math.max(b,a+2*width+1.4)
    // A steel stair must arrive at the inner gallery or at a turn.
    // Move only the nearer jamb of an inferred opening to the landing.
    if(f && landing>a+width/2 && landing<b-width/2){
      if(landing<(a+b)/2)a=landing-width/2
      else b=landing+width/2
    }
    outer.push([a,b])
    inside.push([cursor,a+width])
    links.push([a,a+width],[b-width,b])
    cursor=b-width
  }
  inside.push([cursor,right])
  return {outer,inside,links}
}
export function buildings({box,cyl,beam,ball,tree,random,colors:C},inspect) {
  const trim='#536785',glass='#89b3bb',tint='#6796a3',sill='#ffdda8',ink='#374961'
  const sides=[-1,1], H=4.18
  const turn=(i,x,z)=>[[x,z],[z,-x],[-x,-z],[-z,x]][i]
  const axisAngle=Math.PI/2
  for(let side=0;side<4;side++) {
    const vec=(x,y,z)=>{const [X,Z]=turn(side,x,z);return [X,y,Z]}
    const B=(x,y,z,w,h,d,c,rz=0,l)=>box(...vec(x,y,z),w,h,d,c,side*axisAngle,0,rz,l)
    const [a,b]=[[0,47],[-3,40],[-50,-34],[-39,0]][side]
    function ribbon(x,y,z,w,s,h=1.31) {
      const n=Math.max(2,Math.round(w/1.3)),pitch=(w-.18)/n
      B(x,y,z+s*.042,w,h,.135,ink)
      const q=random()
      for(let j=0;j<n;j++) {
        const v=random()
        B(x+(j-(n-1)/2)*pitch,y-.012,z+s*.124,pitch-.081,h-.18,.06,
          v<.3?'#587a90':v<.68?tint:glass,0,q<.4?.73:q<.63?.19:.01)
      }
      B(x,y-h/2,z+s*.14,w+.09,.085,.33,'#a17a68')
    }
    // Each opening has a matching break in the classroom wall and its trim.
    function facade(l,r,f,s,runs,wall,stair,cores,scale,links=[]) {
      const outer=s===1,edge=outer?100:87.35,back=edge-s*2.95
      const base=f*H, mid=(l+r)/2, len=r-l
      B(mid,base+.13,edge-s*1.48,len,.26,3.08,'#ad7d65')
      B(mid,base+H-.125,edge-s*1.47,len,.25,3.04,'#dfb194')
      B(mid,base+H-.075,edge+s*.055,len,.15,.22,trim)
      function part(x,X,open,passage=false) {
        const w=X-x,u=(x+X)/2
        if(w<.04)return
        const n=Math.max(open?1:2,Math.round(w/7.7)),pitch=w/n
        if(!open) {
          // At the SW landing, keep the south windows on a thin return.
          if(side===0&&x===-97&&outer){
            B((x-87.35)/2,base+2.02,edge-.11,-87.35-x,3.96,.22,wall)
            B((X-87.35)/2,base+2.02,edge-1.49,X+87.35,3.96,2.98,wall)
          }else B(u,base+2.02,edge-s*1.49,w,3.96,2.98,wall)
          B(u,base+3.81,edge+s*.023,w,.245,.087,'#879ea5')
          if(side===0||side===3){
            B(u,base+3.83,edge+s*.074,w,.037,.019,'#b2bfba')
            for(let k=.34;k<w;k+=.47)B(x+k,base+3.81,edge+s*.078,.022,.247,.032,'#617579')
          }
          if(pitch>3.4) for(let j=0;j<n;j++){
            const width=pitch-1.21
            ribbon(x+(j+.5)*pitch,base+2.32,edge,width,s)
          }
          return
        }
        if(!passage)B(u,base+2.03,back,w,3.83,.15,'#915646')
        // Leave breaks in the inner balustrade at steel stair landings.
        function rail(m,M){
          if(M-m<.06)return
          B((m+M)/2,base+.86,edge-s*.12,M-m,1.26,.29,wall)
          B((m+M)/2,base+1.51,edge-s*.12,M-m,.083,.35,trim)
        }
        if(f){
          if(outer)rail(x,X)
          else {
            const k=stair+(-13+(f-1)*8.62+7.37)*scale
            let cursor=x
            for(const [t,half] of [[cores[0]-2.53,.78],[k,1.1*scale],[cores[1]+2.53,.78]]){
              if(t+half<=x||t-half>=X)continue
              rail(cursor,t-half);cursor=Math.max(cursor,t+half)
            }
            rail(cursor,X)
          }
        }
        if(passage)return
        for(let j=0;j<n;j++){
          const t=x+(j+.5)*pitch
          if(pitch>4.2 && (j+f+side)%3!==2){
            const door=t-pitch*.28
            B(door,base+1.61,back+s*.14,1.56,2.73,.17,ink)
            B(door,base+1.57,back+s*.24,1.35,2.56,.07,'#905e49')
            // Generic doors only. Leave unverified bays plain and unlabelled.
            B(door,base+2.13,back+s*.29,1.12,1.02,.04,ink)
            B(door,base+2.13,back+s*.319,1.02,.91,.027,tint,0,.22)
            B(door,base+.46,back+s*.294,1.26,.24,.04,'#685054')
            B(door+.5,base+1.31,back+s*.31,.11,.26,.072,trim)
            B(door+.42,base+1.35,back+s*.385,.25,.048,.07,'#e8d5b8')
            ribbon(t+pitch*.16,base+2.28,back+s*.1,pitch*.52,s,1.24)
          }
          if(!f&&j){
            const post=t-pitch/2
            if(outer||cores.every((core,i)=>Math.abs(core+(i?2.53:-2.53)-post)>1.06))
              B(post,2.05,edge-s*.72,.34,4,.43,C.wall)
          }
          for(const sign of sides){
            const u=t+sign*pitch*.24
            B(u,base+3.89,edge-s*1.15,.83,.09,.34,trim)
            B(u,base+3.83,edge-s*1.15,.75,.053,.258,'#fff4dc',0,-1.7)
          }
        }
      }
      let at=l
      for(const [x,X] of runs) {
        part(at,x,false)
        at=x
        for(const [a,b] of links){
          if(a<x-.001||b>X+.001)continue
          part(at,a,true);part(a,b,true,true);at=b
        }
        part(at,X,true);at=X
      }
      part(at,r,false)
    }
    for(const wing of [0,1]) {
      const start=wing?b:side%2?-88:side===0?-97:-100, end=wing?side%2?88:100:a
      const left=Math.max(start,-87.35),right=Math.min(end,87.35)
      const mid=(start+end)/2,w=end-start,inner=(left+right)/2,len=right-left
      // At a bend, both galleries open onto one landing, 0.96 m
      // from the inside corner. Only the east/west wing builds the tower.
      const cores=[left+(wing?3.68:3.49),right-(wing?3.49:3.68)]
      const scale=Math.min(1,(cores[1]-cores[0]-7.68)/26)
      // Keep both ends of the fire escape clear of the brick stair towers.
      // Keep the west window bands intact. The stair positions
      // on the courtyard face are estimates, independent of window bays.
      const preferred=[[-52.8,null],[null,null],[null,-4],[null,31.57]][side][wing]??inner+(len>70?len*.095:0)
      const stairX=Math.max(cores[0]+3.84+13*scale,Math.min(cores[1]-3.84-13*scale,preferred))
      for(let f=0;f<4;f++){
        const wall=f%2?'#edb881':'#f2c28d'
        const base=f*H
        const landing=stairX+(-13+(f-1)*8.62+7.37)*scale
        const {inside,outer,links}=galleries(start,end,side,wing,f,left,right,landing)
        inspect?.({side,wing,f,left,right,cores,landing,outer,inside,links,vec,base})
        function roomBlock(a,b){
          if(b>a)B((a+b)/2,base+H/2,93.68,b-a,H,6.81,wall)
        }
        // No central room at the southwest bend. Leave a single open
        // landing between the long west gallery and the south windows.
        const southwest=side===3&&wing===1
        let x=side===0&&wing===0?left:start
        for(const [a,b] of links){
          roomBlock(x,a)
          x=b
          const u=(a+b)/2
          B(u,base+.13,93.675,b-a,.26,6.61,'#ad7d65')
          B(u,base+H-.125,93.675,b-a,.25,6.65,'#dfb194')
          for(const z of [90.3,97.05]){
            B(u,base+3.68,z,b-a,.52,.24,'#cb8965')
            B(u,base+3.43,z,b-a,.07,.28,trim)
          }
          for(const z of [91.9,95.45])B(u,base+3.86,z,.86,.11,.36,'#fff4dc',0,-1.7)
          for(const edge of [a,b])B(edge,base+.41,93.675,.075,.32,6.72,'#955f52')
        }
        roomBlock(x,southwest?right:end)
        facade(start,southwest?right:end,f,1,outer,wall,stairX,cores,scale,links)
        facade(left,right,f,-1,inside,wall,stairX,cores,scale,links)
      }
      // Close the exposed end of the solid core without closing the galleries.
      // A thin return prevents the edges of the floor plates from flickering.
      const endX=wing?start-.016:end+.016
      B(endX,8.4,93.67,.092,16.66,6.75,C.wall)
      if(side!==0)B(endX,8.41,88.02,.091,16.76,4.61,C.wall)
      B(mid,16.85,94.39,w,.46,12.2,C.metal)
      const dl=start===-97?4.05:start===-100?1.05:0,dr=end===100?1.05:0
      const roofX=mid+(dr-dl)/2,roofW=w+dl+dr
      B(roofX,17.21,94.04,roofW,.48,14.02,trim)
      B(roofX,17.48,94.04,roofW,.12,13.68,'#859dad')
      B(roofX,17.62,100.76,roofW,.24,.21,'#b5c6c5')
      B(inner,17.6,87.32,len,.21,.24,'#a5babc')
      for(let x=start+1;x<end;x+=5.9) B(x,17.56,94.12,.115,.081,13.33,'#95adbb')
      // Roof access and an external steel stair alongside each gallery.
      B(stairX,17.99,91.4,7.7,1.02,4.38,trim)
      B(stairX,18.55,91.4,7.91,.17,4.5,'#91aab7')
      for(const [i,core] of cores.entries()){
        const corner=i===wing
        if(corner&&side%2===0)continue
        const dir=i?-1:1
        const local=(x,y,z,w,h,d,c,rz=0,lamp)=>B(core+dir*x,y,z+87.35,w,h,d,c,rz*dir,lamp)
        teachingStair(local,H,C,corner)
      }
      const x0=stairX-13*scale
      for(let j=0;j<3;j++) {
        const x=x0+j*8.62*scale,y=H*j+.19
        const S=(u,Y,z,W,h,d,c,r=0)=>B(x+(u-x)*scale,Y,z,W*scale,h,d,c,Math.atan(Math.tan(r)/scale))
        for(let i=0;i<18;i++)S(x+i*.36,y+(i+1)*4.18/18,86.39,.385,.166,1.82,trim)
        for(const s of sides){
          const z=86.39+s*.88
          S(x+3.08,y+2,z,7.88,.28,.13,C.metal,.58)
          S(x+3.08,y+3.21,z,7.86,.12,.105,C.metal,.58)
          for(let i=0;i<9;i++) S(x+i*.72,y+i*.465+.63,z,.077,1.2,.081,trim)
        }
        S(x+7.37,y+4.12,86.48,2.5,.28,2.29,trim)
        S(x+7.41,y+5.22,85.39,2.32,.13,.12,trim)
        S(x+7.41,y+4.61,85.39,.096,1.22,.1,trim)
      }
    }
    if(side===3){
      for(let f=0;f<4;f++){
        const y=f*H
        const opening=[87.35,100]
        facade(...opening,f,1,[opening],f%2?'#edb881':'#f2c28d',0,[],1,[opening])
        B(92.17,y+.13,92.17,9.64,.26,9.64,'#ad7d65')
        B(92.17,y+H-.125,92.17,9.64,.25,9.64,'#dfb194')
        for(const x of [89.8,94.8])for(const z of [90.25,95.3])
          B(x,y+3.86,z,.9,.11,.35,'#fff4dc',0,-1.7)
      }
      B(99.89,8.36,98.5,.22,16.72,3,C.wall)
    }
    // Corner roof joins and protected stair cores.
    if(side%2){
      for(const sign of sides){
        // Fill the square at the elbow so the two open galleries turn
        // continuously beside the shared landing at each storey.
        for(let f=0;f<4;f++){
          if(side===3&&sign===1)continue
          B(sign*88.82,f*H+.13,88.82,2.94,.26,2.94,'#ad7d65')
          B(sign*88.82,(f+1)*H-.125,88.82,2.94,.25,2.94,'#dfb194')
          B(sign*90.28,f*H+2.07,88.82,.15,3.87,2.96,'#915646')
          B(sign*88.82,f*H+2.07,90.28,2.96,3.87,.15,'#915646')
          B(sign*88.82,(f+1)*H-.31,88.82,.6,.12,.45,'#fff4dc',0,-1.7)
        }
        B(sign*86.74,17.21,94.04,2.52,.47,13.98,trim)
        B(sign*86.74,17.48,94.04,2.51,.11,13.66,'#859dad')
      }
    }
    const w=b-a,u=(a+b)/2
    if(side===0) {
      administration({box,ball,colors:C},H,a,b)
    }else if(side===1||side===3){
      // The local x-axis points north on the east side, south on the west.
      const east=side===1, gap=east?8.4:9.5, floors=east?2:3
      const l=east?a+gap:a,r=east?b:b-gap,mid=(l+r)/2,d=r-l
      const opening=east?a+gap/2:b-gap/2
      B(opening,.06,94,gap, .12,16.4,C.pave)
      for(let f=0;f<floors;f++){
        const base=f*H,over=!east&&f===2
        const x=over?u:mid,width=over?w:d
        const depth=f?12.58:10.8
        B(x,base+2.09,93.74,width,4.18,depth,f===1?'#edb57d':C.wall)
        for(const s of sides){
          const z=93.74+s*depth/2
          const n=over?4:3, step=(width-2.8)/n
          for(let j=0;j<n;j++){
            const px=x+(j-(n-1)/2)*step
            if(!f&&s===-1&&j===1){
              ribbon(px,base+1.81,z,step-.5,s,3.14)
              B(px,3.56,z-1.07,step+.99,.24,2.82,trim)
            }else ribbon(px,base+2.25,z,step-(j===1?.29:1.1),s,1.32)
          }
          B(x,base+4.05,93.74+s*6.18,width,.23,.35,trim)
          B(x,base+4.2,93.74+s*6.18,width,.13,.39,C.wall)
        }
        if(f)B(x,base+.045,93.74,width,.17,12.76,'#dbad8c')
      }
      const y=floors*H,x=east?mid:u,width=east?d:w
      B(x,y+.07,93.74,width,.37,12.68,'#f3dfc5')
      for(const s of sides){
        B(x,y+.48,93.74+s*6.18,width,.57,.32,C.wall)
        B(x,y+.8,93.74+s*6.18,width,.11,.36,'#b6bfbc')
        if(!east||s===1)B(x+s*(width/2-.14),y+.53,93.74,.28,.63,12.1,'#d8bc9b')
      }
      // Exposed ducts and equipment on the pale roof, not an extra storey.
      for(const s of sides){
        const z=93.4+s*1.9
        B(mid,y+.54,z,14.3,.55,.8,'#9db3bc')
        for(const off of [-7,-2,6]){
          B(mid+off,y+.76,z,2.34,1,1.48,off===-2?'#93abb7':'#567b99')
          B(mid+off,y+1.3,z,2.43,.095,1.55,'#bdd0d0')
          for(let j=-1;j<=1;j++)B(mid+off,y+.83+j*.17,z+s*.76,1.94,.08,.062,trim)
        }
      }
      B(mid+6,y+.52,93.4,.76,.46,3.75,'#9db3bc')
      // Soffit and lamps are above the full clear opening.
      B(opening,8.19,east?97.78:93.74,gap,.105,east?4.25:12.38,'#9f7e71')
      for(const j of (east?[97.78]:[89.4,93.74,98.08]))for(const k of sides)
        B(opening+2*k,8.11,j,.62,.08,.41,'#fff9e7',0,-1.3)
      if(east) {
        // The walking surface is flush with the roof, at third-floor level.
        B(opening,y+.025,97.78,gap,.46,4.5,trim)
        B(opening,y+.215,97.78,gap,.08,4.08,'#8997a5')
        for(const s of sides){
          B(opening,y+.8,97.78+s*2.08,gap,1.18,.32,C.wall)
          B(opening,y+1.42,97.78+s*2.08,gap,.083,.36,trim)
        }
        B(l+.13,y+.66,91.47,.26,.92,8.1,C.wall)
        // The last bay is an open gallery. Continue its floor and handrail
        // past the end wall, keeping the full width of the passage clear.
        B(a+.08,y+.23,98.36,.26,.067,2.79,'#8997a5')
        B(a+.08,y+.79,96.27,.21,1.14,1.42,C.wall)
        B(a+.08,y+1.4,96.27,.23,.09,1.42,trim)
        B(a-.14,y+2,96.91,.33,3.89,.34,'#ce946d')
      }
    }else{
      B(u,2.15,94,w,4.3,9.3,C.wall)
      B(u,2.17,98.68,w-1,1.42,.24,C.glass)
      B(u,4.48,94,w,.48,10.02,C.roof)
      for(let j=0;j<Math.floor(w/5);j++)B(a+3+j*5,4.85,94.43,3.7,.31,3.61,'#9facb1')
    }
  }
  // Three-storey dormitory courts. Paired end windows, recessed stairs,
  // flat perimeter parapet and collectors visible from the next gallery.
  function dorm(x,z,n,green) {
    const u=n===2?9.28:9.08
    const hue=green?'#61b7a3':'#f0b751'
    const w=u*n-.6, D=15.85
    const color=green?'#f6c991':'#efb582'
    box(x,.15,z,w+.72,.31,D+.7,C.pave)
    box(x,5.34,z-2.47,w-8.52,10.6,5.16,color)
    for(let j=0;j<n;j++) {
      const px=x+(j-(n-1)/2)*u, wid=u-.68
      const end=j===0?-1:j===n-1?1:0
      if(end){
        // Carve a 4.16 m recess rather than running the stairs into a solid wall.
        box(px-end*2.08,5.48,z,wid-4.16,10.87,D,color)
        for(const [a,b] of [[-D/2,-3.79],[-.49,D/2]])
          box(px+end*(wid/2-2.08),5.48,z+(a+b)/2,4.16,10.87,b-a,color)
        const local=(u,Y,v,W,h,d,c,rz=0,lamp)=>box(px+end*(wid/2+u),Y,z-2.14+v,W,h,d,c,0,0,rz*end,lamp)
        dormStair(local,C)
        for(const v of [-3.76,-.52])local(-2.1,5.46,v+2.14,4.13,10.84,.08,'#c68462')
      }else box(px,5.48,z,wid,10.87,D,color)
      box(px,10.99,z,wid-.08,.25,D,'#efcfaa')
      for(const s of sides) {
        box(px+s*(wid-.18)/2,11.29,z,.21,.52,D,trim)
        box(px,11.29,z+s*(D-.2)/2,wid,.52,.21,trim)
        for(let f=0;f<3;f++) {
          const y=2.18+3.61*f
          for(const dir of sides) {
            let xx=px+dir*2.09, zz=z+s*(D*.5+.041)
            box(xx,y,zz,2.37,1.96,.118,ink)
            box(xx,y+.98,zz+s*.113,2.41,.1,.29,color)
            box(xx-dir*.33,y,zz+s*.133,.077,1.79,.153,trim)
            box(xx+dir*.18,y-.09,zz+s*.066,1.77,1.52,.077,C.glass)
            box(xx+dir*.59,y-.108,zz+s*.133,.93,1.57,.116,hue)
            box(xx,y-1.04,zz+s*.122,2.48,.13,.29,sill)
            box(xx-dir*1.43,y+.649,zz,.76,.66,.135,trim)
            for(const dh of [-.18,0,.18])box(xx-dir*1.43,y+.649+dh,zz+s*.083,.78,.061,.06,'#8495a3')
          }
        }
      }
      // Solar collectors face south. The support racks show from the galleries.
      box(px,11.32,z-3.3,6.85,.47,4.16,'#858f93')
      for(let i=-1;i<=1;i++) {
        const u=px+i*2.2
        for(const side of sides){
          box(u+side*.89,12.08,z-5.19,.073,1.59,.073,trim)
          beam([u+side*.89,11.21,z-5.19],[u+side*.89,11.79,z-2.39],.078,.078,trim)
        }
        box(u,12.24,z-3.72,2.28,.22,3.85,'#a2b8c2',0,.42)
        box(u,12.37,z-3.67,2.09,.086,3.57,'#405b79',0,.42)
        box(u,12.43,z-3.66,.066,.1,3.54,'#6b90a3',0,.42)
      }
    }
    for(const s of sides) {
      const px=x+s*w/2
      for(let f=0;f<3;f++) {
        box(px,2.12+3.61*f,z+2.23,.21,1.66,3.43,ink)
        box(px+s*.15,2.05+3.61*f,z+2.23,.13,1.41,2.96,C.glass)
      }
    }
    const off=random()>.5?1:-1
    tree(x+off*(w*.5-2.2),z+9.82,3.6+random()*2.12,green?0:3)
    for(let k=0;k<3;k++) ball(x-off*(w*.5-k*1.41),.57,z+9.33,1.37,1.01,1.02,['#568f72','#6fa65c','#a9c861'][k])
  }
  for(const [x,z,n] of [
    [-68,-64,2],[-40.5,-64,2],[-13,-64,2],[-70,-37,2],[-40,-37,2],[-13,-37,2],
    [-52,-12,2],[-20.5,-12,2],[-53,17,2],[-13,17,2],
    [-68,42,2],[-36.7,42,2],[-13,42,2],[-60.5,68,2],[-33,68,2],
    [60.8,-64,4],[60.8,-37,4],[60.8,-11,4],[60.8,14,4],[60.8,40,4],[60.8,67,4]
  ])dorm(x,z,n,x<0)
}
