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
