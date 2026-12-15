// 一篙入秋 | 易拓 AI · 2026
// AI 辅助生成。全画面由局部坐标内的笔触与分层纹理绘制，时间单位为秒。
// stage 0 远山 / 1 松峰 / 2 江水 / 3 归舟。循环 24 秒。
export function createRiver(makeCanvas, width, height, seed=2046) {
  const W=1080,H=1920,T=Math.PI*2,S=Math.max(width/W,height/H),D=Math.max(.5,Math.min(2,S));
  const sin=Math.sin,cos=Math.cos,abs=Math.abs,floor=Math.floor,min=Math.min,max=Math.max;
  const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
  let state=seed>>>0;
  function r(a=0,b=1){state=(Math.imul(state,1664525)+1013904223)>>>0;return a+(b-a)*state/4294967296}
  const pick=a=>a[floor(r(0,a.length))],noise=Float32Array.from({length:65536},()=>r(-1,1));
  function n(x,y){
    let i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j),a=(j&255)<<8,b=((j+1)&255)<<8;
    return mix(mix(noise[a+(i&255)],noise[a+((i+1)&255)],u),mix(noise[b+(i&255)],noise[b+((i+1)&255)],u),v);
  }
  function sheet(x,y,w,h,d=D){
    let a=makeCanvas(Math.ceil(w*d),Math.ceil(h*d)),c=a.getContext('2d'),sx=a.width/w,sy=a.height/h;
    c.setTransform(sx,0,0,sy,-x*sx,-y*sy);c.lineJoin='round';c.lineCap='round';return {a,c,x,y,w,h,sx,sy};
  }
  function show(c,o,x=0,y=0){c.drawImage(o.a,o.x+x,o.y+y,o.w,o.h)}
  function raster(o,fn){
    let w=o.a.width,h=o.a.height,p=o.c.createImageData(w,h),d=p.data;
    for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4)fn(o.x+(i+.5)/o.sx,o.y+(j+.5)/o.sy,d,k);
    o.c.putImageData(p,0,0);
  }
  function path(c,p,f,l,w=1){
    c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(f){c.closePath();c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke()}
  }
  function curve(c,p,k,w=1){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.strokeStyle=k;c.lineWidth=w;c.stroke()}
  function oval(c,x,y,a,b,k,q=0){c.beginPath();c.ellipse(x,y,a,b,q,0,T);c.fillStyle=k;c.fill()}
  function stops(g,p){for(let i=0;i<p.length;i++)g.addColorStop(p[i][0],p[i][1]);return g}
  const grad=(c,y,h,p)=>stops(c.createLinearGradient(0,y,0,h),p);
  function wash(c,x,y,w,h,k){
    c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function dash(c,x,y,w,h,k){
    path(c,[x,y,x+w*.22,y-h*.55,x+w*.59,y-h,x+w,y-h*.17,x+w*.68,y+h*.2,x+w*.29,y+h*.48],k);
  }
  const paper=sheet(0,0,W,H,min(1.35,D));
  raster(paper,(x,y,d,i)=>{
    let v=r(-1,1)+.38*n(x*.19,y*.32)+.41*n(x*.033,y*.052)+.28*n(x*.009,y*.013);
    d[i]=v>0?255:79;d[i+1]=v>0?245:54;d[i+2]=v>0?210:31;d[i+3]=abs(v)*(v>0?18:15);
  });
  for(let i=0;i<11500;i++){
    let x=r(0,W),y=r(0,H),q=r(-3.14,3.14),l=r(2,12),u=cos(q)*l,v=sin(q)*l*.69;
    curve(paper.c,[x,y,x+u*.26,y+v*.42,x+u*.72+.6,y+v*.61,x+u,y+v],pick(['#71492917','#fcf2cb36','#6a502615']),r(.2,.75));
  }
  const sky=sheet(0,0,W,H),sunX=762,sunY=354,sunR=109;
  {
    let c=sky.c;c.fillStyle=grad(c,0,H,[[0,'#e7d5b1'],[.17,'#f7e7c7'],[.39,'#f8e8c8'],[.55,'#f4e2bf'],[.76,'#d5d4ae'],[1,'#88a99c']]);c.fillRect(0,0,W,H);
    wash(c,734,471,678,638,'#fff7dcce');wash(c,104,447,430,600,'#a6b4a42b');wash(c,sunX,sunY,230,216,'#ffb75d38');
    for(let i=0;i<135;i++)wash(c,r(-120,1200),r(-80,870),r(45,310),r(12,98),pick(['#b07f4310','#fff8df25','#acb69e14']));
    let p=[];for(let j=0;j<240;j++){let a=T*j/240,q=sunR+.65*n(cos(a)*18,sin(a)*18)+r(-.19,.19);p.push(sunX+q*cos(a),sunY+q*sin(a))}
    path(c,p,grad(c,245,463,[[0,'#c92c22'],[.52,'#e63c22'],[1,'#f37337']]));
    c.save();c.clip();
    for(let i=0;i<3200;i++){let x=r(650,874),y=r(242,466);oval(c,x,y,r(.2,1.7),r(.18,.9),pick(['#ffd2772b','#9f24101a','#ff98652c']))}
    for(let i=0;i<38;i++)dash(c,r(627,880),r(340,470),r(6,79),r(.3,1.6),'#ffbc732e');
    c.restore();
    for(let j=0;j<24;j++){
      let x=r(-275,972),y=r(118,607),w=r(150,615),h=r(1,8);
      if(y<376&&x<870&&x+w>645)continue;
      for(let i=0;i<4;i++)dash(c,x+r(-44,57),y+r(-8,8),w*r(.48,1.2),h*r(.25,1),pick(['#fff4d64d','#d5b77e24','#fff7db73']));
    }
    for(let i=0;i<13;i++)dash(c,536+r(-87,172),418+r(-9,26),r(118,390),r(.5,4),pick(['#ffebc6a6','#f8dab088','#fff3da9c']));
  }
  function pine(c,x,y,h,k,lit){
    let lean=r(-.34,.34),bend=r(-.1,.1),X=t=>x+h*(lean*t+bend*sin(t*4.2)),Y=t=>y-h*t;
    let trunk=[];for(let i=0;i<=8;i++)trunk.push(X(i/8),Y(i/8));
    for(let i=8;i>=0;i--)trunk.push(X(i/8)+h*(.006+.052*(1-i/8)),Y(i/8));
    path(c,trunk,k);let count=h>38?11:7;
    for(let i=0;i<count;i++){
      let v=.23+.71*i/count+r(-.04,.04),side=(i%2?1:-1),u=X(v),b=Y(v),l=h*(1.18-v)*r(.23,.53)*side;
      let a=u+l,j=b-h*r(.015,.112);
      path(c,[u,b,u+l*.62,b+h*.019,a,j,u+l*.64,b-h*.017,u,b-h*.034],k);
      let m=h*r(.075,.147)*(1.32-v*.54),p=[];
      for(let t=0;t<=11;t++){let z=t/11;p.push(a+(z-.5)*m*2.45,j-m*(.1+sin(z*3.14)*r(.34,.99)))}
      for(let t=8;t>=0;t--)p.push(a+(t/8-.5)*m*2.45,j+m*r(-.13,.22));path(c,p,k);
      if(h>27){for(let j2=0;j2<5;j2++)oval(c,a+r(-m,m),j-r(.1,.65)*m,m*r(.1,.46),m*r(.06,.2),j2===1?lit:k,r(-.46,.46))}
    }
    path(c,[X(.91)-h*.08,Y(.92),X(1.03),Y(1.04),X(.97)+h*.119,Y(.91)],k);
    if(h>48)path(c,[x+h*.023,y,X(.34)+h*.018,Y(.34),X(.73),Y(.73)],null,lit,.8);
  }
  const world=[];
  function add(o,m,b=0,ref=0){o.m=m;o.b=b;o.ref=ref;o.phase=r(0,T);world.push(o);return o}
  function ridge(P,b,p,s,f,m,lean,ref){
    let L=P[0],R=P[P.length-2],top=b,j=2,z=r(0,220),q=r(0,220);
    for(let i=1;i<P.length;i+=2)top=min(top,P[i]);
    let y0=floor(top-2.1*s-38),o=sheet(L,y0,R-L,b-y0+3),c=o.c,hh=new Float32Array(R-L+1),outline=[];
    for(let x=L;x<=R;x++){
      while(j<P.length-2&&x>P[j])j+=2;
      let u=(x-P[j-2])/(P[j]-P[j-2]),y=mix(P[j-1],P[j+1],u);
      let a=16*n(x/49,z)+9*n(x/17,z+2)+4.3*n(x/6,z+3)+2*n(x/2.3,z+4)+r(-.8,.8);
      hh[x-L]=min(b,y+a*sat((b-y)/42)*(s?1:.7));outline.push(x,hh[x-L]);
    }
    let at=x=>hh[max(0,min(R-L,floor(x-L)))],rgb=p.map(k=>[parseInt(k.slice(1,3),16),parseInt(k.slice(3,5),16),parseInt(k.slice(5,7),16)]);
    raster(o,(x,y,d,i)=>{
      let h=at(x);if(y<h||y>b+1)return;
      let v=y-top,u=x+lean*.18*v+27*n(x/89+q,y/151)+7*n(x/23,y/47+z)+2*n(x/7+z,y/17);
      let w=n(u/94+z,y/195),a=n(u/34,y/107+q),e=n(u/12+z,y/58),cr=n(u/4.4,y/23+z);
      let side=max(-1,min(1,(at(x+21)-at(x-21))/58))*lean;
      let t=sat(.47+.21*side+.31*w+.225*a+.139*e+.065*cr+.038*n(x/3,y/4)+.065*(1-v/(b-top)));
      t=.74*t+.26*floor(t*8)/8;let j=t<.55?0:1,k=j?((t-.55)/.45):t/.55;
      for(let u2=0;u2<3;u2++)d[i+u2]=mix(rgb[j][u2],rgb[j+1][u2],k);
      d[i+3]=255;
    });
    c.save();path(c,outline.concat([R,b+1,L,b+1]),'#00000001');c.clip();
    let count=(R-L)*(b-top)/(s?940:1900);
    for(let i=0;i<count;i++){
      let x=r(L,R),y=at(x)+r()**1.65*(b-at(x)),l=r(22,166)*(s?1:.7),w=r(3,33),g=r(-.32,.3)-lean*.22;
      let a=[],back=[],k=pick([p[0]+'35',p[0]+'28',p[2]+'37',p[1]+'31',p[3]+'29']),off=r(0,90);
      for(let j2=0;j2<=7;j2++){
        let t=j2/7,u=x+l*t*g+13*n(t*2.6+off,z)+r(-2,2),v=y+t*l;
        a.push(u,v);back.unshift(u+w*(1-t)*r(.28,1.35),v+r(-5,5));
      }
      path(c,a.concat(back),k);
      for(let t=0;t<3;t++){
        let a2=[],dx=r(-2,w*.9),end=floor(r(3,9));
        for(let j2=0;j2<end;j2++)a2.push(a[2*j2]+dx*(1-j2/9)+r(-1,1),a[2*j2+1]+r(-1,1));
        path(c,a2,null,pick([p[0]+'68',p[0]+'46',p[2]+'6a',p[3]+'66']),r(.32,1.64));
      }
    }
    for(let i=0;i<(R-L)*.62;i++){
      let x=r(L,R),y=at(x)+r()**1.7*(b-at(x)),k=pick([p[0]+'8a',p[0]+'62',p[2]+'78',p[3]+'62']);
      for(let j2=0;j2<r(2,7);j2++){let u=r(-15,15);oval(c,x+u,y+u*.26+r(-5,5),r(.5,3.9),r(.35,1.7),k,r(-.6,.15))}
    }
    c.restore();path(c,outline,null,p[0]+'a6',s?1.18:.62);
    if(s>0){
      for(let x=L+4;x<R-3;){
        let y=at(x),h=s*r(.22,1.05)*(.86+.28*n(x/47,z));
        if(y<b-8&&r()<.76)pine(c,x,y+2,h,p[0],p[2]+'a3');
        if(r()<.36&&y<b-35)pine(c,x+r(-8,8),y+r(12,37),h*.73,p[0]+'d6',p[2]+'99');
        x+=r(2.6,6.5)+s*r(.02,.27);
      }
    }
    c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=f;
    c.fillStyle=grad(c,top,b,[[0,'#f5e7ca00'],[.32,'#f5e7ca0b'],[.64,'#efe4ca66'],[.85,'#f1e6cbbb'],[1,'#f5e6c7ff']]);
    c.fillRect(L,y0,R-L,b-y0+2);c.restore();return add(o,m,b,ref);
  }
  function mist(y,h,opacity,m,slope){
    let o=sheet(-95,y-h,1270,2*h,min(.68,D)),z=r(0,160);
    raster(o,(x,Y,d,i)=>{
      let v=(Y-y-(x-540)*slope)/h,w=n(x/209+z,Y/55),b=n(x/78,Y/24+z),e=n(x/37+z,Y/9);
      let a=sat(1-abs(v+.28*w+.115*b+.04*e)*1.34);
      d[i]=249;d[i+1]=239;d[i+2]=213;d[i+3]=255*opacity*a*a*(.82+.15*w+.12*b);
    });add(o,m);
  }
  ridge([-64,568,54,492,113,515,216,438,287,454,369,394,410,430,467,524,526,493,583,565,644,526,716,590,799,548,849,564,917,477,976,451,1029,400,1144,453],1019,['#a8afa0','#bbc1ac','#dfd6b9','#e5c997'],0,.97,1.5,1,.12);
  ridge([-64,641,45,579,129,622,216,530,295,563,337,510,378,539,428,616,496,580,530,628,577,612,641,711,696,692,741,734,800,637,853,609,891,550,943,573,979,521,1044,493,1144,575],1052,['#819d98','#a1b4a6','#d0cfad','#e4c68f'],0,.95,2.5,1,.2);
  const quiet=world.length;
  ridge([-64,702,60,595,124,616,188,549,250,602,301,570,355,508,397,524,419,469,449,458,472,491,487,556,523,582,542,647,573,636,599,685,616,768,647,790,686,869,731,833,765,760,804,785,847,698,902,663,955,694,1014,633,1144,659],1062,['#456c72','#709395','#a6b7a1','#dfbe80'],10,.94,4,1,.28);
  mist(790,153,.49,9,-.105);
  ridge([-64,497,-6,466,32,480,64,428,90,438,112,390,140,380,157,326,180,311,207,320,219,355,235,340,251,393,269,479,298,500,317,544,346,536,366,595,377,636,404,620,424,662,437,738,461,755,487,805,517,824,541,910,579,930,611,1018,646,1081],1081,['#123948','#25646b','#79a18b','#e0b56d'],22,.92,6.5,1,.38);
  ridge([604,1098,649,1030,681,1010,706,959,733,905,753,852,778,828,803,754,822,734,841,686,857,708,877,691,899,611,918,628,937,577,958,568,979,598,995,655,1028,684,1058,646,1095,612,1144,634],1098,['#173f50','#2d686c','#8bab8c','#e3b775'],19,.85,7,-1,.38);
  mist(901,178,.86,13,.068);
  ridge([-64,716,-12,692,30,737,68,747,105,786,139,824,165,820,196,853,227,835,258,768,285,743,308,765,325,816,355,842,390,915,422,940,460,1015,501,1034,541,1088,603,1124],1124,['#123b44','#286469','#68947e','#d4aa66'],31,.67,10,1,.51);
  let east=ridge([635,1160,687,1139,723,1112,765,1092,802,1068,832,1057,860,1044,893,996,925,980,945,939,970,952,993,917,1028,854,1063,827,1092,856,1144,830],1160,['#102f3d','#21575d','#5c907d','#ddaf6a'],35,.42,12,-1,.62);
  function house(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);path(c,[-19,0,-19,-17,8,-21,20,-14,20,0],'#efe0b5','#655d44',.65);
    path(c,[8,-21,20,-13,20,0,8,0],'#b6ac88');path(c,[-25,-14,-19,-18,-12,-27,12,-29,18,-21,27,-16,12,-17,-9,-15],'#142f35');
    path(c,[-25,-14,-8,-15,12,-17,27,-16],null,'#b69b62',1.3);path(c,[-14,-27,12,-29,17,-32],null,'#202e30',1.5);
    c.fillStyle='#374544';c.fillRect(-14,-11,5,6);c.fillRect(0,-12,5,12);c.fillStyle='#a24828';c.fillRect(11,-9,3,6);c.restore();
  }
  for(let [x,y,s] of [[865,1077,.64],[903,1083,.78],[833,1096,.8],[875,1103,1.04],[927,1107,.88],[805,1117,.63]])house(east.c,x,y,s);
  for(let [x,y,h] of [[789,1125,51],[852,1115,35],[900,1114,42],[954,1114,75],[974,1100,62]])pine(east.c,x,y,h,'#163d3b','#a7ac79');
  mist(1086,69,.34,11,-.033);
  let west=ridge([-64,921,-21,933,17,959,44,1009,86,1035,127,1033,157,1065,187,1106,218,1108,248,1140,312,1165,341,1183,409,1206],1206,['#092a37','#164d51','#497d69','#cea666'],48,.16,15,1,.72);
  for(let [x,y,h] of [[19,987,98],[69,1053,79],[143,1072,101],[199,1123,65],[239,1142,74],[293,1177,48],[329,1188,26]])pine(west.c,x,y,h,'#0c3036','#829969');
  let edge=ridge([882,1241,914,1230,950,1219,970,1196,1003,1192,1031,1158,1062,1156,1102,1113,1144,1116],1241,['#092937','#17474c','#487967','#d0a363'],39,.12,16,-1,.73);
  for(let o of [east,west,edge]){
    for(let i=0;i<85;i++){
      let x=r(o.x,o.x+o.w),y=o.b-r(0,7),w=r(2,36);
      dash(o.c,x,y,w,r(.5,2.5),pick(['#123738bb','#af9e6688','#dbbb76a1','#254e49c9']));
    }
  }
  const water=sheet(-62,1030,1204,890),surface=sheet(-62,1030,1204,890),ripples=sheet(-62,1030,1204,890);
  raster(water,(x,y,d,i)=>{
    let v=(y-1030)/890,a=smooth(v),w=n(x/150,y/88)+.43*n(x/45,y/21),f=sat(1-abs(x-747+34*w)/(166+v*371));
    f=smooth(f)*(.91-.34*v);let e=.052*w+.024*n(x/21,y/5),k=sat(a+e);
    d[i]=mix(mix(207,24,k),mix(255,155,a),f);d[i+1]=mix(mix(216,73,k),mix(231,166,a),f);d[i+2]=mix(mix(187,81,k),mix(169,127,a),f);d[i+3]=255;
  });
  {
    let c=ripples.c;
    c.fillStyle=grad(c,1030,1920,[[0,'#f7e6b74b'],[.3,'#ffe8b21a'],[.67,'#57978c16'],[1,'#133e4c6e']]);c.fillRect(-62,1030,1204,890);
    wash(c,753,1235,302,319,'#fff4bf77');
    for(let i=0;i<3100;i++){
      let y=r(1041,1920),v=(y-1030)/890,x=r(-125,1150),l=r(3,83)*(.43+v*1.3),h=r(.25,1.9)*(.46+v);
      dash(c,x,y,l,h,pick(['#fff1bf42','#fff6d84b','#264f5240','#e7d29e43','#1d59603a','#58817839']));
    }
    for(let i=0;i<880;i++){
      let y=r(1054,1723),v=(y-1030)/890,x=755+(r()+r()+r()-1.5)*(93+v*338);
      dash(c,x,y,r(2,44)*(.6+v),r(.25,2.2),pick(['#fff4c78c','#efd08c69','#fdd5747e','#f4bd5e5d','#fff5cc82']));
    }
  }
  const stars=Array.from({length:270},()=>{let y=r(1052,1660);return [754+(r()+r()-1)*(71+(y-1030)*.45),y,r(3,34),r(.5,2.6),r(0,T),floor(r(3,10))]});
  const shift=(o,a)=>o.m*(sin(a+o.phase)*.68+sin(2*a+o.phase*.6)*.32);
  function drawWater(c,a){
    let g=surface.c;show(g,water);
    for(let o of world)if(o.b){
      g.save();g.globalAlpha=o.ref;g.translate(shift(o,a),o.b+.6);g.scale(1,-.78);show(g,o,0,-o.b);g.restore();
    }
    show(g,ripples);
    let sy=surface.sy,h=surface.a.height;
    for(let i=0;i<h;){
      let y=i/sy,v=y/890,b=min(h-i,max(1,floor((1.45+v*2.8+1.1*n(y*.16,22))*sy)));
      let dx=(2.4+v*9)*(sin(y*.138+4*a)*.5+sin(y*.054-3*a)*.67+n(y*.25+sin(a)*.65,18+cos(a)*.65)*1.6);
      c.drawImage(surface.a,0,i,surface.a.width,b,-62+dx,1030+y,1204,b/sy+.72);i+=b;
    }
    c.save();for(let [x,y,l,h,p,k] of stars){
      let v=.5+.5*sin(p+a*k);c.globalAlpha=.13+.77*v*v;
      dash(c,x+7*sin(2*a+p),y+1.7*sin(3*a+p),l*(.34+.84*v),h*(.45+.6*v),v>.84?'#fffbdc':'#ffdf8b');
    }c.restore();
  }
  const boat=sheet(-309,-277,553,337);
  function paintBoat(a){
    let c=boat.c,b=4*a,k=.62+.35*sin(b),lift=max(0,-cos(b)),hy=13-27*lift,hx=-147-6*sin(b),px=hx-(hy+88)*k,ly=249/Math.sqrt(1+k*k);
    let sway=.014*sin(a*5)+.008*sin(a*3),ink='#102b31',brown='#583b29',gold='#d4a35d';
    c.clearRect(-309,-277,553,337);c.save();c.rotate(sway);
    path(c,[-181,-33,-151,-28,-109,-25,-39,-23,43,-24,125,-30,164,-37,201,-54,193,-33,177,-16,146,-5,107,1,-103,2,-137,-4,-160,-14],ink);
    path(c,[-178,-31,-128,-19,-40,-16,48,-17,130,-23,176,-37,199,-52,187,-33,143,-17,74,-11,-63,-9,-144,-15],brown);
    curve(c,[-177,-32,-67,-12,121,-15,199,-53],gold,2.8);curve(c,[-156,-17,-42,2,121,-2,183,-32],'#976034',1.5);
    curve(c,[-143,-8,-53,6,96,7,153,-9],'#071f29',3.9);curve(c,[-165,-26,-44,-9,113,-15,189,-43],'#efd08c',.8);
    for(let x=-139;x<160;x+=22)path(c,[x,-18-.00035*x*x,x+4,-11-.00029*x*x],null,'#c198557d',1.1);
    path(c,[-59,-27,-55,-57,-47,-75,-34,-87,-17,-93,47,-94,72,-91,84,-84,95,-65,103,-29],grad(c,-95,-26,[[0,'#b7894e'],[.24,'#856039'],[.61,'#4d4430'],[1,'#182f2f']]),ink,2.5);
    for(let i=0;i<12;i++){let y=-91+i*3.4;curve(c,[-32-i*1.55,y,4,y-2,63,y-2,75+i*1.6,y+1],i%3?'#ddb46b75':'#292e26ae',.85)}
    path(c,[-54,-28,-51,-57,-43,-76,-32,-85,-20,-87,-8,-79,1,-56,5,-26],'#0e292d');
    path(c,[-44,-30,-41,-55,-35,-72,-25,-79,-16,-73,-9,-51,-8,-28],'#392e25');
    for(let x of [-27,-6,15,36,57,75]){
      curve(c,[x,-91,x+17,-89,x+25,-53,x+25,-27],'#272e26',3.9);
      curve(c,[x,-92,x+16,-88,x+23,-52,x+24,-27],'#c6a064',1.15);
    }
    path(c,[4,-52,95,-55,102,-29,5,-25],'#142f30');path(c,[11,-50,10,-29,20,-32,26,-49],'#9c432a');
    for(let x of [6,33,62,92])path(c,[x,-53,x+3,-27],null,'#b28750',2.3);
    curve(c,[-55,-28,-6,-23,73,-27,109,-31],'#dda75f',2.1);
    oval(c,-30,-34,14,6,'#745331');oval(c,-30,-36,13,3,'#b1864b');
    for(let j=0;j<4;j++)curve(c,[127+j*3,-34,117+j*3,-49,151+j*3,-45,141+j*3,-33],'#c0a36a',1.4);
    path(c,[91,-34,94,-101,121,-101,126,-97],null,ink,3);path(c,[94,-99,117,-99],null,'#c09050',1);
    let pend=.095*sin(a*5+.3);c.save();c.translate(117,-99);c.rotate(pend);
    path(c,[0,0,0,9],null,brown,1.5);oval(c,0,23,13,16,'#a92519');oval(c,-1,22,11,14,'#e84720');
    oval(c,-4,20,4,11,'#fa8434');for(let x of [-7,0,7])curve(c,[x*.55,9,x*1.42,14,x*1.42,29,x*.55,36],'#95271b9a',.8);
    path(c,[-7,9,7,9,6,12,-6,12],'#563827');path(c,[-6,35,6,35,5,38,-5,38],'#e9af4d');
    path(c,[0,38,-2,49,1,47,3,50,2,38],'#c53720');c.restore();
    let X=-108-5*sin(b),Y=-93+3*cos(b),head=X-6;
    path(c,[-104,-65,-88,-64,-85,-48,-73,-28,-64,-25,-65,-22,-88,-23,-99,-43,-110,-50,-119,-27,-130,-25,-134,-29,-122,-58],ink);
    path(c,[-103,-62,-94,-48,-84,-29,-80,-27,-91,-47,-90,-62],'#3e5960');
    path(c,[px,hy,px+ly*k,hy-ly],null,'#342e20',4.3);path(c,[px+1,hy,px+ly*k+1,hy-ly],null,'#c29756',1.9);
    for(let h=17;h<ly;h+=24)path(c,[px+k*h-2,hy-h-1,px+k*h+2,hy-h+1],null,'#463a24',1.6);
    path(c,[head-6,Y-23,head+7,Y-25,head+10,Y-12,head+4,Y-6,head-5,Y-8,head-9,Y-15],'#b27744');
    path(c,[head-10,Y-22,head+8,Y-26,head+11,Y-15,head+6,Y-9,head+2,Y-19],ink);
    path(c,[X-8,Y-10,X+8,Y-9,X+17,Y+2,-88,-66,-84,-56,-104,-58,-121,-54,X-15,Y+7],'#123e49',ink,1.7);
    path(c,[X+7,Y-8,X+13,Y+4,-92,-68,-107,-60,X+3,Y+12],'#3d6868');path(c,[-119,-64,-89,-67,-87,-63,-119,-59],'#be7739');
    let y1=-105+7*cos(b),y2=-75+6*cos(b),x1=hx+(-88-y1)*k,x2=hx+(-88-y2)*k;
    path(c,[X-3,Y-6,X-16,Y-3,x1+4,y1-3,x1-2,y1+3,X-17,Y+10,X+1,Y+5],'#254e53',ink,1.6);
    path(c,[X+6,Y+1,X-5,Y+15,x2+4,y2-3,x2-2,y2+4,X-7,Y+26,X+13,Y+11],'#1b414a',ink,1.5);
    path(c,[X+10,Y+6,X-6,Y+20,x2+4,y2+1],null,'#638278',1.3);
    oval(c,x1,y1,4.7,3.6,'#b77b47',-.4);oval(c,x2,y2,4.5,3.1,'#b77b47',-.5);
    path(c,[head-12,Y-9,head+9,Y-12,head+28,Y-5+3*sin(a*7),head+18,Y-2,head+7,Y-6,head-7,Y-5],'#a93720');
    path(c,[head-28,Y-20,head-3,Y-40,head+4,Y-40,head+28,Y-27,head+12,Y-22,head-9,Y-19],'#c39653',brown,1.7);
    for(let i=-3;i<=3;i++)path(c,[head,Y-39,head+i*7,Y-23-i],null,'#84572c',.8);
    path(c,[head-28,Y-20,head-6,Y-19,head+28,Y-27],null,'#e3bc74',1.5);c.restore();
    return [px*cos(sway)-hy*sin(sway),px*sin(sway)+hy*cos(sway),lift];
  }
  function vessel(c,a){
    let x=607+104*sin(a+1.19)+4*sin(4*a-.2),y=1376+10*cos(a-.55)+3.6*sin(5*a)+1.7*cos(9*a),pole=paintBoat(a);
    c.save();c.translate(x,y);
    for(let i=0;i<22;i++){
      let u=i/22,l=100+u*331,v=4+u*42+2.2*sin(a*5+i),q=sin(a*3+i*4);
      c.globalAlpha=(1-u)*.75+.07;curve(c,[-107,-1,-142-l*.18,v*.16,-143-l*.52,v+q*3,-102-l,v+q*3],i%3?'#fff0b8':'#4e776b',i%4?.78:1.85);
    }
    c.globalAlpha=1;oval(c,5,3,164,7,'#153d416a');
    c.save();c.scale(1,-.68);
    for(let j=0;j<241;){
      let h=2+floor(2.4+2*n(j*.25,35)),dx=(3+j*.055)*(sin(j*.25+5*a)+.8*n(j*.35,cos(a)));
      c.globalAlpha=(.49+.13*sin(j*.57+3*a))*(1-j/241)**1.4;
      c.drawImage(boat.a,0,(-boat.y-j-h)*boat.sy,boat.a.width,h*boat.sy,boat.x+dx,-j-h,boat.w,h+.42);j+=h;
    }
    c.restore();show(c,boat);
    for(let i=0;i<4;i++){
      let v=(a*4/T+i/4)%1,w=7+v*47;c.globalAlpha=(1-v)*.85*(1-.84*pole[2]);
      c.beginPath();c.ellipse(pole[0]-v*17,max(7,pole[1])+v*5,w,w*.139,0,.1,T-.56);c.strokeStyle=i%2?'#fff1c6':'#5a8171';c.lineWidth=1.2;c.stroke();
    }
    c.globalAlpha=.8;curve(c,[-177,5,-69,10,88,7,168,-4],'#fce7ad',1.5);c.restore();
  }
  const tree=sheet(-94,1080,925,875),sprays=[];
  function limb(P){
    let c=tree.c,B=[],M=P.length/3-1;
    for(let j=0;j<M;j++)for(let i=0;i<10;i++){
      let t=i/10,p=[];
      for(let k=0;k<3;k++){
        let a=P[3*max(0,j-1)+k],b=P[3*j+k],d=P[3*(j+1)+k],e=P[3*min(M,j+2)+k];
        p.push(.5*(2*b+(-a+d)*t+(2*a-5*b+4*d-e)*t*t+(-a+3*b-3*d+e)*t*t*t));
      }B.push(p);
    }
    B.push(P.slice(-3));let side=(i,f)=>{
      let a=B[max(0,i-1)],b=B[min(B.length-1,i+1)],v=B[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
      let w=v[2]*(f+.073*n(i*.64,f*7));return [v[0]+dy/l*w,v[1]-dx/l*w];
    };
    let p=[];for(let i=0;i<B.length;i++)p.push(...side(i,1));for(let i=B.length-1;i>=0;i--)p.push(...side(i,-1));
    path(c,p,'#172929','#13252a',1.1);c.save();c.clip();
    for(let j=0;j<B.length*2;j++){
      let a=floor(r(0,B.length-1)),b=min(B.length-1,a+floor(r(2,17))),f=r(-1,1),p=[],back=[],w=r(.025,.28);
      for(let i=a;i<=b;i++){let q=f+.11*n(i*.32,j);p.push(...side(i,q));back.unshift(...side(i,q+w*sin(3.14*(i-a)/(b-a))))}
      path(c,p.concat(back),pick(f>.32?['#b07840aa','#744a30','#d0a05a9a','#50372b']:['#362d26','#5e412b','#283934','#0c2329','#80542e77']));
    }
    for(let i=0;i<B.length*3;i++){let j=floor(r(0,B.length)),p=side(j,r(.25,1.06));oval(c,p[0],p[1],r(.4,3.6),r(.3,1.9),pick(['#c49a59aa','#72916eaa','#142d2cb0']),r(-1,1))}
    c.restore();
  }
  limb([-99,1967,111,11,1810,79,47,1711,65,115,1630,46,202,1624,33,286,1654,28,365,1646,21,455,1606,15,519,1599,10,605,1563,6,662,1547,3.5,740,1554,.6]);
  limb([65,1692,43,85,1599,37,63,1521,30,34,1450,24,54,1383,18,112,1347,12,158,1304,8,199,1299,5,255,1262,.7]);
  limb([41,1474,21,9,1396,17,-4,1328,13,29,1262,9,77,1220,5,111,1151,.8]);
  limb([55,1386,13,105,1382,9,171,1355,5,219,1357,2.4,268,1332,.5]);
  limb([188,1624,22,235,1586,15,282,1549,9,294,1496,4,327,1457,.7]);
  limb([274,1559,8,342,1558,6,383,1534,3,419,1496,.5]);
  limb([294,1654,18,353,1697,14,421,1712,8,491,1765,4,557,1761,.7]);
  limb([408,1626,10,431,1566,7,484,1539,4,528,1492,.6]);
  limb([513,1598,8,568,1622,5,616,1610,3,694,1641,.6]);
  limb([589,1573,5,610,1526,3,647,1498,.5]);
  limb([37,1756,29,104,1745,18,148,1787,10,217,1818,5,259,1866,.7]);
  function leaf(c,x,y,s,q,k){
    c.save();c.translate(x,y);c.rotate(q);c.scale(s,s);
    path(c,[0,-.18,-.12,.07,-.52,-.03,-.42,.19,-.8,.3,-.41,.44,-.5,.68,-.17,.56,0,1.14,.15,.57,.48,.72,.4,.42,.81,.25,.42,.17,.53,-.08,.12,.06],k);
    path(c,[0,-.1,.04,.47,0,1.06,-.13,.49,-.39,.43], '#ffbd542f');
    if(s>8){path(c,[0,-.32,0,.86],null,'#70291791',.038);path(c,[-.52,.3,0,.39,.48,.26],null,'#ffcb706e',.027)}c.restore();
  }
  const reds=['#8a251b','#aa2e1b','#c43c1c','#d64b1e','#e15a20','#ec7629','#d88a31','#f3a33c'];
  function spray(x,y,X,Y,s,tone){
    let l=min(x,X)-s*1.55,b=min(y,Y)-s*1.4,o=sheet(l,b,abs(x-X)+s*3.1,abs(y-Y)+s*2.8),c=o.c;
    let mx=mix(x,X,.53)+r(-10,10),my=mix(y,Y,.53)+r(-10,10);
    path(c,[x,y,mx,my,X,Y],null,'#3e3024',max(1,s*.046));
    for(let i=0;i<11;i++){
      let q=i*2.4+r(-.3,.3),v=s*r(.19,.97),u=X+cos(q)*v,j=Y+sin(q)*v*.67,ax=mix(X,mx,r(0,.56)),ay=mix(Y,my,r(0,.56));
      path(c,[ax,ay,mix(ax,u,.55)+r(-5,5),mix(ay,j,.55)-4,u,j],null,'#502f21',r(.6,1.7));
      let hue=max(0,min(7,floor(tone+r(-2,2.1)-(j-Y)/s*1.6)));
      for(let h=0;h<9;h++){
        let a=q+r(-1.8,1.8),w=s*r(.05,.37),xx=u+cos(a)*w,yy=j+sin(a)*w*.82;
        path(c,[u,j,xx,yy],null,'#76341ec9',.55);
        leaf(c,xx,yy,r(.105,.265)*s,r(-1.45,1.45)+.24*cos(a),reds[max(0,min(7,hue+floor(r(-1,2))))]);
      }
    }
    sprays.push({o,x,y,p:r(0,T),v:r(.012,.047)});
  }
  for(let p of [[31,1260,12,1196,79,3],[71,1226,102,1168,68,4],[68,1229,157,1216,58,5],[112,1345,101,1282,60,2],[157,1305,219,1251,63,4],[200,1298,252,1285,46,5],[163,1359,214,1355,53,3],[209,1355,270,1322,37,5],[45,1450,3,1406,62,2],[63,1522,122,1489,48,4],[236,1587,211,1538,69,3],[286,1538,308,1471,56,4],[338,1558,365,1522,68,4],[381,1535,424,1495,43,5],[311,1652,294,1609,59,2],[384,1640,394,1600,57,3],[431,1566,474,1545,60,4],[483,1539,528,1501,42,5],[517,1599,551,1576,55,4],[609,1528,644,1504,40,5],[603,1564,656,1552,54,4],[660,1549,730,1553,44,5],[564,1621,601,1641,50,3],[617,1610,689,1645,40,4],[353,1697,334,1740,65,2],[421,1712,451,1759,67,3],[492,1765,551,1770,42,4],[113,1749,151,1791,76,2],[203,1810,240,1855,66,3]])spray(...p);
  const reeds=sheet(606,1430,568,530);
  {
    let c=reeds.c;
    for(let j=0;j<72;j++){
      let x=r(820,1190),y=r(1918,1980),h=r(125,446),a=r(-.66,.28),X=x+h*a,Y=y-h,k=pick(['#153b3b','#244c43','#42604b','#876c3a','#b28648']);
      curve(c,[x,y,x+h*a*.14,y-h*.35,X-h*a*.32,Y+h*.27,X,Y],k,r(.9,3));
      for(let i=0;i<3;i++){
        let v=r(.14,.77),u=x+(X-x)*v*v,b=y-h*v,l=r(48,156),d=r()<.68?-1:1;
        c.beginPath();c.moveTo(u,b);c.quadraticCurveTo(u+d*l*.23,b-l*.67,u+d*l*.88,b-l*.85);c.quadraticCurveTo(u+d*l*.38,b-l*.63,u,b+5);c.fillStyle=k;c.fill();
      }
      if(j%3===0){
        let L=r(32,77),q=a-.18;
        for(let i=0;i<28;i++){let v=i/28,w=sin(v*3.14)*r(3,12),u=X+q*L*v,b=Y-L*v;
          path(c,[u,b,u-w,b-r(3,13),u,b-2,u+w*.65,b-r(4,12)],null,pick(['#d4b475','#b89356','#efcf8b','#88723e']),r(.5,1.5))}
      }
    }
  }
  const flock=Array.from({length:10},(_,i)=>[i<7?i*.026:.51+(i-7)*.036,r(-26,29)+(i<7?0:82),r(.43,1.02),r(0,T),floor(r(30,43))]);
  const falling=Array.from({length:35},(_,i)=>[i<23?r(42,640):r(-65,217),i<23?r(1455,1630):r(1140,1345),r(110,385),r(145,389),r(4,12),r(),floor(r(1,4)),r(0,T),pick(reds.slice(1))]);
  function birds(c,u,a){
    for(let [d,b,s,p,k] of flock){
      let v=(u+.328+d)%1,x=1340-v*1650,y=578+b+47*sin(T*v+.3)+21*sin(T*v*2+p*.2),w=sin(k*a+p)*(.54+.46*sin(3*a+p));
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.09+.09*cos(a*3+p));
      c.beginPath();c.moveTo(-4,0);c.bezierCurveTo(2,-6,8,-10-12*w,25,-11-17*w);c.bezierCurveTo(12,-4-9*w,11,-1,3,3);
      c.bezierCurveTo(-2,5,-6,1,-12,1);c.lineTo(-5,-2);c.bezierCurveTo(-12,-8-8*w,-19,-8-13*w,-28,-7-17*w);
      c.bezierCurveTo(-16,-13-13*w,-7,-8-9*w,-4,0);c.fillStyle='#233d40';c.fill();
      path(c,[1,2,12,7,6,1,11,-1,1,-1],'#233d40');c.restore();
    }
  }
  return function draw(ctx,t,stage=3){
    let u=((t%24)+24)%24/24,a=T*u;
    ctx.save();ctx.translate((width-W*S)/2,(height-H*S)/2);ctx.scale(S,S);
    ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.lineJoin='round';ctx.lineCap='round';
    show(ctx,sky);if(stage>=2)drawWater(ctx,a);
    for(let i=0;i<(stage>=1?world.length:quiet);i++){let o=world[i];show(ctx,o,shift(o,a),o.b?0:4*sin(a*2+o.phase))}
    if(stage>=3){
      birds(ctx,u,a);vessel(ctx,a);
      ctx.save();ctx.translate(8*sin(a+.2),1920);ctx.transform(1,0,.026*sin(3*a)+.01*sin(5*a),1,0,0);show(ctx,reeds,0,-1920);ctx.restore();
      ctx.save();ctx.translate(17*sin(a+.45)+4*sin(2*a),4*cos(a));show(ctx,tree);
      for(let {o,x,y,p,v} of sprays){
        ctx.save();ctx.translate(x,y);ctx.rotate(v*(sin(3*a+p)+.42*sin(7*a+p*.7)));show(ctx,o,-x,-y);ctx.restore();
      }
      ctx.restore();
      for(let [x,y,w,h,s,p,k,q,col] of falling){
        let v=(u*k+p)%1,l=T*v,X=x+w*v+28*sin(2*l+q)+11*sin(5*l+q),Y=y+h*v+13*sin(3*l+q);
        ctx.save();ctx.globalAlpha=smooth(v*8)*smooth((1-v)*6);ctx.translate(X,Y);ctx.rotate(q+l*1.3+.8*sin(3*l+q));ctx.scale(.25+.75*abs(cos(3*l+q)),1);
        leaf(ctx,0,0,s,0,col);ctx.restore();
      }
    }
    if(stage>=3) {
      // 一叶离枝，随风转向并落出画框。
      const d=(u*24-17.12)/3.42;
      if(d>0 && d<1){
        const x=180+980*d+38*sin(d*3*T),y=1197-147*sin(d*1.31*Math.PI)+313*d*d+34*sin(d*3*T);
        const z=18+42*d*d;
        ctx.save();ctx.globalAlpha=smooth(d*11);
        ctx.translate(x,y);ctx.rotate(-.85+6*d+.88*sin(d*12.8));ctx.scale(.35+.65*abs(cos(d*13)),1);
        leaf(ctx,0,0,z,0,'#c53b14');ctx.restore();
      }
    }
    show(ctx,paper);ctx.restore();
  };
}
