(() => {
'use strict';
const $=id=>document.getElementById(id), {levels,moves,hop,solve}=Pond;
const titles=['First Hop','Dewdrop','Reed Bend','Over Water','Forked Rushes','Cattail Curl','Lantern Trail','Last Light','Double Take','Twin Ripples','Back Again','Folded Fern','Second Glance','Cricket Chorus','Willow Weave','Echo Bloom','Silver Wake','Deep Water','Quiet Crossing','Ripple Knot','Wisp Waltz','Star Stitch','Night’s End','Lotus Dawn'];
const chapters=['Dusk Pond','Echo Marsh','Starfall Fen'];
const icons={
  levels:'<g fill="currentColor" stroke="none"><rect x="1" y="1" width="9" height="9" rx="2.5"/><rect x="14" y="1" width="9" height="9" rx="2.5"/><rect x="1" y="14" width="9" height="9" rx="2.5"/><rect x="14" y="14" width="9" height="9" rx="2.5"/></g>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  muted:'<path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  help:'<path d="M7.4 7.4c.5-6.2 10.5-6.1 9.5.4-.6 3.8-5 3.2-5 6.8" stroke-width="3"/><circle cx="11.9" cy="19.5" r="1.8" fill="currentColor" stroke="none"/>',
  undo:'<path d="M9 4 3 10l6 6M4 10h10c5 0 7 2 7 5.4S19 21 14 21h-2" stroke-width="2.7"/>',
  reset:'<path d="M3.3 4v6h6M3.6 9A9 9 0 1 1 4 16" stroke-width="2.7"/>',
  hint:'<path d="M8.7 16.5C8 13.6 5 13 5 8.7a7 7 0 0 1 14 0c0 4.3-3 4.9-3.7 7.8Z" fill="#f7bf3c" stroke-width="1.9"/><path d="M9 8a3 3 0 0 1 2.5-3M10 20h4m-3 2h2" stroke-width="1.8"/>',
  lock:'<rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 10V7a5 5 0 1 1 10 0v3" stroke-width="3.1"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',check:'<path d="m4 13 5 5L20 6" stroke-width="3.2"/>',next:'<path d="M4 12h16m-7-7 7 7-7 7"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
const art=(c,s)=>`<span class="${c}">${Art[s]}</span>`;
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML=icon(el.dataset.icon);
document.querySelector('.bugIcon').innerHTML=Art.bug;
const board=$('board'), panel=$('panel'), field=$('field'), effects=$('effects');
const start=i=>{const {size,start,goal,pads}=levels[i];return {size,pos:start,goal,pads:pads.slice()}};
let index=0, state=start(0), history=[], hint=-1;
const won=()=>state.pos===state.goal;
const count=i=>levels[i].pads.reduce((a,v)=>a+v,0)-2;
const place=(k,n)=>`--x:${(k%n+.5)*100/n}%;--y:${(Math.floor(k/n)+.5)*100/n}%`;
const lifted=()=>Math.min(history.length,count(index));
const label=k=>`row ${Math.floor(k/state.size)+1}, column ${k%state.size+1}`;
function tile(k,v,options){
  const on=k===state.pos, end=k===state.goal, legal=options.includes(k), open=lifted()===count(index), stack=v===2;
  const variant=(k*67+index*13)%17;
  let contents='<span class="rip"></span><span class="ring"></span><span class="shadow"></span>'+art('leaf',stack?'double':'pad');
  if(end) contents+=art('bloom','lotus')+(!open?`<span class="lock"><i>${icon('lock')}</i></span>`:'');
  if(on) contents+=art('frog','frog');
  else if(!end) contents+='<span class="bugShade"></span>'+(stack?art('bug two','bug')+art('bug extra','bug'):art('bug','bug'));
  const name=on?'Frog'+(stack?', another firefly underneath':''):end?(open?'Lotus':'Locked lotus'):stack?'Double pad, two fireflies':'Firefly';
  return `<button type="button" class="tile${legal?' legal':''}${on?' current':''}${end&&open?' ready':''}${hint===k?' suggest':''}" data-i="${k}" tabindex="${legal?0:-1}" aria-label="${name}, ${label(k)}${legal?', hop here':''}" style="${place(k,state.size)};--flip:${variant%2?1:-1};--a:${variant*2-15}deg;--d:${(-variant*.37).toFixed(2)}s">${contents}</button>`;
}
function draw(){
  const options=moves(state);field.style.setProperty('--n',state.size);
  $('title').textContent=titles[index];$('number').textContent='LEVEL '+String(index+1).padStart(2,'0');
  $('gathered').textContent=lifted();$('total').textContent=count(index);$('count').setAttribute('aria-label',`${lifted()} of ${count(index)} fireflies`);
  board.innerHTML=state.pads.map((v,k)=>v?tile(k,v,options):'').join('');
  $('undo').disabled=!history.length;
  $('hint').disabled=won();
  $('playActions').hidden=won();$('winActions').hidden=!won();
  $('game').classList.toggle('won',won());
  if(won()){
    $('next').firstElementChild.textContent=index===levels.length-1?'All levels':'Next level';
    wake();
  }
  $('tip').innerHTML=message(options);
  $('sr').textContent=`${lifted()} of ${count(index)} fireflies. Frog at ${label(state.pos)}. ${options.map(direction).join(', ')}`;
  updateSound();
}
function direction(to){
  const {size,pos,pads}=state;
  if(!Number.isInteger(to)||to<0||to>=pads.length||to===pos)return null;
  if(Math.floor(to/size)===Math.floor(pos/size))return to<pos?'left':'right';
  if(to%size===pos%size)return to<pos?'up':'down';
  return null;
}
function message(options){
  if(won()){
    if(cleared.size===levels.length)return `All ${levels.length} ponds cleared!`;
    const c=Math.floor(index/8);if(levels.slice(c*8,c*8+8).every((_,j)=>cleared.has(c*8+j)))return `${chapters[c]} complete!`;
    return ['Pond cleared!','Every last light!','Beautiful route!','Perfect landing!'][index%4];
  }
  if(!options.length)return trap();
  if(hint!==-1)return `Try hopping <strong>${direction(hint)}</strong> to the gold ring.`;
  if(lifted()===count(index))return 'Every firefly is safe. <strong>Hop to the lotus!</strong>';
  if(state.pads[state.pos]===2)return 'One more firefly here! <strong>Come back</strong> after you leave.';
  if(index===8&&history.length===0)return '<strong>Two fireflies</strong> on a pad? Land there twice.';
  if(!index&&!history.length)return 'Hop to a <strong>glowing pad</strong>. Collect every firefly, then reach the lotus.';
  if(!index&&history.length===1)return 'The pad behind you sank! Hop straight across gaps.';
  if(!index&&history.length===2)return 'Hop up, down, left or right to the <strong>first pad</strong> in your path.';
  if(index===1&&!history.length)return 'Jump over water, never over a pad. The lotus blocks your way too.';
  if(index===16&&!history.length)return 'A bigger pond. Leave yourself a path back to the lotus.';
  return 'Collect every firefly, then hop to the <strong>lotus</strong>.';
}
const storageKey='lilybound:ponds:1';
let soundOn=true, cleared=new Set(), saved={}, audio, bus;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function save(){
  if(won())cleared.add(index);
  saved[index]=[...history.slice(1),state].map(s=>s.pos);
  if(!history.length||won())delete saved[index];
  try{localStorage.setItem(storageKey,JSON.stringify({current:index,cleared:[...cleared],soundOn,saved,finish:won()?history.slice(1).map(s=>s.pos).concat(state.pos):null}))}catch{}
}
function restore(){
  let data;try{data=JSON.parse(localStorage.getItem(storageKey))}catch{}
  if(!data)return;
  const valid=v=>Number.isInteger(v)&&v>=0&&v<levels.length;
  soundOn=data.soundOn!==false;
  if(Array.isArray(data.cleared))cleared=new Set(data.cleared.filter(valid));
  if(data.saved&&typeof data.saved==='object'&&!Array.isArray(data.saved))saved=data.saved;
  index=valid(data.current)?data.current:0;
  load(index,data.finish||saved[index]);
}
function load(i,path){
  index=i;history=[];state=start(i);hint=-1;
  if(Array.isArray(path)&&path.length<=count(i)+1){for(const d of path){const n=hop(state,d);if(!n)break;history.push(state);state=n}}
  setSeason(Math.floor(index/8));
}
function updateSound(){
  $('sound').setAttribute('aria-label',soundOn?'Mute sound':'Enable sound');
  $('sound').setAttribute('title',soundOn?'Mute sound (M)':'Enable sound (M)');
  $('sound').firstElementChild.innerHTML=icon(soundOn?'sound':'muted');
}
function music(){
  if(!soundOn)return false;
  try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();bus=audio.createGain();bus.gain.value=.46;bus.connect(audio.destination)}
    if(audio.state==='suspended')audio.resume().catch(()=>{});return !!bus
  }catch{return false}
}
function tone(hz,dur,volume,delay=0,finish=hz,wave='sine'){
  if(!music())return;
  const osc=audio.createOscillator(),amp=audio.createGain(),t=audio.currentTime+delay;
  osc.type=wave;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(finish,t+dur*.86);
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(volume,t+.013);amp.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(amp);amp.connect(bus);osc.start(t);osc.stop(t+dur+.02);
}
function chime(n,at=0){const f=[523.25,587.33,659.26,783.99,880,1046.50,880,783.99,659.26,587.33][n%10];tone(f,.56,.19,at);tone(f*2.005,.26,.042,at+.006)}
function toggleSound(){soundOn=!soundOn;if(bus)bus.gain.setTargetAtTime(soundOn?.46:0,audio.currentTime,.01);updateSound();if(soundOn)chime(2);save()}
$('sound').onclick=toggleSound;
const at=k=>board.querySelector(`[data-i="${k}"]`);
function animate(el,frames,duration,delay=0){if(el&&el.animate&&!reduced.matches)return el.animate(frames,{duration,delay,easing:'ease-in-out',fill:delay?'backwards':'none'})}
function burst(k,delay){
  if(reduced.matches)return;
  const root=document.createElement('div');root.className='fx';root.style.cssText=place(k,state.size);effects.append(root);
  for(let i=0;i<10;i++){
    const t=Math.PI*2*i/10,x=Math.cos(t)*(i%2?41:34),y=Math.sin(t)*(i%2?29:39);
    const dot=document.createElement('span');dot.className='spark';root.append(dot);
    animate(dot,[{opacity:0,transform:'translate(0,0) scale(.1)'},{opacity:1,offset:.25},{opacity:0,transform:`translate(${x*.01*root.clientWidth}px,${y*.01*root.clientHeight-14}px) scale(.55)`}],410+(i%3)*54,delay);
  }setTimeout(()=>root.remove(),600+delay);
}
function hopArt(from,to,back){
  let time=0;
  if(!reduced.matches){
    const n=state.size, dx=(from%n-to%n)*field.clientWidth/n,dy=(Math.floor(from/n)-Math.floor(to/n))*field.clientHeight/n;
    const distance=Math.max(Math.abs(dx),Math.abs(dy));time=Math.min(350,170+distance*.42);
    const arc=Math.min(distance*.38,field.clientHeight/n*.57);
    animate(at(to).querySelector('.frog'),[
      {transform:`translate(${dx}px,${dy}px) scale(1.08,.88)`},
      {transform:`translate(${dx*.5}px,${dy*.5-arc}px) rotate(${-Math.sign(dx)*8}deg) scale(.99,1.12)`,offset:.45},
      {transform:'translate(0,0) scale(1.13,.83)',offset:.84},
      {transform:'none'}],time);
    const ghost=document.createElement('div');ghost.className='fx';ghost.style.cssText=place(from,n);
    ghost.innerHTML='<span class="splash"></span>'+(state.pads[from]?'':art('leaf','pad'));
    effects.append(ghost);
    if(ghost.querySelector('.leaf'))animate(ghost.querySelector('.leaf'),[{transform:'translateY(-50%) scaleY(.89)',opacity:1},{transform:'translateY(-28%) scale(.5,.24)',opacity:0}],210);
    animate(ghost.querySelector('.splash'),[{transform:'scale(.36)',opacity:.8},{transform:'scale(1.32)',opacity:0}],530);
    setTimeout(()=>ghost.remove(),550);
    if(!back){burst(to,time*.75);animate($('count'),[{transform:'scale(1)'},{transform:'scale(1.16)'},{transform:'none'}],210,time*.67)}
  }
  if(back)tone(420,.19,.14,0,230);else{tone(198,.17,.22,0,510);if(!won())chime(history.length-1,time*.00068)}
}
function commit(){hint=-1;effects.replaceChildren();save();draw()}
function jump(k){
  if(won()||panel.open)return;
  const next=hop(state,k);
  if(!next){
    if(!moves(state).length)return;
    if(k===state.goal&&lifted()<count(index))$('tip').innerHTML='The lotus opens after you collect <strong>every firefly</strong>.';
    else if(k===-1)$('tip').innerHTML='No pad that way. Try a <strong>glowing pad</strong>.';
    else if(k===state.pos)$('tip').innerHTML='Tap a <strong>glowing pad</strong> or use the arrow keys to hop.';
    else $('tip').innerHTML='Hop straight to the <strong>first pad</strong>. You can only skip water.';
    const target=moves(state).find(m=>direction(m)===direction(k));
    for(const t of (target!=null?[target]:moves(state)))animate(at(t).querySelector('.ring'),[{transform:'scale(.9)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],370);
    tone(210,.17,.11,0,160);return;
  }
  const old=state;history.push(old);state=next;commit();hopArt(old.pos,state.pos,false);
  if(won()){
    [0,2,3,5].forEach((n,i)=>chime(n,.12+i*.13));
    tone(261.62,1.14,.14,.48);
    if(cleared.size===levels.length) [6,7,5].forEach((n,i)=>chime(n,.8+i*.14));
  }
}
function back(steps=1){if(!history.length)return;const from=state.pos;state=history[history.length-steps];history.length-=steps;commit();hopArt(from,state.pos,true)}
function restart(){load(index);commit();tone(320,.24,.17,0,520)}
function rewindBy(){let n=history.length-1;while(n>0&&!solve(history[n]))n--;return history.length-n}
function trap(){
  let n=rewindBy();return `No way through. Try <strong>Undo</strong>${n>1?` or <button id="rewind" class="plain">rewind ${n} hops</button>`:''}.`;
}
function suggest(){
  if(won())return;
  const path=solve(state);if(path){hint=path[0];draw();chime(4)}
  else{$('tip').innerHTML=trap();animate($('undo'),[{filter:'brightness(1)'},{filter:'brightness(1.8)'},{filter:'brightness(1)'}],460);tone(330,.2,.11,0,230)}
}
$('tip').onclick=e=>{if(e.target.id==='rewind'){back(rewindBy());suggest()}};
$('reset').onclick=restart;$('hint').onclick=suggest;$('undo').onclick=()=>back();
function travel(dir){const t=moves(state).find(k=>direction(k)===dir);if(t!=null)jump(t);else if(!won()&&moves(state).length)jump(direction(state.goal)===dir?state.goal:-1)}
let drag=null,swiped=false;
board.addEventListener('pointerdown',e=>{swiped=false;if(e.isPrimary)drag={x:e.clientX,y:e.clientY,id:e.pointerId}});
window.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;drag=null;
  if(Math.max(Math.abs(x),Math.abs(y))>28){swiped=true;travel(Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up')}
});
window.addEventListener('pointercancel',()=>drag=null);
board.addEventListener('click',e=>{if(swiped&&e.detail){swiped=false;return}const el=e.target.closest('.tile');if(el){const key=e.detail===0;jump(+el.dataset.i);if(key)board.focus({preventScroll:true})}});
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||panel.open||e.repeat)return;
  const k=e.key.toLowerCase(),dir={arrowup:'up',w:'up',arrowright:'right',d:'right',arrowdown:'down',s:'down',arrowleft:'left',a:'left'}[k];
  if(dir){e.preventDefault();travel(dir)}else if(k==='z'||k==='backspace'){e.preventDefault();back()}else if(k==='r')restart();else if(k==='h')suggest();else if(k==='m')toggleSound();
});
// Trace the player's solution, illuminating each return to a double leaf.
function wake(){
  const n=state.size,route=[...history.map(s=>s.pos),state.pos];
  const xy=i=>[(i%n+.5)*100/n,(Math.floor(i/n)+.5)*100/n];
  const trail=route.map(k=>xy(k).join(',')).join(' ');
  const points=route.slice(0,-1).map((k,i)=>{
    const [x,y]=xy(k);return `<g class="ember" style="--delay:${.19+i*1.02/route.length}s"><ellipse cx="${x}" cy="${y}" rx="1.45" ry="1.72" fill="#ffdf57"/><ellipse cx="${x}" cy="${y}" rx=".92" ry="1.11" fill="#fffcd0"/></g>`;
  }).join('');
  board.insertAdjacentHTML('afterbegin',`<svg id="wake" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#ffe385" stroke-width=".42" stroke-linejoin="round" stroke-linecap="round" points="${trail}" pathLength="100"/>${points}</svg>`);
  animate(board.querySelector('.bloom'),[{transform:'scale(.7)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],630,330);
  burst(state.pos,1120);
}
function selectLevel(i){
  if(panel.open)panel.close();
  load(i,saved[i]);commit();chime(0);animate(board,[{opacity:.1,transform:'scale(.98)'},{opacity:1,transform:'none'}],245);
}
function sheet(title,contents,style){
  panel.className=style;
  panel.innerHTML=`<button id="dismiss" aria-label="Close" class="round"><i>${icon('close')}</i></button><h2 id="panelTitle">${title}</h2>${contents}`;
  $('dismiss').onclick=()=>panel.close();panel.showModal();panel.scrollTop=0;
  animate(panel,[{opacity:0,transform:'translateY(9px) scale(.97)'},{opacity:1,transform:'none'}],160);
}
function map(){
  const list=chapters.map((c,k)=>{
    const buttons=titles.slice(8*k,8*k+8).map((name,j)=>{
      const i=k*8+j,done=cleared.has(i),active=i===index;
      return `<button class="mapTile${done?' done':''}${active?' active':''}" data-level="${i}" aria-label="Level ${i+1}: ${name}${done?', cleared':saved[i]?', in progress':''}" title="${name}" ${active?'aria-current="true"':''}>${i+1}${done?`<i>${icon('check')}</i>`:saved[i]?'<b></b>':''}</button>`;
    }).join('');
    return `<section class="chapter"><h3>${c}</h3><div class="shelf">${buttons}</div></section>`;
  }).join('');
  sheet('Levels',`<div class="sub">${cleared.size} of ${levels.length} ponds cleared</div>${list}<p id="levelName" aria-live="polite">${index+1} · ${titles[index]}</p>`,'atlas');
  for(const el of panel.querySelectorAll('[data-level]')){
    const i=+el.dataset.level;
    el.onfocus=el.onmouseenter=()=>{$('levelName').textContent=(i+1)+' · '+titles[i]};
    el.onclick=()=>selectLevel(i);
  }
}
function help(){
  const rows=[['frog','Hop in a straight line','Tap a glowing pad or swipe. You land on the first pad up, down, left or right.'],['pad','Watch your path','The leaf you leave behind sinks. You can cross open water, but not another pad.'],['bug','Gather the fireflies','Each hop collects one. Stacked leaves have two, so come back for the second.'],['lotus','Finish on the lotus','It blocks your way until you have all the fireflies. Save a straight hop to it.']];
  sheet('How to play',rows.map(([s,h,p])=>`<div class="lesson"><div>${Art[s]}</div><p><strong>${h}</strong>${p}</p></div>`).join('')+`<p class="keys">Arrows or WASD to hop &nbsp;·&nbsp; Z undo &nbsp;·&nbsp; R restart &nbsp;·&nbsp; H hint</p><button id="gotIt">Got it</button>`,'rules');
  $('gotIt').onclick=()=>panel.close();
}
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)panel.close();
});
$('levels').onclick=map;$('help').onclick=help;
$('replay').onclick=restart;
$('next').onclick=()=>{if(index===levels.length-1)map();else selectLevel(index+1)};
window.addEventListener('keydown',e=>{
  if(panel.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.defaultPrevented)return;
  if(e.key==='?')help();
  else if(e.key.toLowerCase()==='l')map();
  else if(won()&&e.key==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('next').click()}
});
restore();draw();
})();
