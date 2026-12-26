const menu=document.querySelector('#mobileMenu');
const toggle=document.querySelector('#menuToggle');
document.querySelector('#year').textContent=String(new Date().getFullYear());
toggle.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));});
menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');}));

const shotDialog=document.querySelector('#screenshotDialog');
if(shotDialog){
  const expanded=document.querySelector('#expandedShot');
  document.querySelectorAll('.shot-open').forEach(button=>button.addEventListener('click',()=>{expanded.src=button.dataset.shot;expanded.alt=button.querySelector('img').alt;shotDialog.showModal();}));
  shotDialog.querySelector('.shot-close').addEventListener('click',()=>shotDialog.close());
  shotDialog.addEventListener('click',event=>{if(event.target===shotDialog)shotDialog.close();});
}

const previews = [...document.querySelectorAll('.devices .shot-open')];
const switches = [...document.querySelectorAll('[data-screen]')];
function selectScreen(current) {
  previews.forEach((button, index) => {
    const position=(index-current+previews.length)%previews.length;
    button.dataset.pos=position;
    button.inert=position===2;
    button.tabIndex=position===0?0:-1;
    button.setAttribute('aria-hidden',String(position!==0));
  });
  switches.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===current)));
}
switches.forEach((button,index)=>button.addEventListener('click',()=>selectScreen(index)));
previews.forEach((button,index)=>button.addEventListener('click',event=>{
  if(button.dataset.pos!=='0'){event.stopImmediatePropagation();selectScreen(index)}
}, true));
selectScreen(0);
function closeMenu() {
  menu.hidden=true;
  toggle.setAttribute('aria-expanded','false');
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!menu.hidden){closeMenu();toggle.focus()}
});
matchMedia('(min-width:991px)').addEventListener('change',closeMenu);

// Featured slides only move on request.
const scenes = [...document.querySelectorAll('[data-scene]')];
const featureRegion = document.querySelector('.premiere');
let current = 0;
function changeScene(index) {
  current = (index + scenes.length) % scenes.length;
  scenes.forEach((button, i) => {
    const active = i === current;
    button.setAttribute('aria-pressed', String(active));
    document.querySelector('[data-art="'+i+'"]').classList.toggle('selected',active);
    document.querySelector('[data-feature="'+i+'"]').hidden = !active;
  });
}
scenes.forEach((button,i) => {
  button.addEventListener('click', () => changeScene(i));
  button.addEventListener('keydown',event => {
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    changeScene(i + (event.key==='ArrowLeft'?-1:1));
    scenes[current].focus();
  });
});
function allowSwipe(element, callback) {
  let start;
  element.addEventListener('touchstart', e => {
    start = e.touches.length===1 ? e.touches[0] : null;
  }, {passive:true});
  element.addEventListener('touchcancel',()=>start=null);
  element.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5) callback(dx<0?1:-1);
  }, {passive:true});
}
allowSwipe(featureRegion, step=>changeScene(current+step));
allowSwipe(document.querySelector('.devices'),step=>{
 const index=switches.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 selectScreen((index+step+switches.length)%switches.length);
});
const viewButtons = [...document.querySelectorAll('[data-view]')];
const caption = document.querySelector('#preview-caption');
const tvHint = caption.textContent;
function changeView(view) {
  viewButtons.forEach(button=>{
    const active=button.dataset.view===view;
    button.setAttribute('aria-pressed',String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden=!active;
  });
  caption.textContent=view==='tv'?tvHint:'Elige una pantalla y toca la captura central para ampliarla.';
}
viewButtons.forEach(button=>button.addEventListener('click',()=>changeView(button.dataset.view)));
document.querySelectorAll('.try-demo').forEach(link=>link.addEventListener('click',()=>changeView('tv')));
if(location.hash==='#experiencia')changeView('phone');
window.addEventListener('hashchange',()=>{if(location.hash==='#experiencia')changeView('phone')});

const track=document.querySelector('#cinema-posters');
const railButtons=[...document.querySelectorAll('[data-step]')];
function checkRail() {
  railButtons[0].disabled = track.scrollLeft<=1;
  railButtons[1].disabled = track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
}
railButtons.forEach(button=>button.addEventListener('click',()=>{
  const card=track.querySelector('figure:not([hidden])');
  if(!card)return;
  const width = card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
  track.scrollBy({left:Number(button.dataset.step)*Math.max(1,Math.floor((track.clientWidth+1)/width))*width,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}));
track.addEventListener('scroll',checkRail,{passive:true});
new ResizeObserver(checkRail).observe(track);
new MutationObserver(()=>{track.scrollLeft=0;checkRail()}).observe(track,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
checkRail();

const header=document.querySelector('#top');
const links=[...header.querySelectorAll('.navlinks a')];
let pending=false;
function syncNavigation(){
  pending=false;
  header.classList.toggle('scrolled',scrollY>36);
  const active=links.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top<=innerHeight*.33).at(-1)||links[0];
  links.forEach(link=>link.classList.toggle('current',link===active));
}
window.addEventListener('scroll',()=>{
  if(!pending){pending=true;requestAnimationFrame(syncNavigation)}
},{passive:true});
syncNavigation();
document.addEventListener('click',e=>{
  if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))closeMenu();
});
new MutationObserver(()=>{
  toggle.setAttribute('aria-label',menu.hidden?'Abrir menú':'Cerrar menú');
  header.classList.toggle('opened',!menu.hidden);
}).observe(menu,{attributes:true,attributeFilter:['hidden']});
