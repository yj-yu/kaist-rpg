// Rectified facade sheets, coordinates measured on an 800-unit wide reference.
// All geometry is anchored to the existing footprint and shares its roof datum.
(() => {
  "use strict";
  // Follow sloping joints in the photo without levelling or stretching
  // the lettering above them. Each fold shares its neighbour's UV edge.
  function stoneCourses(at,quad,left,right,lo,hi,depth,[l,t,r,b],lines){
    const point=(x,row,d)=>at(x,hi-(hi-lo)*(row-t)/(b-t),d);
    let a=t,c=t,z=depth;
    const strip=(u,v,d)=>{
      quad([point(left,u,d),point(right,v,d),point(right,c,z),point(left,a,z)],
        [l,a,r,u,c,v]);
      a=u;c=v;z=d;
    };
    for(const [u,v] of lines){
      strip(u-.65,v-.65,depth);
      strip(u,v,depth-.006);
      strip(u+.65,v+.65,depth);
    }
    strip(b,b,depth);
  }
  function office({panel,pane=panel,at,quad,width:w,detail}){
    const {officeBays}=window.KAIST_REALISM.eoeun["osm:481320999"];
    const x=u=>u*w/800;
    // Upper and lower edges of the dark band in each donor, relative
    // to rows 94, 159 and 224. The outer tree-covered crops aren't used.
    const bands=[
      [[20,28],[21,29],[21,29],[21,30],[21,30],[22,31],[23,31]],
      [null,[19,28],[20,29],[21,30],[21,30],[22,31]],
      [null,[19,28],[20,29],[21,30],[22,31],[23,32]]
    ];
    // Darkest vertical profile within six source pixels of each
    // centre, averaged over rows 2..59 of the 1080px office crop.
    // Coordinates here are in the shared 800-unit reference.
    const seams=[
      [131.9,217.8,304.4,393.3,480.7,569.6,659.3],
      [null,217,304.4,392.6,480.7,570.4],
      [null,217,304.4,392.6,481.5,570.4]
    ];
    // Minima within three columns of each stone return. Sample the
    // large lower lights at rows 126..151, 191..216 and 256..281.
    // Reject a contrast under 20 against the adjacent six glass columns.
    const seals=[
      [[98,165],[184,251],[271,339],[359,null],[446,515],[535,604],[624,694]],
      [null,[184,251],[270,338],[358,427],[446,515],[535,605]],
      [null,[183,250],[270,null],[358,null],[446,515],[535,605]]
    ];
    // Dark dividers inside the short fanlights. At width 800, search
    // ±5 around each quarter for the darkest column between the rails.
    // Skip contrasts below 7 grey levels against either adjacent strip.
    const dividers=[
      [[115,149],[201,234],[288,322],[376],[],[553,586],[642,676]],
      [null,[201],[287,323],[409],[465,498],[553,588]],
      [null,[234],[],[409],[465,498],[554]]
    ];
    // Mean luminance minima over rows 70..85 of the 800-wide sheet,
    // trimming five columns from each side. These are shadowed slots
    // under the stone crown. The 55 mm setback is estimated.
    const heads=[76,77,77,77,78,78,78];
    // Lower sash shadow on the office sheet. Sample the last ten rows
    // of each crop, excluding four columns at both ends. Skip weak
    // contrasts (<35 grey levels) and the occluded outer donors.
    const feet=[[62,63,64,64],[null,63,64,64],[null,62,63,64]];
    const level=row=>26.9+(94-row)*1.025/18;
    const pier=(l,r)=>{
      if(detail)panel(x(l),x(r),26.9,level(74),.105,[l+1,74,r-1,94]);
    };
    // Two clear courses outside the lettering. Rows 9 and 59..62
    // on the 800-wide reference. Leave the obscured courses flat.
    if(detail)stoneCourses(at,quad,0,w,level(74),29.8,.105,[1,2,799,74],[[9,9],[59,62]]);
    else panel(0,w,26.9,29.8,.105,[1,2,799,75]);
    let left=0;
    for(const [i,[a,b]] of officeBays.entries()){
      // Stone above the wings and narrow reveals between recessed glass strips.
      for(let j=0;j<5;j++)panel(x(left),x(a),4.4+j*4.5,8.9+j*4.5,.025,[left+1,78,a-1,158]);
      for(let f=0;f<6;f++){
        // Substitute unobscured bays on this same wall where the pine or gate overlaps.
        const donor = f>=3 ? [1,2,3,4,5,2,3][i] : i===0 && f>=1 ? 2 : i===6 && f>=1 ? 5 : i;
        const [u,v]=officeBays[donor],row=f>=3?[1,0,2][f-3]:f;
        const y=23.15-f*3.75,top=94+row*65;
        pane(x(a),x(b),y,y+3.75,-.18,[u+1,top,v-1,top+65]);
        // Follow the central joint and dark transom in the office sheet.
        // Estimated extrusion stays behind the stone jambs. Keep the
        // original donor and UV phase across both sides of the centre bar.
        const source=seams[row][donor];
        const mid=x(a+(source-u-1)*(b-a)/(v-u-2));
        panel(mid-.034,mid+.034,y,y+3.75,-.13,[source-1,top,source+1,top+65],-.18);
        const [upper,lower]=bands[row][donor];
        const bar=(line,depth)=>{
          const rail=y+3.75*(1-line/65);
          // The stone returns run from 0 to -.35 on both sides of
          // the strip. The ends would be coplanar with those faces.
          panel(x(a),x(b),rail-.038,rail+.038,depth,[u+1,top+line-1,v-1,top+line+1],-.18,true);
        };
        bar(lower,-.104);
        if(detail)bar(upper,-.116);
        // A dark gasket crosses the top of each source row (94,159,224).
        // Cover the crop join once. The estimated aluminium cap sits
        // behind the stone, with its ends hidden inside the two reveals.
        if(detail){
          for(const col of dividers[row][donor]){
            const px=col+.5;
            const centre=x(a+(px-u-1)*(b-a)/(v-u-2));
            panel(centre-.027,centre+.027,y+3.75*(1-lower/65)+.038,
              y+3.75*(1-upper/65)-.038,-.138,
              [px-.5,top+upper+1,px+.5,top+lower-1],-.18);
          }
          const end=y+3.75*(1-lower/65)-.038;
          // Jamb seals stop under the lower rail, leaving the stone and
          // the transom uncovered. Their physical width is estimated.
          seals[row][donor].forEach((px,side)=>{
            if(px==null)return;
            const start=side?x(b)-.044:x(a);
            panel(start,start+.044,y,end,-.139,[px,top+lower+1,px+1,top+65],-.18,true);
            // Only return the exposed side. The other side meets stone.
            const inner=side?start:start+.044;
            quad([at(inner,y,-.18),at(inner,y,-.139),at(inner,end,-.139),
              at(inner,end,-.18)],[px,top+lower+1,px+1,top+65]);
          });
          const foot=feet[row][donor];
          if(foot!=null){
            // Keep the bottom of the last floor clear of the stone sill.
            // The 90 mm projection is estimated, as on the head above.
            const base=y+(f===5?.012:0);
            panel(x(a),x(b),base,y+3.75*(65-foot)/65,-.09,
              [u+1,top+foot,v-1,top+65],-.18,true);
          }
          const cap=y+3.748;
          panel(x(a),x(b),cap-.082,cap,-.098,[u+1,top,v-1,top+2],-.18,true);
        }
      }
      // The seven slots begin at row 76, above the glass at row 94.
      // Return the photographic lintel to the recessed window plane,
      // and carry the bottom seam out over the stone spandrel.
      const head=26.9;
      const line=heads[i],slot=level(line),depth=detail?.05:.116;
      if(detail){
        pier(left,a);
        panel(x(a),x(b),slot,level(74),.105,[a+1,74,b-1,line]);
        quad([at(x(a),slot,depth),at(x(b),slot,depth),
          at(x(b),slot,.105),at(x(a),slot,.105)],[a+1,line,b-1,line+1]);
        for(const u of [a,b])
          quad([at(x(u),head,depth),at(x(u),head,.105),
            at(x(u),slot,.105),at(x(u),slot,depth)],[u-1,line,u+1,94]);
      }
      panel(x(a),x(b),head,detail?slot:head+1.025,depth,[a+1,detail?line:76,b-1,94]);
      quad([at(x(a),head,-.18),at(x(b),head,-.18),
        at(x(b),head,depth),at(x(a),head,depth)],[a+1,92,b-1,95]);
      if(detail){
        // The existing stone model ends at depth zero. Bridge only
        // the thickness of the photo overlay to avoid coplanar jambs.
        for(const [px,src] of [[a,a-3],[b,b+1]])
          quad([at(x(px),4.4,0),at(x(px),4.4,.025),
            at(x(px),head,.025),at(x(px),head,0)],[src,78,src+2,157]);
        quad([at(x(left),head,.025),at(x(a),head,.025),
          at(x(a),head,.105),at(x(left),head,.105)],[left+1,73,a-1,75]);
      }
      panel(x(a),x(b),4.34,4.412,.092,[a+1,155,b-1,158],-.18);
      left=b;
    }
    pier(left,800);
    for(let j=0;j<5;j++)panel(x(left),w,4.4+j*4.5,8.9+j*4.5,.025,[698,79,798,155]);
    if(detail)quad([at(x(left),26.9,.025),at(w,26.9,.025),
      at(w,26.9,.105),at(x(left),26.9,.105)],[left+1,73,799,75]);
  }
  function wing({panel,pane=panel,width:w}){
    for(let f=0;f<3;f++){
      const y=4.4+f*3.75;
      const bottom=y+1.125,top=y+2.925;
      // The four quarter-width rail minima are at 429,427,425,423.
      // Level that line across the pane, retaining the lower strip of
      // glass. Stay inside the donor (the next crop starts at row 437).
      const rail=bottom+1.8*6/34;
      pane(1.5,w-1.5,bottom,top,.035,[3,402,380,436,394,428]);
      const x=px=>1.5+(w-3)*(px-3)/377;
      // Dark column centres in the levelled 800 px sheet. Measure the
      // long and short lights independently (rows 3..23 and 30..33
      // relative to the sloping head). The first two lower profiles
      // are ambiguous, so retain the photograph alone there.
      const upper=[28,63,99,134,170,205,241,277,313,349];
      const lower=[101,135,169,208,242,277,316,350];
      function upright(px,lo,hi){
        const row=(u,y)=>402-8*(u-3)/377+34*(top-y)/1.8;
        panel(x(px)-.033,x(px)+.033,lo,hi,.093,
          [px-1,row(px-1,hi),px+1,row(px-1,lo),row(px+1,hi),row(px+1,lo)],.035);
      }
      for(const px of upper)upright(px,rail+.05,top);
      for(const px of lower)upright(px,bottom+.09,rail-.05);
      panel(1.5,w-1.5,rail-.05,rail+.05,.124,[3,429,380,431,421,423],.035);
      panel(1.5,w-1.5,bottom,bottom+.09,.142,[3,434,380,436,426,428],.035);
    }
  }
  const lawDonor=[[57,79.9,88.8],[117,139.8,150.3],[179,200.8,209.6],[239,261.7,272.7]];
  function law({panel,pane=panel,width:w,detail}){
    const x=u=>u*w/800;
    if(!detail)panel(0,w,0,24,.12,[1,0,799,353]);
    // Both top corners contain the background roof and sky above the
    // brickwork. Continue the adjacent unobstructed spandrel up to the
    // model roof. This is an inferred fill, not a photographed window.
    for(const [a,b] of [[1,87],[710,800]])
      panel(x(a),x(b),24*(353-26)/353,24,.155,[15,31,83,55]);
    // The perpendicular wing hides the last two ground-floor bays in the photograph.
    for(let i=0;i<3;i++)panel(x(551+i*83),x(634+i*83),0,3.9,.14,[217,299,298,352]);
    panel(x(609),w,3.7,6.45,.15,[8,229,181,269]);
    for(const [a,b] of [[1,10],[85,103],[180,198],[599,619],[692,713],[790,800]])
      panel(x(a),x(b),0,24,.38,[a+1,35,b-1,255],.11);
    for(const [a,b] of [[187,312],[424,551]])
      panel(x(a),x(b),0,9.8,.74,[a,211,b,353],.12);
    panel(x(424),x(551),0,4,.76,[187,295,312,352]);
    panel(x(292),x(428),24,29.2,.18,[680,283,796,349],-2.4);
    panel(x(704),x(787),6.2,10.6,.16,[713,153,786,211]);
    if(detail){
      // The two projecting bays are mapped from rows 211..353 onto
      // 9.8 m. Their rails do not follow the recessed wall's 24 m scale.
      // Peaks from the 800-wide N12 photograph, separately for each bay.
      // Limit the new relief to the two unobscured upper openings.
      const wingY=v=>9.8*(353-v)/142;
      for(const [l,r,head,sill,posts,rails] of [
        [217,298,240,273,[229,242,255,271,284],[251,262]],
        [457,536,240,271,[469,481,495,510,523],[250,261]]
      ]){
        // Inferred cap and sill profiles. Keep the vertical bars behind
        // the rails and terminate them on the existing stone projection.
        for(const u of posts)
          panel(x(u)-.034,x(u)+.034,wingY(sill),wingY(head),.787,[u-.5,head,u+.5,sill],.74);
        for(const v of rails)
          panel(x(l),x(r),wingY(v)-.036,wingY(v)+.036,.802,[l,v-.5,r,v+.5],.74,true);
        panel(x(l-1),x(r+1),wingY(head),wingY(head)+.095,.861,[l,head-2,r,head],.74);
        panel(x(l-1),x(r+1),wingY(sill)-.084,wingY(sill),.842,[l,sill,r,sill+1],.74);
      }
      // Bright lintel centrelines from the 800-wide law sheet. Follow
      // the slight drift across bays. Skip obscured rows at the entry
      // and right wing. Projection and section thickness are inferred.
      // Each triple gives lintel, rail and sill. The last two are
      // horizontal brightness peaks in the 18–25 and 28–34 unit bands
      // below the lintel, measured separately in each bay of law.webp.
      const bays=[
        [12,84,[58,80.5,90.4],[118,139.8,150.3],[179,200.3,211.2],[239,261.2,272.1]],
        [106,178,...lawDonor],
        [201,273,[57,79.4,89.8],[117,139.8,150.3],[179,200.8,209.6]],
        [431,500,[57,79.4,87.8],[117,139.3,149.7],[178,200.3,209.6]],
        [525,595,[57,78.9,87.2],[117,139.3,149.7],[178,199.7,209.1]],
        [620,689,[56,78.9,89.3],[116,138.8,149.2],[177,199.7,209.6]],
        [715,781,[57,79.4,87.8],[116,138.8,148.7],[177,198.7,209.1]]
      ];
      // Five vertical light peaks per unobstructed opening in law.webp.
      // Average luminance in 17-unit strips from y=60+60*row, then
      // compare with the two columns 5 source pixels to either side.
      // Key by left edge so the hidden entry never receives a donor.
      const stiles={
        12:[[22.9,34.9,47.9,60.9,72.9],[21.4,33.3,46.9,59.9,71.9],[20.3,32.3,45.3,58.9,70.8],[19.8,31.8,44.8,58.3,70.3]],
        106:[[115.6,127.6,141.1,154.7,166.1],[114.6,126.6,140.1,153.6,165.6],[114.1,126.0,139.6,153.1,165.1],[114.1,126.0,140.1,153.1,165.1]],
        201:[[209.9,221.9,235.4,249.0,261.5],[209.4,221.4,235.4,249.0,260.9],[209.4,221.4,235.4,249.0,261.5]],
        431:[[437.0,449.0,462.5,476.0,488.0],[437.5,449.5,463.5,477.1,489.1],[438.0,450.0,464.1,477.6,489.6]],
        525:[[531.8,543.8,557.3,570.8,582.8],[532.8,544.8,558.3,571.9,583.9],[533.3,545.8,559.4,572.9,584.9]],
        620:[[625.5,637.5,651.0,664.1,676.0],[627.1,638.5,652.1,665.6,677.6],[628.1,640.1,653.6,666.7,679.2]],
        715:[[718.8,730.2,743.8,756.2,768.2],[720.3,731.8,744.8,757.8,769.8],[721.9,733.3,746.9,759.9,771.4]],
      };
      // Re-scan the short lights below each rail in the original image.
      // Average rows [82,87) + 60*row at reference width 800. Within
      // ±4 native pixels keep peaks >14 above both neighbours at ±5.
      // Null leaves only the photographed glass below the transom.
      const lowerStiles={
        12:[[22.1,33.6,null,60.2,71.6],[21.1,32.6,null,59.1,70.6],[20.1,31.5,null,58.1,70.1],[19.5,31.0,null,57.6,69.5]],
        106:[[115.4,126.8,null,153.4,165.4],[114.8,125.8,null,152.9,164.8],[113.3,125.3,null,152.3,164.3],[113.8,125.3,null,152.3,164.3]],
        201:[[209.1,221.1,null,248.2,260.2],[208.6,220.6,null,248.2,260.2],[208.6,220.6,null,248.2,260.7]],
        431:[[null,448.7,null,475.8,487.8],[437.2,449.2,null,476.3,488.8],[438.8,449.7,null,476.8,489.3]],
        525:[[null,543.5,555.5,570.6,582.6],[532.6,544.5,556.5,571.6,583.6],[533.6,545.1,557.6,572.1,584.6]],
        620:[[null,637.2,649.2,664.3,675.8],[626.8,638.8,650.3,665.4,677.3],[628.9,639.8,651.8,666.9,678.4]],
        715:[[719.0,730.5,742.4,756.5,768.0],[720.6,732.0,743.5,758.1,769.5],[722.1,733.6,745.1,759.6,771.6]],
      };
      // Split the original sheet in place, preserving its one-unit
      // texture margin. No coplanar glazing over a second brick backing.
      // Read the clear part of each stair light between the deep fins.
      const stairs=[301,344,389].map((l,i)=>[l,[325,370,412][i],
        [41,97],[102,159],[164,221]]);
      const yAt=v=>24*(353-v)/353,src=u=>1+798*u/800;
      const piece=(draw,a,b,t,s)=>draw(x(a),x(b),yAt(s),yAt(t),.12,[src(a),t,src(b),s]);
      let cursor=0;
      for(const [l,r,...rows] of [...bays,...stairs].sort((a,b)=>a[0]-b[0])){
        piece(panel,cursor,l,0,353);
        let top=0;
        for(const row of rows){
          const bottom=row.at(-1);
          piece(panel,l,r,top,row[0]);
          piece(pane,l,r,row[0],bottom);
          top=bottom;
        }
        piece(panel,l,r,top,353);
        cursor=r;
      }
      piece(panel,cursor,800,0,353);
      // Bright ridges in the three N12 stair lights. Work in the photo
      // coordinate system: the glass has a one-unit margin on either side.
      const stairBars=[
        [[307.6,350.8,394.0],[58.6,77.9,86.7],[58.6,77.3,86.2],[58.1,77.3,86.2]],
        [[307.6,350.8,394.0],[118.5,132],[118.5,132],[118,132]],
        [[307.6,350.8,394.5],[193.5,210.2],[193.5,211.7],[193.5,211.7]]
      ];
      for(const [i,[l,r,...rows]] of stairs.entries()){
        for(const [j,[t,b]] of rows.entries()){
          const px=stairBars[j][0][i];
          const u=x((px-1)*800/798);
          panel(u-.036,u+.036,yAt(b),yAt(t),.166,[px-.5,t,px+.5,b],.12);
          for(const v of stairBars[j][i+1]){
            panel(x(l),x(r),yAt(v)-.039,yAt(v)+.039,.188,[src(l),v-.5,src(r),v+.5],.12);
          }
        }
      }
      for(const [l,r,...rows] of bays){
        for(const [row,[v,rail,bottom]] of rows.entries()){
          const y=24*(353-v)/353;
          panel(x(l),x(r),y-.063,y+.063,.305,[l,v-1,r,v+1],.12);
          // Lower frame and horizontal rail in this same donor. Keep
          // the projection smaller than the sunshade above the glass.
          const sill=24*(353-bottom)/353,bar=24*(353-rail)/353;
          panel(x(l),x(r),sill-.067,sill+.045,.235,[l,bottom-1,r,bottom+1],.12);
          panel(x(l),x(r),bar-.035,bar+.035,.171,[l,rail-1,r,rail+1],.12);
          // Preserve the one-unit margin of the underlying pane at
          // both ends. The two tracks stop against the horizontal rail.
          function upright(px,lo,hi){
            const u=x((px-1)*800/798);
            panel(u-.034,u+.034,lo,hi,.158,
              [px-.42,353-hi*353/24,px+.42,353-lo*353/24]);
          }
          for(const px of stiles[l][row])upright(px,bar+.035,y-.063);
          for(const px of lowerStiles[l][row])if(px!=null)upright(px,sill+.045,bar-.035);
        }
      }
    }
    // The four stair fins have different illuminated faces. Keep the
    // bright left return and the narrower ridge of each interior fin.
    // Use only the unobstructed upper rows of the N12 donor.
    for(const u of [290,335,379,420]){
      panel(x(u),x(u+9),9.8,24,.55,detail?[u,12,u+9,201]:[335,12,344,201],.11);
    }
    if(detail){
      // Vertical shadow troughs across rows 40..205 of the brick piers.
      // Return a slim raised arris to each side, using that pier's own
      // inset source coordinates. Projected depth is estimated.
      for(const [a,b,l,r] of [[85,103,93,98],[180,198,189,193],
                             [599,619,609,613],[692,713,703,707]]){
        const at=u=>x(a+(u-a-1)*(b-a)/(b-a-2));
        for(const u of [l-1,r])
          panel(at(u),at(u+1),0,24,.416,[u,35,u+1,255],.38);
      }
    }
    // N12 vertical fins frame three recessed glass columns. Row positions
    // come from the rectified photo. Shelf projection is an estimate.
    for(const [left,right] of [[299,335],[344,379],[388,420]]){
      for(const v of [39,100,162,224]){
        const y=24*(353-v)/353;
        panel(x(left),x(right),y-.094,y+.105,.521,[left,v-2,right,v+2],.12);
      }
    }
    // Visible supports and fascia below the entrance canopy. The
    // concealed depth and base of the support are estimates.
    panel(x(313),x(424),3.3,4,2.6,[314,291,418,298],.12);
    panel(x(313),x(424),3.27,3.38,2.665,[316,301,418,303],2.59);
    panel(x(352),x(361),-.12,3.3,2.35,[353,309,360,350],1.94);
    if(detail){
      // Right sidelight only. The canopy strut hides the left edge.
      // Peaks in rows 303..338 and columns 363..411 on the law sheet.
      const y=v=>24*(353-v)/353;
      const u=px=>(px-1)*w/798;
      for(const px of [368,390,402])
        panel(u(px)-.042,u(px)+.042,y(339),y(305),.197,[px-.5,305,px+.5,339],.12);
      for(const py of [309,321,334])
        panel(u(368),u(412),y(py)-.04,y(py)+.04,.179,[368,py-.5,412,py+.5],.12);
    }
    for(const u of [322,347,380])
      panel(x(u)-.051,x(u)+.051,4,8.69,.228,[u-1,228,u+1,284],.12);
    for(const v of [245,256,283]){
      const y=24*(353-v)/353;
      panel(x(313),x(414),y-.046,y+.046,.275,[314,v-1,413,v+1],.12);
    }
  }
  function extension({panel,pane=panel,width:w,detail}){
    // The courtyard wing is hidden by the foreground annex. Reuse N12 bays.
    const bay=w/9;
    for(let i=0;i<9;i++){
      const u=i*bay;
      for(let j=0;j<6;j++){
        const row=(i+j)%3,top=37+row*60;
        if(!detail){
          panel(u,u+bay,j*4,(j+1)*4,.13,[103,top,180,top+60]);
          continue;
        }
        // A four-metre storey represents just 60 units of the donor.
        // Start outside the projecting pier even on the narrower wing.
        const l=Math.max(106,103+.38*77/bay),r=178;
        const x=p=>u+(p-103)*bay/77,y=p=>(j+1)*4-(p-top)/15;
        const [head,rail,sill]=lawDonor[row];
        // Keep the exact crop scale across masonry and glass. These
        // courtyard apertures repeat a photographed front bay by inference.
        const piece=(draw,a,b,t,s)=>draw(x(a),x(b),y(s),y(t),.13,[a,t,b,s]);
        piece(panel,103,180,top,head);
        piece(panel,103,180,sill,top+60);
        piece(panel,103,l,head,sill);
        piece(panel,r,180,head,sill);
        piece(pane,l,r,head,sill);
        panel(x(l),x(r),y(head)-.063,y(head)+.063,.305,[l,head-1,r,head+1],.13);
        panel(x(l),x(r),y(sill)-.067,y(sill)+.045,.235,[l,sill-1,r,sill+1],.13);
        panel(x(l),x(r),y(rail)-.035,y(rail)+.035,.171,[l,rail-1,r,rail+1]);
      }
      panel(u,u+.38,0,24,.4,[94,12,101,250],.12);
    }
  }
  function school({panel,pane=panel,quad,at,grade,width:w,height:h,detail},primary){
    const bays=primary?22:26,unit=w/bays,mid=w/2;
    const samples=primary?[[46,4,96,42],[257,4,304,42],[419,4,465,42],[675,4,727,42]]:
      [[246,15,305,59],[491,15,552,59],[554,15,614,59],[679,15,739,59]];
    // Opening boundaries in the same 800-unit rectification. The two
    // sources have different window heights and brick spandrel depths.
    // Hidden classrooms still repeat donors. Recess depth is inferred.
    const apertures=primary?[[47,89,15,39],[260,301,16,39],[422,462,16,39],[678,718,16,39]]:
      [[258,304,24,47],[503,549,24,47],[565,612,24,47],[689,735,24,47]];
    // Column peaks below the transom in each rectified classroom crop.
    // Adjacent rows differ, especially the last primary school donor.
    const stiles=primary?[[58.4,68.2,78.7],[271.3,280.7,290.8],[431.1,440.4,450.6],[688.1,698.2,708]]:
      [[270.1,282.2,293.9],[514.6,525.6,538.5],[576,588.5,600.2],[699.8,712.7,724.4]];
    const lower=primary?{1:[271.3,281.1,291.2],3:[691.6,701.8,711.9]}:
      {1:[513.9,524.8,537.7],3:[699.4,710.7,723.6]};
    // Peak mean luminance in [t+1,t+5) near each quarter of the
    // opening. Above the rail the peaks shift independently of the
    // sliding panes below. The second donor row has its own offsets.
    const upper=primary?[[58.8,68.9,79.1],[270.9,280.7,291.2],[430.3,440.4,450.2],[686.9,697.1,707.6]]:
      [[270.5,281.4,294.3],[514.6,527.1,538.5],[576.4,587.3,600.2],[700.6,713.1,724.4]];
    const upperAlt=primary?{1:[270.9,281.1,291.2],3:[690.4,701.4,711.5]}:
      {1:[513.9,525.2,538.1],3:[699.4,710.7,724]};
    // Centre of each bright rail in the original 2048-wide school sheets,
    // expressed at width 800. Weight the rows within 1.9 units of the
    // initial scan by brightness above the median of the darkest three.
    const rails=primary?[21.51,22.36,22.43,22.08]:[31.72,31.76,31.72,31.53];
    const alternate=primary?{1:22.37,3:22.28}:{1:31.49,3:31.32};
    // Bright edge in the final eight native rows before the donor
    // sill through three rows beyond it, averaged across each opening.
    // The alternate course has a different crop and edge position.
    const sillRows=primary?[37.30,38.09,38.48,38.09]:[47.85,47.85,47.85,47.85];
    const alternateSills=primary?{1:38.37,3:38.37}:{1:46.04,3:47.21};
    const storey=h/4;
    for(let i=0;i<bays;i++){
      const a=i*unit,b=a+unit;
      for(let j=0;j<4;j++){
        const k=(i*3+j)%samples.length;
        const [x0,y0,x1,y1]=samples[k];
        const row=primary?38:44;
        // The lower-left donor contains foliage at the primary school
        // and sports netting at the middle school. Choose by donor index,
        // since the donor also changes with the storey.
        const clearBelow=k===1||k===3;
        const offset=(i+j)%3===1 && clearBelow?row:0;
        const [l,r,t,s]=apertures[k],bottom=j*storey,top=(j+1)*storey;
        const left=a+(l-x0)*unit/(x1-x0),right=a+(r-x0)*unit/(x1-x0);
        const head=top-storey*(t-y0)/(y1-y0),sill=top-storey*(s-y0)/(y1-y0);
        const front=.22,recess=primary?.109:.087;
        // Keep the surrounding photograph at its original scale and
        // inset just the glass. No coincident backing under the opening.
        panel(a,b,head,top,front,[x0,y0+offset,x1,t+offset]);
        panel(a,b,bottom,sill,front,[x0,s+offset,x1,y1+offset]);
        panel(a,left,sill,head,front,[x0,t+offset,l,s+offset]);
        panel(right,b,sill,head,front,[r,t+offset,x1,s+offset]);
        pane(left,right,sill,head,recess,[l,t+offset,r,s+offset]);
        for(const [u,px] of [[left,l],[right,r-1]])
          quad([at(u,sill,recess),at(u,sill,front),at(u,head,front),at(u,head,recess)],
            [px,t+offset,px+1,s+offset]);
        for(const [level,py,depth] of [[head,t,front],[sill,s-1,.293]])
          quad([at(left,level,recess),at(right,level,recess),at(right,level,depth),at(left,level,depth)],
            [l,py+offset,r,py+1+offset]);
        const ledge=detail?(offset?alternateSills[k]:sillRows[k])+offset:s+offset+.5;
        panel(left,right,sill-.054,sill,.293,[l,ledge-.5,r,ledge+.5]);
        if(detail){
          // Keep the horizontal sash registered with the selected photo
          // fragment, including its alternate row. Only its depth is inferred.
          const rail=offset?alternate[k]:rails[k];
          const y=top-storey*(rail-y0)/(y1-y0);
          // Both ends of the transom meet the solid reveals. Avoid two
          // coplanar end faces per opening, retaining the top and underside.
          panel(left,right,y-.038,y+.038,recess+.046,
            [l,rail+offset-.5,r,rail+offset+.5],recess,true);
          // One face per bar, stopping under the rail. Skip the central
          // pair of bays concealed behind the entrance projection.
          if(b<=mid-unit+.001 || a>=mid+unit-.001){
            // Pick up the elementary school's coloured head band at
            // rows 15/16 or 54. The white middle-school drip edge peaks
            // above the opening at 22, or 65 in the alternate crop.
            // Seat the folded nose above the existing reveal. No new glass.
            const stripe=primary?t+offset:offset?65:22;
            panel(left,right,head,head+.105,.258,[l,stripe-.5,r,stripe+.5],front);

            for(const px of (offset?upperAlt[k]:upper[k])){
              const u=a+(px-x0)*unit/(x1-x0);
              panel(u-.026,u+.026,y+.038,head,recess+.029,
                [px-.4,t+offset,px+.4,rail+offset-.4]);
            }
            for(const px of (offset?lower[k]:stiles[k])){
              const u=a+(px-x0)*unit/(x1-x0);
              panel(u-.031,u+.031,sill,y-.038,recess+.032,
                [px-.4,rail+offset+.5,px+.4,s+offset]);
            }
          }
          // Return just the exposed sill projection to the brickwork.
          const lip=(u,z)=>at(u,sill-.054,z);
          quad([lip(left,front),lip(right,front),lip(right,.293),lip(left,.293)],
            [l,s+offset,r,s+offset+1]);
          for(const [u,px] of [[left,l],[right,r-1]])
            quad([lip(u,front),lip(u,.293),at(u,sill,.293),at(u,sill,front)],
              [px,s+offset,px+1,s+offset+1]);
        }
      }
      // Sample masonry rather than stretching the flagpole or glazing
      // vertically. The narrowest left reveal is only 1/50 of a bay.
      if(i%2===0)panel(a,a+Math.min(.24,unit*(primary?.019:.15)),0,h,.37,
        primary?[304,19,309,54]:[491,19,499,54],.2);
    }
    // Projecting striped covers, split either side of the entry. The posts
    // and curved returns share the facade batch even when seen obliquely.
    const span=unit*1.2;
    for(let i=2;i<bays-2;i++){
      const a=i*unit,b=a+unit;
      if(a<mid+span && b>mid-span)continue;
      const sy=primary?137:141,sx=primary?526:533;
      const point=(u,t)=>at(u,storey+.28-.84*t*t,.45+3.4*t);
      const last=i===bays-3 || (b+unit>mid-span && b<=mid-span);
      const ribs=detail?(last?[a,b]:[a]):[];
      const post=primary?[301,132,303,151]:[290,25,292,44];
      // Carry the striped swatch back to the masonry. The former
      // 23 cm gap and open eaves were visible from the schoolyard.
      // Thickness and the return behind the posts are estimated.
      const back=u=>at(u,storey+.28,.22);
      quad([point(a,0),point(b,0),back(b),back(a)],[sx,sy,sx+156,sy+1]);
      for(const u of ribs)quad([at(u,storey+.19,.22),at(u,storey+.19,.45),point(u,0),back(u)],post);
      const lip=storey-.56;
      quad([at(a,lip-.09,3.85),at(b,lip-.09,3.85),point(b,1),point(a,1)],
        [sx,sy+20,sx+156,sy+21]);
      quad([at(a,lip-.09,3.66),at(b,lip-.09,3.66),
        at(b,lip-.09,3.85),at(a,lip-.09,3.85)],post);
      for(let k=0;k<5;k++){
        const s=k/5,t=(k+1)/5;
        quad([point(a,t),point(b,t),point(b,s),point(a,s)],[sx,sy+21*s,sx+156,sy+21*t]);
        // Inferred support depth. Share the joint at adjoining spans.
        for(const u of ribs){
          const under=v=>at(u,storey+.19-.84*v*v,.45+3.4*v);
          quad([under(s),under(t),point(u,t),point(u,s)],post);
        }
      }
      panel(a,a+.094,grade(a,3.76)-.08,lip-.09,3.76,post,3.66);
      // The last span of each run also needs a support on its open end.
      if(last)panel(b-.094,b,grade(b,3.76)-.08,lip-.09,3.76,post,3.66);
    }
    // Trace the two different canopy profiles on the 800-unit sheets.
    // Keep the source continuous over the curved face and surrounding
    // wall. Depth, underside and the steps below the crop are inferred.
    const [left,top,right,bottom]=primary?[303,10,417,158]:[305,1,442,179];
    const y=px=>(bottom-px)*(h+.18)/(bottom-top);
    const profile=i=>{
      const t=i/20,r=2*t-1,u=mid+span*r;
      // Middle school is photographed off axis. Its crest is
      // near x=355, to the left of the panel midpoint at x=373.5.
      const crown=primary?69+17*r*r:109+28*((left+(right-left)*t-355)/87)**2;
      return {u,x:left+(right-left)*t,crown,lip:crown+(primary?21:10)};
    };
    // Trace the entrance lights separately from the classroom donors.
    // Column centres and transoms are in the same 800-wide photo frame
    // as the arch. Depth is inferred. Stop above its highest segment.
    if(detail){
      const u=px=>mid-span+2*span*(px-left)/(right-left);
      // Separate the doorway below the arch from the high stair glazing.
      // The lit header and lower crossbar are only four source rows
      // apart at the elementary school. Depth and sections are inferred.
      const [start,end,lintel,rail]=primary?[309,408,134,138]:[327,411,153,159];
      for(const v of [lintel,rail]){
        const half=v===lintel?.055:.036;
        panel(u(start),u(end),y(v)-half,y(v)+half,.887,
          [start,v-.5,end,v+.5],.78);
      }
      for(const px of primary?[348,378]:[341,399]){
        const base=primary?143:174;
        panel(u(px)-.044,u(px)+.044,y(base),y(lintel)-.055,.861,
          [px-.5,lintel+1,px+.5,base],.78);
      }
      const mullions=primary?[324,335,346,376,387,398]:
        [331,345,359,373,387,401,415,422];
      const rails=primary?[26,37,45,53,64]:[34,47,68,77,91,104];
      const head=primary?16:13,foot=primary?68:108;
      if(primary)
        panel(u(357),u(364),y(foot),y(head),.925,[357,head,364,foot],.78);
      for(const x of mullions){
        const start=!primary && x===422?26:head;
        panel(u(x)-.035,u(x)+.035,y(foot),y(start),.855,[x-.5,start,x+.5,foot],.78);
      }
      for(const row of rails){
        // Break at the elementary school's brick pier. Leave the lower
        // crossbars behind the vertical caps, with closed top and bottom.
        for(const [l,r] of primary?[[312,357],[364,409]]:[[331,415]])
          panel(u(l),u(r),y(row)-.033,y(row)+.033,.828,[l,row-.5,r,row+.5],.78,true);
      }
    }
    const trim=primary?[301,132,303,151]:[290,25,292,44];
    const front=2.35;
    for(let i=0;i<20;i++){
      const a=profile(i),b=profile(i+1);
      const slice=(lo,hi,d)=>quad([at(a.u,y(lo[0]),d),at(b.u,y(lo[1]),d),
        at(b.u,y(hi[1]),d),at(a.u,y(hi[0]),d)],[a.x,hi[0],b.x,lo[0],hi[1],lo[1]]);
      const arch=[a.crown,b.crown],lip=[a.lip,b.lip];
      slice(arch,[top,top],.78);
      slice(lip,arch,front);
      slice([bottom,bottom],lip,.78);
      for(const edge of [arch,lip])
        quad([at(a.u,y(edge[0]),.78),at(b.u,y(edge[1]),.78),
          at(b.u,y(edge[1]),front),at(a.u,y(edge[0]),front)],trim);
    }
    for(const i of [0,20]){
      const {u,lip,crown}=profile(i);
      quad([at(u,y(lip),.78),at(u,y(lip),front),at(u,y(crown),front),at(u,y(crown),.78)],trim);
      panel(u+(i?-.22:0),u+(i?0:.22),Math.min(-.05,grade(u,front)-.06),y(lip),front,trim,front-.22);
      quad([at(u,0,.21),at(u,0,.78),at(u,h+.18,.78),at(u,h+.18,.21)],trim);
    }
    const drop=-grade(mid,front);
    if(drop>.1){
      const n=Math.ceil(drop/.16),rise=drop/n;
      for(let j=0;j<n;j++){
        const depth=front+.33*j;
        panel(mid-span,mid+span,j===n-1?-drop-.5:-(j+1)*rise,-j*rise,
          depth,primary?[149,137,154,142]:[273,133,277,138],j?depth-.33:.77);
      }
    }
    panel(mid-span,mid+span,h-.05,h+(primary?.82:2.6),.81,
      primary?[3,127,157,156]:[2,106,148,154],-1.6);
    if(primary){
      // Use the visible sign between the two posts. Its left end is
      // already occluded in the source. Do not reconstruct hidden text.
      panel(mid-span,mid+span,y(127),y(113),front+.02,[300,113,417,127],front-.13);
      for(const side of [-1,1]){
        const u=mid+side*span;
        panel(u-.075,u+.075,y(157),y(113),front+.052,
          side<0?[294,112,297,154]:[419,112,422,154],front-.09);
      }
    }
  }
  function daehak({panel,pane=panel,quad,at,width:w,detail}){
    // UV swatches are perspective-corrected fragments of the same two units.
    // Skip foreground trees, passers-by and cars. All repeated bays are estimates.
    const tile=(n,l=0,t=0,r=1,b=1)=>{
      const x=n%4*200,y=Math.floor(n/4)*200;
      return [x+2+196*l,y+2+196*t,x+2+196*r,y+2+196*b];
    };
    const split=w*.54;
    for(let f=0;f<3;f++){
      const y=4+3.2*f;
      for(let j=0;j<3;j++){
        const a=split*j/3,b=split*(j+1)/3;
        // Window in tile 0 ends at x=161, y=125 on the 800 px sheet.
        // The left edge is cropped. Stop at that edge instead of adding
        // another jamb. The projected sill and upper lip are estimates.
        const end=a+(b-a)*(161-12.584)/183.456;
        const sill=y+3.2*(162.72-125)/151.9;
        const stone=detail?.18:.105;
        if(detail){
          // Split the photographed stone at the window edges (rows
          // 59 and 125). Keep the glass above the fallback's 10 cm
          // sill. Estimated relief is entirely outside the original wall.
          const [l,t,r,s]=tile(0,.054,.045,.99,.82);
          const head=y+3.2*(s-59)/(s-t);
          // The joint above the cafe drops from row 43 to 46.
          stoneCourses(at,quad,a,b,head,y+3.2,stone,[l,t,r,59],[[43,46]]);
          // Two vertical stone joints under the cafe window. Both
          // troughs recur above the glass within two reference pixels.
          // Keep the 6 mm grooves in the stone and out of the sill.
          const edge=(px,d)=>[at(a+(b-a)*(px-l)/(r-l),y,d),
            at(a+(b-a)*(px-l)/(r-l),sill,d)];
          let start=l,prev=edge(l,stone);
          const course=(px,d)=>{
            const next=edge(px,d);
            quad([prev[0],next[0],next[1],prev[1]],[start,125,px,s]);
            start=px;prev=next;
          };
          for(const px of [116,164]){
            course(px-.7,stone);
            course(px,stone-.006);
            course(px+.7,stone);
          }
          course(r,stone);
          panel(end,b,sill,head,stone,[161,59,r,125]);
          pane(a,end,sill,head,.105,[l,59,161,125]);
          // The dark gasket at x=155 is followed by a bright upright
          // through x=161. Project only the photographed right edge.
          const bead=a+(end-a)*(155-l)/(161-l);
          panel(bead,end,sill+.018,head,.151,[155,60,161,124],.105,true);
          for(const [u,px] of [[a,l],[end,161]])
            quad([at(u,sill,.105),at(u,sill,stone),at(u,head,stone),at(u,head,.105)],
              [px,59,px+1,125]);
          if(j===0)quad([at(a,y,0),at(a,y,.105),at(a,y+3.2,.105),at(a,y+3.2,0)],[l,t,l+2,s]);
          if(j===0)for(const [lo,hi] of [[y,sill],[head,y+3.2]])
            quad([at(a,lo,.105),at(a,lo,stone),at(a,hi,stone),at(a,hi,.105)],[l,t,l+2,s]);
          if(f!==1){
            const edge=f===0?y:y+3.2;
            quad([at(a,edge,.02),at(b,edge,.02),at(b,edge,stone),at(a,edge,stone)],[l,t,r,t+2]);
          }
        }else panel(a,b,y,y+3.2,.105,tile(0,.054,.045,.99,.82));
        panel(a,end,sill-.065,sill+.018,.218,[14,122,160,125],.105);
        panel(a,end,y+2.183,y+2.244,stone+.054,[14,56,160,60],.105);
        // Aluminium meeting stile at x=47. Keep the lower privacy
        // sheet at the last bay in front of this frame.
        const u=px=>a+(b-a)*(px-12.584)/183.456;
        const v=px=>y+3.2*(162.72-px)/151.9;
        if(detail){
          // The shadow at column 43 and bright bead at 50 belong to
          // the same overlap. The right sash head is three rows lower.
          // Keep each horizontal strip on its own side of the overlap.
          panel(u(43),u(51),sill+.018,y+2.183,.15,[43,59,51,124],.105,true);
          for(const [l,r,t] of [[12.584,43,59],[51,155,62]]){
            panel(u(l),u(r),v(t+3),v(t),.143,[l,t,r,t+3],.105,true);
            panel(u(l),u(r),sill+.018,v(119),.143,[l,119,r,124],.105,true);
          }
        }else panel(u(47)-.036,u(47)+.036,sill+.018,y+2.183,.15,[45,62,49,121],.105);
        if(f===0 && j===2)panel(a+.98,b-1.06,y+.82,y+2.09,.162,tile(6));
      }
      const unit=(w-split)/3;
      for(let j=0;j<3;j++){
        const a=split+j*unit;
        const d=j===1?.43:.12;
        // Two different photographed opening widths and sill heights.
        const [l,r,bottom,offset]=j===1?[261,378,151,202]:[437,525,183,402];
        const u=px=>a+unit*(px-offset)/196;
        const h=y+3.2*(198-bottom)/196;
        // The two bays have different dark metal jambs. Sample their
        // own edges, continuing the sill up both sides of the opening.
        const top=j===1?55:73,head=y+3.2*(198-top)/196;
        if(detail){
          // Preserve the UV phase around an actual opening. Even the
          // shallower end bays keep their glass ahead of the base wall.
          const start=offset,end=offset+196,glass=d-.084;
          panel(a,a+unit,head,y+3.2,d,[start,2,end,top]);
          panel(a,a+unit,y,h,d,[start,bottom,end,198]);
          // Horizontal stone joints measured separately on the two
          // piers. Re-use the donor UVs without painting over the pane.
          // The 8 mm V cut and the repeated floors are estimates.
          const pier=(left,right,lines)=>{
            const line=(py,dz)=>[at(u(left),y+3.2*(198-py)/196,d+dz),
              at(u(right),y+3.2*(198-py)/196,d+dz)];
            let prev=top,edge=line(top,0);
            const run=(py,dz)=>{
              const next=line(py,dz);
              quad([next[0],next[1],edge[1],edge[0]],[left,prev,right,py]);
              edge=next;
              prev=py;
            };
            for(const py of lines){
              run(py-.85,0);
              run(py,-.008);
              run(py+.85,0);
            }
            run(bottom,0);
          };
          pier(start,l,j===1?[84,116,148]:[107,144,181]);
          pier(r,end,j===1?[88,120]:[75,113,150]);
          pane(u(l),u(r),h,head,glass,[l,top,r,bottom]);
          for(const px of [l,r])
            quad([at(u(px),h,glass),at(u(px),h,d),at(u(px),head,d),at(u(px),head,glass)],
              [px-1,top,px+1,bottom]);
          for(const [height,py] of [[h,bottom],[head,top]])
            quad([at(u(l),height,glass),at(u(r),height,glass),at(u(r),height,d),at(u(l),height,d)],
              [l,py-1,r,py+1]);
          // Only the centre stack projects beyond its neighbours.
          if(j===1)for(const px of [start,end])
            quad([at(u(px),y,.12),at(u(px),y,d),at(u(px),y+3.2,d),at(u(px),y+3.2,.12)],
              [start+18,2,start+39,198]);
          if(j===2)quad([at(a+unit,y,.02),at(a+unit,y,d),at(a+unit,y+3.2,d),at(a+unit,y+3.2,.02)],
            [end-2,2,end,198]);
          if(f!==1){
            const edge=f===0?y:y+3.2;
            quad([at(a,edge,.02),at(a+unit,edge,.02),at(a+unit,edge,d),at(a,edge,d)],
              [start,2,end,4]);
          }
          // Inner aluminium tracks on the right-hand units. Bright
          // glass starts at rows 64/85 and ends at 139/171 in the two
          // crops (columns 317..335 and 484..510). Split at each stile.
          // A narrow angled return beside each dark sash. The bright
          // centre strip is at columns 299..303, bounded by 294 and
          // 308. The side donor has two ridges at 459 and 471. Stop
          // inside the transoms. The bevel depth and repeats are inferred.
          const [x0,x1,t,b]=j===1?[294,308,65,139]:[457,473,89,173];
          const lo=y+3.2*(198-b)/196,hi=y+3.2*(198-t)/196;
          const bevel=(px,h,z)=>at(u(px),h,glass+z);
          quad([bevel(x0,lo,.008),bevel(x1,lo,.062),
                bevel(x1,hi,.062),bevel(x0,hi,.008)],[x0,t,x1,b]);
          for(const v of [lo,hi])
            quad([bevel(x0,v,0),bevel(x1,v,0),bevel(x1,v,.062),bevel(x0,v,.008)],
              [x0,t,x1,t+1]);
          quad([bevel(x0,lo,0),bevel(x0,lo,.008),
                bevel(x0,hi,.008),bevel(x0,hi,0)],[x0,t,x0+1,b]);
          const stiles=j===1?[310,343]:[475];
          for(const px of stiles)
            panel(u(px-2),u(px+2),h+.025,head,d-.018,[px-2,top,px+2,bottom-2],glass);
          const cuts=[l+2,...stiles,r-2];
          // Slim bright strip at column 275, rows 65..125. End above
          // the two light objects on the sill, whose depth is unknown.
          if(j===1){
            const atLine=(px,py,z)=>at(u(px),y+3.2*(198-py)/196,glass+z);
            for(const [p,q,s,t] of [[274,275,.001,.015],[275,277,.015,.001]])
              quad([atLine(p,128,s),atLine(q,128,t),atLine(q,65,t),atLine(p,65,s)],
                [p,65,q,128]);
          }
          for(let k=1;k<cuts.length;k++){
            const x0=cuts[k-1]+2,x1=cuts[k]-2;
            for(const py of j===1?[62,143]:[82,179]){
              const cy=y+3.2*(198-py)/196;
              panel(u(x0),u(x1),cy-.022,cy+.022,d-.032,
                [x0,py-1,x1,py+1],glass,true);
            }
          }
        }else panel(a,a+unit,y,y+3.2,d,j===1?tile(1):tile(2),.02);
        for(const px of [l+2,r-2])
          panel(u(px)-.039,u(px)+.039,h+.025,head,d+.057,[px-2,top,px+2,bottom-3],d);
        panel(u(l),u(r),head,head+.058,d+.074,[l,top-2,r,top+2],d);
        panel(u(l),u(r),h-.07,h+.025,d+.128,[l,bottom-3,r,bottom],d);
      }
    }
    for(let j=0;j<6;j++)panel(j*w/6,(j+1)*w/6,13.6,14.4,.08,tile(4));
    panel(split-.14,split+.14,4,14.4,.26,tile(4,.1,.2,.22,.96),0);
    // Return the projecting sign to the stone pier. Previously both
    // the bracket gap and the space behind the back face were open.
    for(const y of [2.76,4.93])
      panel(w*.522,w*.54,y,y+.076,.37,tile(4,.08,.4,.24,.47),.035);
    panel(w*.514,w*.533,2.52,5.25,.49,tile(5),.33);
    panel(w*.519,w*.535,1.9,2.25,.16,tile(7),.04);
    // Tile 3 contains a wide foreground occlusion across x=668..697.
    // Keep the two visible panes, omit the obstruction on both units,
    // and use an estimated aluminium meeting stile between them.
    for(const [a,b] of [[.57,.67],[.83,.895]]){
      const l=a*w,r=b*w,mid=l+(r-l)*.377;
      pane(l,mid-.035,.28,2.64,.012,[603,2,665,198]);
      // In the clear right strip, the upper gasket trough is at 782,
      // the lower one at 783. Bright frame starts at 789 and continues
      // to 795. Keep its reflection out of the glazing layer.
      const edge=detail?mid+.035+(r-mid-.035)*(782.5-699)/98:r;
      pane(mid+.035,edge,.28,2.64,.012,[699,2,detail?782.5:797,198]);
      if(detail){
        const bead=mid+.035+(r-mid-.035)*90/98;
        panel(edge,bead,.28,2.64,.054,[782.5,2,789,198],.012,true);
        panel(bead,r,.28,2.64,.094,[789,2,797,198],.012,true);
        // Bridge each depth change once, avoiding coplanar side faces.
        for(const [x,back,front,px] of [[edge,.012,.054,782],[bead,.054,.094,789],[r,.012,.094,796]])
          quad([at(x,.28,back),at(x,.28,front),at(x,2.64,front),at(x,2.64,back)],
            [px,2,px+1,198]);
      }
      panel(mid-.035,mid+.035,.28,2.64,.103,[783,3,788,190],.012);
      panel(l,r,.246,.31,.124,[701,190,778,196],.012);
      // Both unobstructed strips have their dark line at row 139.
      // Return each half to the glass without passing through the stile.
      const rail=2.64-(2.64-.28)*(139-2)/196;
      panel(l,mid-.035,rail-.026,rail+.026,.086,[603,137,665,141],.012,true);
      panel(mid+.035,edge,rail-.026,rail+.026,.086,[699,137,797,141],.012,true);
    }
  }
  const specs=[
    ["9bfacb73-8d92-4d0e-8243-5a5785a61205","daehak",3,2,14.4,512,daehak],
    [481320999,"office",14,13,29.8,640,office],
    [585935651,"law",8,7,24,680,law],
    [1295345289,"primary",0,3,14.4,422,c=>school(c,true)],
    [663389323,"middle",3,2,14.4,462,c=>school(c,false)]
  ];
  async function build(K){
    const T=K.T,loader=new T.TextureLoader();
    return Promise.all(specs.map(async ([id,name,i,j,height,pixels,paint])=>{
      const B=K.buildings.find(b=>b.b.osm===id);
      if(!B)return false;
      let map;
      try{map=await loader.loadAsync("content/districts/photos/"+name+".webp");}
      catch{return false;} // Keep the underlying facade on network failure.
      map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=Math.min(8,K.renderer.capabilities.getMaxAnisotropy());
      const pos=[],uv=[],idx=[],glassStarts=[];
      function wall(a,b,draw){
        const width=Math.hypot(b[0]-a[0],b[1]-a[1]);
        const tx=(b[0]-a[0])/width,tz=(b[1]-a[1])/width;
        const at=(u,y,d)=>[a[0]+u*tx-d*tz,B.top-height+y,a[1]+u*tz+d*tx];
        function quad(points,[l,t,r,bottom,rightTop=t,rightBottom=bottom]){
          const n=pos.length/3,v=y=>1-y*map.image.width/(800*pixels);
          for(const point of points)pos.push(...point);
          uv.push(l/800,v(bottom),r/800,v(rightBottom),r/800,v(rightTop),l/800,v(t));
          idx.push(n,n+1,n+2,n,n+2,n+3);
        }
        function panel(l,r,y0,y1,d,src,back,openEnds=false){
          const plane=z=>[at(l,y0,z),at(r,y0,z),at(r,y1,z),at(l,y1,z)];
          const p=plane(d);
          quad(p,src);
          if(back==null)return;
          const q=plane(back),[x,y]=src;
          for(let k=0;k<4;k+=openEnds?2:1){
            const next=(k+1)%4;
            quad([q[k],q[next],p[next],p[k]],[x,y,x+2,y+2]);
          }
        }
        const grade=(u,d)=>{
          const [x,y,z]=at(u,0,d);
          return K.hAt(x,z)-y;
        };
        // Each quad owns four vertices. Tag only the photographed pane,
        // never the frame, return, or a whole mixed brick/glass crop.
        function pane(...args){
          if(K.tier==="high")glassStarts.push(pos.length/3);
          panel(...args);
        }
        draw({panel,pane,quad,at,grade,width,height,detail:K.tier==="high"});
      }
      wall(B.p[i],B.p[j],paint);
      if(name==="office"){
        wall(B.p[0],B.p[15],wing);
        wall(B.p[12],B.p[11],wing);
      }
      if(name==="law")wall(B.p[7],B.p[6],extension);
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
      geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      geo.setIndex(idx);geo.computeVertexNormals();
      // Lift the exposure of the backlit office. Keep cast shadows and scene lighting.
      const gain=name==="office"?1.95:1.16;
      const params={map,side:T.DoubleSide,color:new T.Color().setScalar(gain)};
      const material=K.tier==="low" ? new T.MeshLambertMaterial(params) :
        new T.MeshStandardMaterial({...params,roughness:.78,metalness:0});
      if(glassStarts.length){
        const mask=new Uint8Array(pos.length/3);
        // Distances to the left, sill, right and head of each opening in mm.
        // The donor UV can repeat or be skewed, so use the actual wall axes.
        const edges=new Uint16Array(mask.length*4);
        for(const start of glassStarts){
          mask.fill(1,start,start+4);
          const k=start*3;
          const w=Math.round(1000*Math.hypot(pos[k+3]-pos[k],pos[k+5]-pos[k+2]));
          const h=Math.round(1000*(pos[k+7]-pos[k+1]));
          edges.set([0,0,w,h, w,0,0,h, w,h,0,0, 0,h,w,0],start*4);
        }
        geo.setAttribute("photoGlass",new T.BufferAttribute(mask,1));
        geo.setAttribute("photoEdges",new T.BufferAttribute(edges,4));
        material.customProgramCacheKey=()=>"district-photo-glass-v2";
        material.onBeforeRender=(_renderer,_scene,camera)=>K.refreshDistrictProbe?.(camera);
        material.onBeforeCompile=s=>{
          const vary="varying float photoPane; varying vec4 edgeMM;\n";
          s.vertexShader="attribute float photoGlass; attribute vec4 photoEdges;\n"+vary+
            s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nphotoPane=photoGlass; edgeMM=photoEdges;");
          // The source already contains some reflected light. Blend in
          // a partial view-dependent sky and local skyline on glass only.
          s.fragmentShader=vary+s.fragmentShader.replace(
            "#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
              // Estimated frame shelter and deposits above the sill. Fade
              // narrow bands when the pixel footprint exceeds their width.
              vec4 footprint=fwidth(edgeMM);
              vec4 border=(1.-smoothstep(vec4(0.),vec4(76.,54.,76.,165.),edgeMM))
                         *(1.-smoothstep(vec4(32.),vec4(130.),footprint))*photoPane;
              float shelter=max(.29*border.w,.21*max(border.x,border.z));
              diffuseColor.rgb*=1.-shelter;
              float paneMask=.55*photoPane*(1.-shelter-.36*border.y);
              roughnessFactor=mix(roughnessFactor,.26+.18*border.y,photoPane);`);
          K.glazeDistrictWall?.(s);
        };
      }
      const mesh=new T.Mesh(geo,material);
      mesh.name="district-photo-"+name;
      mesh.receiveShadow=true;mesh.castShadow=true;
      K.scene.add(mesh);
      return true;
    }));
  }
  window.KaistDistrictPhotos=Object.assign(build,{count:specs.length});
})();
