// The banks, trees and reflections are painted once per resize. Only the motes move.
(() => {
'use strict';
const canvas=document.getElementById('scene'), ctx=canvas.getContext('2d'), motes=document.getElementById('motes');
let region=0,seed=0;
const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const between=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.floor(rand()*a.length)], tau=Math.PI*2;
function oval(x,y,rx,ry,c,a=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,tau);ctx.fillStyle=c;ctx.fill()}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function path(d,c,s,t=1){const p=new Path2D(d);if(c){ctx.fillStyle=c;ctx.fill(p)}if(s){ctx.strokeStyle=s;ctx.lineWidth=t;ctx.stroke(p)}}
function wash(y,h,...a){let g=ctx.createLinearGradient(0,y,0,h);a.forEach(([f,c])=>g.addColorStop(f,c));return g}
function glow(x,y,w,h,c){ctx.save();ctx.translate(x,y);ctx.scale(w,h);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(-1,-1,2,2,g);ctx.restore()}
function glint(x,y,r,color){ctx.save();ctx.translate(x,y);ctx.scale(r,r);path('M0 -1.5Q.03 -.05 1 0Q.06 .08 0 1.5Q-.07 .08 -1 0Q-.06 -.05 0 -1.5',color);ctx.restore()}
function leaf(x,y,l,w,ang,a,b){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(w,l);path('M0 0 Q-1.22 -.49 .03 -1 Q.88 -.35 0 0',a);path('M0 0 Q-1.22 -.49 .03 -1 Q-.32 -.46 0 0',b);ctx.restore()}
function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(window.devicePixelRatio||1,2),compact=w<=880&&h>=540,land=h<540&&w>h;
  if(!w||!h)return;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.scale(d,d);
  seed=30274;ctx.lineJoin='round';ctx.lineCap='round';
  const b=Math.min(w,h*1.27),y0=h*(land?.119:compact?.25:.195),u=Math.min(1.62,Math.max(.56,b/980));
  const mx=w*(compact?.235:land?.48:.278),my=y0*(compact?.487:.54),mr=Math.min(y0*.245,b*.05,57);
  const skies=[['#091931','#254270','#547897','#e2a899','#2b687e','#14687a','#092541'],['#0c1831','#232d61','#485488','#ab90af','#365278','#14536c','#0c223d'],['#1c2447','#503c69','#a16c8a','#f9be89','#7c6483','#2b7683','#123049']][region];
  const [top,mid,pale,dawn,shore,lake,depth]=skies;
  rect(0,0,w,y0+1,wash(0,y0,[0,top],[.46,mid],[.8,pale],[1,dawn]));
  glow(mx,my,mr*5.8,mr*4.4,'#ffd59b40');
  for(let i=0;i<Math.max(70,w*.119);i++){
    let x=rand()*w,y=rand()*y0*.91,r=between(.25,1.3)*u;oval(x,y,r,r,pick(['#fffcdcbe','#a5e1eeb5','#e7ffe870']));
    if(i%14===1)glint(x,y,between(1.7,4.5)*u,'#fffdda');
  }
  glow(mx,my,mr*2.5,mr*2.5,'#ffe98696');glow(mx,my,mr*1.4,mr*1.4,'#ffffc9c4');
  oval(mx,my,mr,mr,wash(my-mr,my+mr,[0,'#ffffe3'],[1,'#ffe69e']));
  for(const [x,y,r] of [[-.46,-.22,.15],[-.28,-.37,.075],[.53,.22,.13],[.34,.3,.06],[-.56,.37,.086]])oval(mx+x*mr,my+y*mr,mr*r,mr*r,'#e4b76230');
  for(let i=0;i<15;i++){
    let x=rand()*w,y=between(.61,.92)*y0,ww=between(.05,.23)*w;
    oval(x,y,ww,u*between(.3,2.1),'#ffd3b728');oval(x+ww*.8,y+u*4,ww*.57,u*.61,'#e5cbd53d');
  }
  // Several soft, overlapping hills; a few tall pines break the ridge line.
  for(let j=0;j<3;j++){
    let col=['#354c72a8','#233e5c','#122f4a'][j],points=`M-5 ${y0+1}`;
    const off=between(0,9);
    for(let x=-5;x<w+9;x+=4){
      const k=x/w,v=Math.pow(2*Math.abs(k-.5),2),y=y0*(.85+j*.056-v*(.29-j*.015)+Math.cos(k*18+off)*.043+Math.sin(k*29+off)*.024);
      points+=` L${x} ${y}`;
      if(j!==0){let r=between(3,10)*u;oval(x,y,r,r*.83,col);if(rand()<.17){let ht=between(5,29)*u*(1+v);path(`M${x-ht*.22} ${y}l${ht*.22} ${-ht}l${ht*.2} ${ht}`,col)}}
    }
    path(points+`L${w+10} ${y0+5}Z`,col);
  }
  rect(0,y0,w,h-y0,wash(y0,h,[0,shore],[.095,'#174a67'],[.38,'#0b5269'],[.75,depth],[1,'#051b31']));
  glow(w*.5,y0+h*.37,w*.42,h*.54,lake+'e6');glow(mx,y0,w*.32,h*.17,dawn+'68');
  // Reflection of the moon dissolving into short brush marks in the water.
  for(let i=0;i<98;i++){
    let p=Math.pow(rand(),2),y=y0+p*h*.44,spread=mr*(.97+p*2.7),x=mx+(rand()+rand()-1)*spread;
    ctx.globalAlpha=between(.09,.73)*(1-p)*(1-p);oval(x,y,between(.8,1+p*15+mr*.39),between(.36,1.3)*u,'#ffeda9');
  }
  ctx.globalAlpha=1;
  for(let i=0;i<w*h/1100;i++){
    let p=rand(),x=rand()*w,y=y0+p*(h-y0),r=between(1,23)*u*(.56+p),a=rand()*.027-.013;
    oval(x,y,r,between(.24,1.65)*u,pick(['#96ffed16','#07283e21','#6bebce0e','#0c213a26','#0746651c']),a);
    if(i%13===0)oval(x+r+u*6,y-3*u,r*.6,u*.43,'#affdf237');
    if(i%29===0)glint(x,y,between(1.7,3.6)*u,'#aff9f19e');
  }
  for(let i=0;i<32;i++){
    const x=rand()*w,y=between(y0,h),r=between(6,44)*u;
    ctx.strokeStyle='#99fcea21';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y,r,r*.23,0,.4,4.9);ctx.stroke();
    if(rand()<.52){ctx.beginPath();ctx.ellipse(x,y,r*.71,r*.16,0,-.3,3);ctx.stroke()}
  }
  for(const side of [0,1]){
    ctx.save();if(side){ctx.translate(w,0);ctx.scale(-1,1)}
    let edge=Math.min(w*.3,380*u),bank=y0+h*(side?.066:.052);
    // Reflected wooded banks.
    for(let j=0;j<3;j++){
      let z=1-j*.26,yy=bank+j*h*.048,xmax=z*edge;
      let col=['#0d3349','#092b3f','#08253a'][j];
      oval(0,yy,xmax,h*.023,col);oval(0,yy+h*.023,xmax*.84,u*1.5,'#6cc5ab36');
      for(let i=0;i<86;i++){
        let x=rand()*xmax,dt=1-x/xmax,sz=between(.37,1.09)*dt*h*.12,cy=yy-sz*.46;
        oval(x,cy,sz*.63+1,sz*.69+1,col);oval(x,yy+rand()*h*.041,sz*.52,u*between(1,5),'#071b335a');
        if(i%2===0)oval(x,cy-sz*.48,sz*.33,sz*.19,'#2d736d22');
        if(i%6===0){let height=sz*between(1,2.55);let xx=x+sz*.25;
          path(`M${x} ${yy}q0 ${-height*.55} ${sz*.25} ${-height}`,null,col,sz*.062+.4);
          for(let t=0;t<7;t++)oval(xx+sz*between(-.32,.32),yy-height+sz*between(-.22,.24),sz*between(.21,.42),sz*between(.31,.51),col);
        }
      }
    }
    const dark=ctx.createLinearGradient(0,0,w*.36,0);dark.addColorStop(0,'#04162fa6');dark.addColorStop(1,'#05163300');rect(0,0,w*.36,h,dark);
    // Trailing willows, with paired lanceolate leaves.
    const reach=Math.min(w*(compact?.18:.21),h*.41);
    for(let j=0;j<2;j++){
      path(`M0 0H${reach}Q${reach*.33} ${u*28} 0 ${h*.24}`,j?'#061d30':'#082e42');
      for(let i=0;i<18;i++){
        const x=(i+rand())*reach/18,L=(1-x/reach)*between(.16,.48)*h*(j?.72:1),swing=between(-18,12)*u;
        const vine=t=>x+Math.sin(t*4+x)*5*u+swing*t;
        let prev=x;
        for(let y=0;y<L;y+=between(7,14)*u){
          let xx=vine(y/L),light=rand(),sz=between(14,32)*u;
          path(`M${prev} ${y-u*13}L${xx} ${y}`,null,j?'#071e31':'#0f3b45',u*1.4);
          leaf(xx,y,sz,sz*.36,Math.PI+(rand()>.46?1:-1)*between(.12,.96),j?'#052034':'#0b3c4b',j?'#092b3a':light>.7?'#195354':'#0d4949');prev=xx;
        }
      }
    }
    // Floating decorative leaves sit only in the shallows outside the puzzle.
    for(let i=0;i<18;i++){
      let x=between(0,compact?.078:.20)*w,y=h*between(.48,1.04),r=between(8,36)*u;
      if(w*.5-x<Math.min(w*.46,h*.408)&&y<h*.83)continue;
      oval(x,y+4*u,r*1.25,r*.45,'#061b33ac');oval(x,y,r,r*.39,'#125454');oval(x-1,y-2*u,r*.98,r*.36,'#277767');oval(x-4*u,y-r*.22,r*.63,r*.074,'#56a4819c');
      path(`M${x} ${y}l${r} ${-r*.24}v${r*.23}Z`,'#103d49');
    }
    const margin=Math.max(w*.025,Math.min(w*.27,(w-Math.min(w*.98,h*.76))*.43)),fw=Math.min(w*(land?.13:.37),h*.54);
    // Reeds and flowering rushes in the foreground, with blue-green moonlit rims.
    function reed(x,y,hgt,dx,thick,color,highlight){
      let end=y-hgt,cx=x+dx*.16,m=y-hgt*.74;
      path(`M${x-thick} ${y}Q${cx-thick} ${m} ${x+dx} ${end}Q${cx+thick} ${m} ${x+thick} ${y}Z`,color);
      path(`M${x} ${y}Q${cx-thick*.36} ${m} ${x+dx} ${end}Q${cx+thick} ${m} ${x+thick} ${y}Z`,highlight);
    }
    for(let i=0;i<60;i++){
      let x=rand()*margin,ht=(1-x/(margin*1.33))*between(.31,.67)*h,dx=between(-65,72)*u;
      if(compact){ht*=.44;dx*=.48}if(land)ht*=.35;
      reed(x,h*1.04,ht,dx,between(3,12)*u,'#062237',pick(['#093e46','#135459','#0f4448','#0a3444']));
    }
    for(let i=0;i<4;i++){
      let ht=h*(compact?.29:land?.18:.47)*[1.03,.68,.91,.56][i]*between(.9,1.17),x=margin*[.13,.62,.37,.87][i],dx=[-13,16,11,19][i]*u,sz=between(.72,1.24)*u;
      const X=x+dx,Y=h-ht;
      path(`M${x} ${h}Q${x} ${h-ht*.65} ${X} ${Y}`,null,'#245754',5*sz);
      ctx.save();ctx.translate(X,Y);ctx.rotate(Math.atan2(dx,ht*.38));
      path('M0 0V-10',null,'#c49862',2);path(`M0 5V${51*sz}`,null,'#472b3a',15*sz);path(`M${1.7*sz} ${5*sz}V${45*sz}`,null,'#995556',10*sz);path(`M${3.6*sz} ${4*sz}V${33*sz}`,null,'#dd9965',2*sz);ctx.restore();
    }
    for(let i=0;i<110;i++){
      let x=rand()*fw,ht=(1-x/fw)*between(.12,.34)*h;
      if(compact)ht*=.55;
      reed(x,h*1.03,ht,between(-92,60)*u,between(4,14)*u,'#071e2b',pick(['#0b3942','#0d4550','#196356','#0b5351']));
    }
    for(let j=0;j<4;j++){
      const x=fw*[.04,.28,.64,.86][j],y=h+u*12,l=(1-j*.17)*u*between(84,138);
      for(let m=0;m<11;m++){
        let sz=l*between(.44,1.24);leaf(x+between(-10,10)*u,y,sz,sz*.4,between(-1.24,1.34),pick(['#0a343e','#062736','#0c4650']),pick(['#0d5256','#126359','#1a7562','#0e3e4d']));
      }
    }
    for(let j=0;j<9;j++){
      let x=fw*between(.04,.71),y=h-u*between(25,108)*(1-x/fw),r=between(5,13)*u;
      path(`M${x} ${y}Q${x-9*u} ${y+30*u} ${x-14*u} ${h}`,null,'#154c48',2*u);
      ctx.save();ctx.translate(x,y);ctx.rotate(between(-.5,.5));let tint=rand()<.52;
      for(let i=0;i<5;i++){let t=tau*i/5;oval(Math.sin(t)*r*.56,-Math.cos(t)*r*.56,r*.35,r*.59,tint?'#9695e1':'#669aca',t);oval(Math.sin(t)*r*.77,-Math.cos(t)*r*.77,r*.22,r*.28,'#e2cfff83',t)}oval(0,0,r*.31,r*.3,'#ffe799');ctx.restore();
    }
    for(let i=0;i<27;i++){
      let x=between(.02,.27)*w,y=h*between(.21,.94),r=between(.5,2.7)*u;
      glow(x,y,8*r,8*r,'#d6ff6154');oval(x,y,r,r,'#f7ffb4ab');
    }
    ctx.restore();
  }
  // Shade behind the level lettering without enclosing it in a toolbar.
  glow(w*.5,compact?h*.22:y0*.57,Math.min(300,w*.36),Math.min(h*.215,240),'#09244290');
  let bits='';for(let i=0;i<34;i++){
    let x=between(1,24);if(i%2)x=100-x;
    bits+=`<span style="position:absolute;display:block;border-radius:100%;left:${x}%;top:${between(16,98)}%;width:${between(2.1,4.8)*u}px;aspect-ratio:1;background:#fffca2;box-shadow:0 0 5px 1px #ffe567,0 0 14px 4px #e6ff6287;animation:drift ${between(5,10)}s ${-rand()*10}s ease-in-out infinite"></span>`;
  }motes.innerHTML=bits;
}
let frame;
const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
window.addEventListener('resize',schedule);window.setSeason=c=>{if(c!==region){region=c;schedule()}};paint();
})();
