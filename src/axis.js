import {surface,approaches} from './approaches'
// Coordinates in metres. South is +Z. The shared podium puts the courts
// above the original grade, leaving room for the three open light wells.
export function axis({box, cyl, ball, tree, beam, colors: C}) {
  const deck = 2.4
  const brick = '#e6a475', cream = '#ffe6bb', cap = '#a87b66'
  const deep = '#384965', sky = '#86b6bd', jade = '#619c86'
  const clay = '#d79169', stone = '#f6d6af'
  const sides = [-1, 1]
  const span = (x1, x2, y1, y2, z1, z2, color) =>
    box((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,x2-x1,y2-y1,z2-z1,color)

  // Horizontal coping around a roof or an open void.
  function rim(x, y, z, w, d, t, h, color) {
    for (const s of sides) {
      box(x+s*(w-t)/2,y,z,t,h,d,color)
      box(x,y,z+s*(d-t)/2,w-2*t,h,t,color)
    }
  }
  function skylight(x, y, z, w, d) {
    box(x,y+.09,z,w,.18,d,C.metal)
    box(x,y+.2,z,w-.21,.07,d-.21,sky)
    const n = Math.ceil(Math.max(w,d)/1.65)
    for (let i=1;i<n;i++) {
      const pos=i/n-.5
      const alongX = w > d
      box(x+(alongX ? pos*w : 0),y+.25,z+(alongX ? 0 : pos*d),
          alongX ? .065 : w,.07,alongX ? d : .065,C.metal)
    }
  }
  function glazing(x, y, z, width, height, n, s=1) {
    box(x,y,z,width,height,.16,deep)
    const pitch = width/n
    for(let i=0;i<n;i++) {
      const px=x-width/2+pitch*(i+.5)
      box(px,y,z+s*.09,pitch-.105,height-.17,.06,i%4===1?'#63849b':C.glass)
    }
    box(x,y+height*.27,z+s*.14,width,.09,.085,C.metal)
  }

  // Open ground floor and alternating diagonally offset
  // volumes. The long sides, like the south ends, are blind masonry.
  function library() {
    span(6.5,31.5,0,deck,9.2,41.65,stone)
    for(const x of [10.6,16.55,23.15,28.15]) {
      for(const z of [13,21.2,29.4,36.5])
        box(x,3.975,z,.85,3.15,1.05,C.light)
    }
    span(10.18,11.05,deck,5.55,30.5,36.99,C.wall)
    span(16.12,16.98,deck,5.55,30.5,36.99,C.wall)
    span(21.1,28.6,deck,5.55,26.6,37,C.wall)
    span(12.3,25.8,deck,5.55,17,24,C.wall)
    glazing(18.96,3.89,24.07,12.7,2.94,9)
    glazing(19,3.89,16.93,12.8,2.94,9,-1)
    for(const x of [25.3,26.85]) {
      box(x,3.52,37.05,1.36,2.24,.14,C.metal)
      box(x-.46,3.38,37.15,.075,.38,.085,cream)
    }
    for (let i=0;i<3;i++) {
      box(11.1,4.22,31.4+i*1.65,.1,1.28,.93,cream)
      box(11.16,4.37,31.4+i*1.65,.04,.62,.67,[jade,C.accent,sky][i])
    }
    for (const [x,z] of [[13.8,31],[20.25,36.2],[24.7,15]]) {
      cyl(x,deck+.28,z,.39,.29,.56,C.accent,8)
      ball(x,deck+.88,z,.52,.64,.5,jade)
    }
    let y=5.55
    const w=22.85, d=26.65
    for(let i=0;i<4;i++) {
      const s=i%2===0?1:-1, x=19.5+s*2.2, z=25.5-s*2.1
      const h=i===3?5.85:5
      box(x,y+.065,z,w,.13,d,cream)
      box(x,y+.162,z,w+.03,.065,d+.03,cap)
      box(x,y+h/2+.04,z,w,h-.31,d,i%2===0?brick:C.wall)
      box(x,y+h-.067,z,w+.07,.134,d+.07,cap)
      y+=h
      // Glazing is confined to the exposed horizontal strips in the setbacks.
      for(let k=-2;k<=2;k++)
        skylight(x+s*9.42,y,z+k*4.45,1.66,3.22)
      for(let k=-1;k<=1;k++)
        skylight(x-s*1.4+k*5.5,y,z-s*11.36,4.3,1.53)
    }
    box(17.3,y+.035,27.6,22.35,.07,26.15,'#e3bf98')
    rim(17.3,y+.17,27.6,w,d,.24,.35,brick)
    rim(17.3,y+.37,27.6,w+.05,d+.05,.31,.07,C.roof)
    skylight(19,y+.07,24,1.45,7.5)
    skylight(19,y+.07,34,1.45,4.75)
  }

  // Exterior stairs on the flanks. The risers alternate with long landings
  // behind solid outer parapets, including the mid-flight entrance.
  function stairs(s) {
    const x=19+s*11.45, edge=x+s*1.09
    function landing(a,b,h) {
      box(x,h-.155,(a+b)/2,2.42,.31,b-a,cream)
      box(edge,h+.42,(a+b)/2,.25,1.45,b-a,C.wall)
      box(edge,h+1.17,(a+b)/2,.29,.075,b-a,cap)
    }
    function flight(z,h) {
      const rise=2.48, run=7.95, n=15
      for(let i=0;i<n;i++)
        box(x,h+rise*(i+.5)/n-.075,z+run*(i+.5)/n,2.28,.23,run/n+.012,cream)
      const angle=-Math.atan2(rise,run), len=Math.hypot(run,rise)
      box(x,h+rise/2-.25,z+run/2,2.36,.29,len,stone,0,angle)
      box(edge,h+rise/2+.42,z+run/2,.25,1.4,len+.09,C.wall,0,angle)
      box(edge,h+rise/2+1.17,z+run/2,.29,.07,len+.10,cap,0,angle)
    }
    landing(-51,-47,1.64)
    flight(-47,1.64)
    landing(-39.05,-35,4.12)
    flight(-35,4.12)
    landing(-27.05,-22,6.6)
    landing(-26.6,-22,10.88)
    for (const [z,h] of [[-49,1.64],[-37,4.12],[-24.6,6.6],[-24.6,10.88]]) {
      box(19+s*10.29,h+1.26,z,.14,2.52,1.72,deep)
      box(19+s*10.38,h+1.18,z,.08,2.31,1.48,C.glass)
    }
    for(let j=0;j<10;j++)
      box(x,.82*(j+1)/10,-54.4+.34*(j+.5),2.4,1.64*(j+1)/10,.34,stone)
  }

  function auditorium() {
    span(8.75,29.25,2.4,13.75,-62.6,-19.4,C.wall)
    span(8.75,29.25,0,2.4,-59.34,-22.66,C.wall)
    for(const x of [8.75,27])span(x,x+2.25,0,2.4,-62.6,-19.4,C.wall)
    box(19,13.78,-41,20.55,.1,43.24,cap)
    // Eight crosswise roof bands, roughly 5.25 m apart.
    // Solid ends are visible on the west and east elevations.
    for(let i=0;i<8;i++) {
      const z=-59.375+5.25*i
      box(19,14.975,z,20.5,2.35,2.96,C.light)
      box(19,16.19,z,20.64,.13,3.06,cap)
      box(19,16.29,z,20.28,.08,2.72,cream)
      glazing(19,14.99,z-1.49,19.84,2.04,12,-1)
      skylight(19,16.33,z-.32,19.41,1.26)
    }
    for(const s of sides) {
      // Main audience doors at the two ends.
      const z=-41+21.6*s
      glazing(19,4.13,z+s*.08,19.4,3.47,14,s)
      box(19,6.23,z+s*.12,20.42,.68,.48,clay)
      // On the south side, recess the balcony
      // behind the two brick returns, with six vertical slots and a blind top.
      if(s===1){
        box(19,13.11,z+1.28,16.82,6.24,2.62,'#f1c595')
        box(19,16.27,z+1.28,16.96,.11,2.71,cap)
        for(let i=0;i<6;i++){
          const x=19+(i-2.5)*2.52
          glazing(x,8.07,z+.085,.74,3.6,1)
        }
        box(19,6.31,z+3.8,16.85,.44,2.04,C.wall)
        for(let j=0;j<=42;j++)box(10.68+j*.396,6.89,z+4.59,.048,.99,.055,C.metal)
        box(19,7.41,z+4.59,16.82,.086,.086,C.metal)
        for(const x of [11.8,19,26.2])box(x,9.93,z+1.36,.37,.14,.36,cream,0,0,0,-1.4)
      }else{
        box(19,7.46,z+s*.06,20.3,1.8,.2,brick)
        glazing(19,8.77,z+s*.08,19.7,.91,15,s)
        box(19,9.26,z+s*.28,20.42,.16,.57,cream)
      }
      box(19,5.97,z+s*1.49,20.74,.32,3.21,C.light)
      box(19,6.17,z+s*1.49,20.76,.1,3.22,C.metal)
      for(const x of [9.65,15.9,22.1,28.35])
        box(x,4.1,z+s*2.55,.32,3.54,.32,stone)
      for(const q of sides)box(19+q*9.1,1.2,z+s*2.62,2.2,2.4,5.24,C.wall)
      // Thin vertical windows below the hanging stair flights.
      for(let j=0;j<9;j++)
        box(19+10.26*s,2.84,-52+j*3.06,.09,3.59,.46,deep)
      stairs(s)
      for(const end of sides) {
        const x=19+s*10.93, wz=-41+end*21.13
        span(x-2.52,x+2.52,0,13.7,wz-4.64,wz+4.64,brick)
        box(x,13.76,wz,5.16,.13,9.4,cap)
        box(x,13.84,wz,4.77,.08,9,stone)
        const sx=x+2.52*s
        for(const y of [4.77,9.87]) {
          for(let j=0;j<6;j++) {
            const zz=wz+(j-2.5)*1.02
            box(sx+.03*s,y,zz,.12,3.96,.412,deep)
            box(sx+.106*s,y,zz+.04,.048,3.69,.222,C.glass)
          }
          if(end<0)for(let j=0;j<4;j++) {
            const xx=x+(j-1.5)*1.01
            box(xx,y,wz+4.65*end,.41,3.96,.13,deep)
            box(xx+.045,y,wz+4.73*end,.21,3.69,.045,C.glass)
          }
        }
      }
    }
  }

  function bench(x,y,z) {
    box(x,y+.22,z,.82,.44,3.35,brick)
    for (const s of [-1,0,1])
      box(x+.26*s,y+.5,z,.23,.126,3.46,'#b76c4d')
  }
  function bollard(x,y,z) {
    box(x,y+.28,z,.135,.56,.135,C.metal)
    box(x,y+.48,z,.151,.17,.151,cream,0,0,0,1.25)
  }
  function lamp(x,z,s) {
    box(x,2.03,z,.105,4,.105,C.metal)
    box(x+.53*s,4.05,z,1.2,.154,.19,C.metal)
    box(x+.78*s,3.96,z,.69,.07,.14,cream,0,0,0,1.65)
    box(x,2.97,z+.35,.078,1.58,.56,C.accent)
    box(x,3.54,z+.35,.09,.08,.54,cream)
  }
  function well(x,z,w,d) {
    // Masonry liner; floor, low glazing and reveal read separately in plan.
    box(x,.15,z,w-.32,.16,d-.32,deep)
    rim(x,1.68,z,w,d,.38,3.31,brick)
    rim(x,3.365,z,w+.044,d+.044,.44,.10,cap)
    rim(x,.74,z,w-.71,d-.71,.095,1.02,C.glass)
    const n=Math.floor(d/1.7)
    for (let i=1;i<n;i++) for(const s of sides)
      box(x+s*(w/2-.45),.77,z+d*(i/n-.5),.12,1.08,.075,deep)
  }
  function courtyard() {
    // Width of the open passage is independent of the library overhang.
    span(10,28,0,deck,41.65,49.1,C.pave)
    span(10,28,0,deck,60.9,64.45,C.pave)
    well(19,55,5.6,11.8)
    for(const s of sides) {
      const x=19+9.03*s
      box(19+s*5.9,deck/2,55,6.2,deck,11.8,C.pave)
      well(19+10.84*s,53.05,3.68,22.8)
      box(19+10.84*s,2.1,58.1,3.15,2.51,.3,brick)
      box(19+10.84*s,3.365,58.1,2.93,.10,.36,cap)
      box(19+s*12.35,2.83,25.4,.38,.88,32.5,brick)
      box(19+s*12.35,3.3,25.4,.43,.09,32.5,cap)
      // Two long, gently pitched turf strips flanking a stone walk.
      const gx=19+6.68*s
      box(gx,2.405,54.85,4.12,.34,18.92,'#acc477',0,.015)
      box(x-.34*s,deck+.035,54.85,.14,.096,19.03,C.roof)
      for(const z of [46.4,53.9,61.6])
        bollard(gx-1.51*s,2.59-(z-54.85)*.015,z)
      // Greens beyond the stairs frame the lower entry.
      box(19+s*9.38,1.19,65.88,6.6,2.38,2.86,brick)
      box(19+s*9.38,2.47,65.88,6.59,.22,2.86,C.grass)
      for(let i=0;i<3;i++)
        ball(19+s*(7.53+i*1.87),2.65,65.83,1.1,.53,.79,jade)
    }
    for (let i=0;i<15;i++) {
      const h=deck*(15-i)/15
      box(19,h/2,64.45+.39*(i+.5),12.16,h,.39,stone)
    }
    for(const x of [13.1,24.9]) {
      beam([x,3.29,64.54],[x,1.06,70.1],.09,.09,C.metal)
      for(let i=0;i<=3;i++)
        box(x,2.83-.747*i,64.54+i*1.85,.065,.92,.065,C.metal)
    }
  }

  function walks() {
    // Leave the pool and its immediate border to the western courtyard.
    surface(box,19,1.5,34,171,'#edcfaf',.054)
    const flags=[C.accent,'#4699a4','#ffba42','#de5c6a','#78b46f','#6493c4']
    for(const s of sides) {
      const x=19+16.01*s
      for(const z of [-55,-32,-11,10,31,52,68])
        lamp(x,z,-s)
      for(const [z,d] of [[-41.4,21.5],[25,27],[51,22]]) {
        const px=19+s*(z<0?12.97:13.21)
        box(px,.28,z,.97,.46,d,jade)
        if(s<0)for(let i=0;i<Math.floor(d/3);i++) {
          const zz=z-d/2+1.6+i*3
          const fx=px+s*.41
          cyl(fx,1.03,zz,.028,.028,1.96,C.metal,6)
          const flag=flags[(i+(z>0?1:3))%flags.length]
          box(fx+.105,1.66,zz+.3,.044,.69,.65,flag,.34,0,-.045)
          box(fx+.14,1.68,zz+.76,.046,.63,.35,flag,-.45,.09)
        }
      }
      for(const z of [-61,-28,-17,17,27,48,60]) {
        const px=19+s*15.25
        box(px,.16,z,1.13,.25,2.44,brick)
        box(px,.31,z,.91,.075,2.21,C.grass)
        if(s<0)tree(px,z,z>0?3.38:4.18,z===27?1:0,.32)
      }
      // Small display boards along the retaining wall.
      const px=19+s*13.04
      box(px,1.45,-38,.32,2.9,15.5,brick)
      box(px,2.96,-38,.36,.14,15.63,cap)
      for(let j=0;j<3;j++) {
        const zz=-43+j*5.05
        box(px+s*.19,1.74,zz,.12,1.37,4.28,cream)
        box(px+s*.27,2.24,zz,.06,.17,4.05,[C.accent,C.roof,jade][j])
        for(let k=-1;k<=1;k++)
          box(px+s*.27,1.63,zz+1.23*k,.06,.74,.97,[sky,stone,brick][k+1])
      }
    }
  }

  walks()
  approaches({box,beam,colors:C},deck)
  auditorium()
  library()
  courtyard()
}
