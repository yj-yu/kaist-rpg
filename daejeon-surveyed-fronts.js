/* Surveyed elevations. Dedicated models in the area registry take priority.
   All geometry goes into the existing tile batch, with no per-building materials. */
(() => {
  "use strict";
  function edgePanel(out, edge, start, end, bottom, top, offset, tint, u = 0, v = 0) {
    const {x, z, ux, uz, nx, nz} = edge;
    const ax = x + ux * start + nx * offset, az = z + uz * start + nz * offset;
    const bx = x + ux * end + nx * offset, bz = z + uz * end + nz * offset;
    const i = out.vertex(ax, bottom, az, nx, 0, nz, tint);
    out.vertex(ax, top, az, nx, 0, nz, tint, 0, v);
    out.vertex(bx, top, bz, nx, 0, nz, tint, u, v);
    out.vertex(bx, bottom, bz, nx, 0, nz, tint, u, 0);
    out.index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  function roofFace(out, points, tint, exterior) {
    const [a,b,c] = points;
    const ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2];
    const vx=c[0]-a[0], vy=c[1]-a[1], vz=c[2]-a[2];
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
    const flip = exterior ? nx*exterior.nx+nz*exterior.nz < 0 : ny < 0;
    const length = Math.hypot(nx,ny,nz);
    if (!(length > 1e-8)) return;
    const sign = (flip ? -1 : 1) / length;
    nx*=sign; ny*=sign; nz*=sign;
    const first=out.vertex(...a,nx,ny,nz,tint);
    for (const point of points.slice(1)) out.vertex(...point,nx,ny,nz,tint);
    for (let i=1; i<points.length-1; i++)
      out.index.push(first,first+i+(flip?1:0),first+i+(flip?0:1));
  }

  function observedFacade(out,edge,grade,top,profile,palette,role) {
    const L=edge.length, H=top-grade;
    const panel=(a,b,y0,y1,offset,color) => {
      y1=Math.min(y1,H);
      if (b>a && y1>y0) edgePanel(out,edge,a*L,b*L,grade+y0,grade+y1,offset,palette(color));
    };
    if (profile.panels) {
      for (const [a,b,bottom,top,depth,color] of profile.panels) {
        panel(a,b,bottom,top,depth,color);
      }
      for (const [a,b,bottom,top,columns,rows,fillX,fillY,depth,color] of profile.grids || []) {
        const pitch=(b-a)/columns, rise=(top-bottom)/rows;
        for (let row=0;row<rows;row++) {
          const y=bottom+rise*(row+(1-fillY)/2);
          for (let column=0;column<columns;column++) {
            const x=a+pitch*(column+(1-fillX)/2);
            panel(x,x+pitch*fillX,y,y+rise*fillY,depth,color);
          }
        }
      }
      if (profile.canopy) {
        const [a,b,height,depth,color]=profile.canopy;
        const y=Math.min(height,H);
        const at=(x,h,d)=>[edge.x+edge.ux*x*L+edge.nx*d,grade+h,edge.z+edge.uz*x*L+edge.nz*d];
        roofFace(out,[at(a,y,0),at(b,y,0),at(b,y,depth),at(a,y,depth)],palette(color));
        panel(a,b,y-.26,y,depth,color);
      }
    } else if (profile.kind==="bakery") {
      panel(0,1,0,Math.min(7,H),.025,profile.wall);
      for (const [a,b] of [[.07,.34],[.66,.93]]) panel(a,b,.14,2.52,.048,0x594639);
      panel(.35,.65,.04,3.05,.065,0x302721);
      panel(.40,.60,.20,2.71,.078,0x604a35);
      for (let a=.055;a<.9;a+=.30) {
        panel(a,a+.26,3.58,5.82,.05,0x374047);
        panel(a+.12,a+.13,3.58,5.82,.068,profile.trim);
      }
      for (const a of [.035,.345,.655,.945]) panel(a,a+.021,.12,6.12,.07,profile.trim);
      panel(.34,.66,2.99,3.50,.18,profile.trim);
      panel(.04,.96,5.82,6.13,.16,0x2e3033);
    } else if (profile.kind==="station") {
      panel(0,1,0,H,.045,profile.wall);
      panel(0,1,0,H*.12,.075,0xa7a7a1);
      panel(.03,.97,H*.13,H*.32,.095,0x253b47);
      panel(.03,.97,H*.38,H*.65,.095,0x264d65);
      panel(.03,.97,H*.70,H*.90,.095,0x497187);
      panel(.02,.98,H*.32,H*.38,.14,profile.trim);
      panel(.02,.98,H*.65,H*.70,.14,profile.trim);
      panel(.05,.61,H*.63,H*.69,.19,0xab433e);
      const bays=Math.round(L/2.8);
      for (let i=1;i<bays;i++) {
        const x=i/bays, w=.042/bays;
        for (const [a,b] of [[.13,.32],[.38,.65],[.70,.90]]) panel(x-w,x+w,H*a,H*b,.16,0xa1afb5);
      }
      panel(.72,.94,.10,H*.31,.22,0x1f3037);
      for (const x of [.73,.79,.85,.91]) panel(x,x+.011,.10,H*.31,.26,0xacb7ba);
      const at=(x,y,depth)=>[edge.x+edge.ux*x*L+edge.nx*depth,grade+y,edge.z+edge.uz*x*L+edge.nz*depth];
      roofFace(out,[at(.01,H*.99,0),at(.99,H*.99,0),at(.99,H*.94,2.5),at(.01,H*.94,2.5)],palette(profile.trim));
      roofFace(out,[at(.01,H*.90,2.5),at(.99,H*.90,2.5),at(.99,H*.94,2.5),at(.01,H*.94,2.5)],palette(0xabb5b7),edge);
    } else if (profile.kind==="cityMuseum") {
      const glass=0x44797b;
      panel(0,1,0,H,.025,profile.wall);
      panel(.035,.18,H*.16,H*.86,.07,glass);
      panel(0,1,H*.88,H,.07,glass);
      panel(.25,.83,H*.66,H*.75,.07,glass);
      panel(.86,.965,H*.06,H*.60,.07,glass);
      panel(.42,.65,.05,H*.54,.075,0x354547);
      for (const x of [.426,.637]) panel(x,x+.011,.06,H*.55,.13,profile.trim);
      for (const [a,b,y0,y1] of [[.035,.18,.16,.86],[0,1,.88,1],[.25,.83,.66,.75],[.86,.965,.06,.60]]) {
        const bays=Math.max(2,Math.round((b-a)*L/3));
        for (let i=1;i<bays;i++) {
          const x=a+(b-a)*i/bays;
          panel(x-.12/L,x+.12/L,H*y0,H*y1,.105,profile.trim);
        }
        panel(a,b,H*(y0+y1)/2-.10,H*(y0+y1)/2+.10,.105,profile.trim);
      }
      panel(.35,.95,H*.53,H*.60,.16,profile.trim);
    } else if (profile.kind==="cityHall") {
      panel(.15,.85,H*.08,H*.76,.042,0x406668);
      panel(.06,.94,H*.77,H*.84,.10,0x5c7279);
      for (let x=.14;x<.86;x+=.072) panel(x,x+.018,0,H*.78,.23,profile.trim);
    } else if (profile.kind==="conventionCenter") {
      const glass=0x719391;
      panel(0,1,0,H,.025,profile.wall);
      panel(0,1,H*.22,H*.40,.06,glass);
      for (let row=.45;row<.98;row+=.045) panel(0,1,H*row,H*row+.035,.057,0x969c96);
      const a=role==="west" ? .17 : .04, b=role==="west" ? .64 : .39;
      const bottom=role==="west" ? .47 : .56, top=role==="west" ? .96 : .73;
      panel(a,b,H*bottom,H*top,.09,glass);
      const bays=Math.round((b-a)*L/2.5);
      for (let i=1;i<bays;i++) {
        const x=a+(b-a)*i/bays;
        panel(x-.075/L,x+.075/L,H*bottom,H*top,.12,profile.trim);
      }
      panel(a,b,H*(bottom+top)/2,H*(bottom+top)/2+.07,.12,profile.trim);
      panel(0,1,H*.965,H,.34,profile.trim);
      const at=(x,y,depth)=>[edge.x+edge.ux*x*L+edge.nx*depth,grade+y,edge.z+edge.uz*x*L+edge.nz*depth];
      roofFace(out,[at(0,H,0),at(1,H,0),at(1,H,.9),at(0,H,.9)],palette(profile.trim));
      roofFace(out,[at(0,H*.966,.9),at(1,H*.966,.9),at(1,H,.9),at(0,H,.9)],palette(profile.trim),edge);
    } else if (profile.kind === "hanbat") {
      const width = edge.length;
      const windowGlass = 0x344044;
      const windowFrame = 0x51473c;
      const sill = 0xe0d9c7;
      panel(0, 1, 0, H, .035, profile.wall);
      for (let y=H*.14;y<H*.94;y+=.18) panel(0,1,y,y+.012,.046,0x9d6a57);
      panel(0, 1, 0, H * .105, .080, 0x85827d);
      panel(0, 1, H * .955, H, .095, profile.trim);

      const windowBay = (position, halfWidth) => {
        panel(position - halfWidth, position + halfWidth, H * .11, H * .90, .069, windowFrame);
        panel(position - halfWidth * .86, position + halfWidth * .86, H * .13, H * .885, .085, windowGlass);
        panel(position - halfWidth, position + halfWidth, H * .435, H * .596, .102, sill);
        panel(position - halfWidth * .86, position + halfWidth * .86, H * .737, H * .752, .100, windowFrame);
      };

      if (role === "portal") {
        for (const position of [.09, .91]) windowBay(position, .037);
        panel(.34, .66, H * .50, H * .807, .096, sill);
        panel(.354, .646, H * .52, H * .785, .117, windowGlass);
        for (const position of [.424, .5, .576]) {
          panel(position - .005, position + .005, H * .52, H * .785, .133, sill);
        }
        panel(.354, .646, H * .634, H * .653, .133, sill);
        panel(.417, .583, H * .048, H * .369, .115, 0x272923);
        for (const position of [.424, .50, .576]) {
          panel(position - .004, position + .004, H * .05, H * .365, .134, 0x77736b);
        }

        const at = (a, y, depth) => [
          edge.x + edge.ux * a * width + edge.nx * depth,
          grade + y,
          edge.z + edge.uz * a * width + edge.nz * depth
        ];
        const bottom = H * .385, top = H * .431, depth = 2.3;
        panel(.306, .694, bottom, top, depth, sill);
        roofFace(out, [at(.306, top, .08), at(.306, top, depth),
          at(.694, top, depth), at(.694, top, .08)], palette(sill));
        roofFace(out, [at(.306, bottom, .08), at(.306, bottom, depth),
          at(.694, bottom, depth), at(.694, bottom, .08)], palette(0xb2aa94), {nx: 0, nz: 0});
        for (const [a, direction] of [[.306, -1], [.694, 1]]) {
          roofFace(out, [at(a, bottom, .08), at(a, top, .08),
            at(a, top, depth), at(a, bottom, depth)], palette(sill),
            {nx: edge.ux * direction, nz: edge.uz * direction});
        }
        for (const a of [.337, .663]) panel(a - .010, a + .010, .05, bottom, depth - .11, sill);

        const disk = (center, y, radius, offset, color) => {
          const rim = Array.from({length: 16}, (_, index) => {
            const angle = index * Math.PI / 8;
            return at(center + Math.cos(angle) * radius / width, y + Math.sin(angle) * radius, offset);
          });
          roofFace(out, rim, palette(color), edge);
        };
        for (const a of [.282, .718]) {
          disk(a, H * .634, H * .068, .12, sill);
          disk(a, H * .634, H * .051, .135, windowGlass);
        }
      } else {
        const bays = Math.round(width / 3.22);
        for (let i = 0; i < bays; i++) windowBay((i + .5) / bays, .19 / bays);
      }
    } else if (profile.kind==="province") {
      panel(0,1,0,H,.035,profile.wall);
      panel(0,1,0,.50,.09,0x77716b);
      panel(0,1,H*.70,H*.73,.13,profile.trim);
      const bays=Math.max(9,Math.round(L/5.8));
      for (let i=0;i<bays;i++) {
        const x=(i+.5)/bays, w=.25/bays;
        for (const [a,b] of [[.11,.29],[.37,.56],[.75,.91]]) {
          if (Math.abs(x-.5)<.063 && a<.60) continue;
          panel(x-w,x+w,H*a,H*b,.055,profile.trim);
          panel(x-w*.74,x+w*.74,H*(a+.016),H*(b-.015),.065,0x454c50);
          panel(x-w,x+w,H*(a-.021),H*a,.14,0x736255);
        }
      }
      panel(.431,.569,.08,H*.45,.22,0x81674d);
      panel(.453,.547,.11,H*.29,.25,0x3b312e);
      panel(.431,.569,H*.29,H*.34,.31,profile.trim);
      panel(.424,.576,H*.44,H*.49,.32,0x685a4e);
      panel(.36,.64,H*.98,H,.19,profile.trim);
    }
  }


  function review(b) {
    const dedicated = window.KaistDaejeonRealism?.[b.id];
    const profile = dedicated || window.KaistDaejeonPhotoFacades?.[b.id];
    if (!profile || window.KaistDaejeonModels?.find(b)) return null;
    const pick = dedicated ? window.KaistDaejeonRealismFront : window.KaistDaejeonPhotoFront;
    const faces = [];
    for (const side of profile.faces || [profile]) {
      const edge = pick(b.p, side.at ? {frontAt:side.at, front:profile.front} : side);
      if (edge) faces.push({edge, role:side.role});
    }
    if (!faces.length) return null;
    const sign = profile.sign;
    const board = sign && {...sign, lettering:sign.ink || sign.lettering,
      aboveGround:sign.elevation ?? sign.aboveGround, landmark:!!dedicated || sign.landmark};
    return {faces, profile, board, wall:profile.wall || profile.observation?.patch.wall};
  }

  function draw(out, grade, top, review, palette) {
    const {profile, faces} = review;
    for (const {edge:front,role} of faces) {
      if (!profile.draw) {
        observedFacade(out,front,grade,top,profile,palette,role);
        continue;
      }
      const point=(u,h,d)=>[front.x+front.ux*u*front.length+front.nx*d,grade+h,
        front.z+front.uz*u*front.length+front.nz*d];
      profile.draw({
        height:top-grade,length:front.length,point,front,role,
        panel:(a,b,lo,hi,depth,color)=>edgePanel(out,front,a*front.length,b*front.length,
          grade+lo,grade+hi,depth,palette(color)),
        face:(points,color,direction)=>roofFace(out,points,palette(color),
          direction==="wall" ? front : direction==="underside" ? {nx:0,nz:0} : direction)
      });
    }
  }

  window.KaistDaejeonFronts = {review, draw};
})();
