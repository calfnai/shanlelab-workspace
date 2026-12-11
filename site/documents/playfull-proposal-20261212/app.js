(() => {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')];
  const dots = document.querySelector('.page-dots');
  const count = document.querySelector('#page-count');
  document.querySelector('#print').addEventListener('click', () => window.print());
  slides.forEach((slide, index) => {
    const link = document.createElement('a');
    link.href = `#${slide.id}`;
    link.setAttribute('aria-label', `第 ${index + 1} 页`);
    dots.append(link);
  });
  const links = [...dots.querySelectorAll('a')];
  let active = 0;
  const setActive = index => {
    active = index;
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    links.forEach((link, i) => link.setAttribute('aria-current', i === index ? 'true' : 'false'));
  };
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (visible.length) setActive(slides.indexOf(visible[0].target));
  }, {rootMargin: '-55px 0px -15% 0px', threshold: [0, 0.15, 0.35, 0.6]});
  slides.forEach(slide => observer.observe(slide));
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const delta = ['ArrowDown', 'ArrowRight', 'PageDown'].includes(event.key) ? 1 : ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(slides.length - 1, active + delta));
    slides[next].scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    setActive(next);
  });
  setActive(0);
})();

(() => {const dialog=document.getElementById("art-dialog");if(!dialog)return;const picture=dialog.querySelector("img");document.querySelectorAll(".direction-art img,.evidence-grid .tuntun-images img").forEach(img=>{img.tabIndex=0;img.setAttribute("role","button");img.setAttribute("aria-label",img.alt+"，打开大图");const open=()=>{picture.src=img.currentSrc||img.src;picture.alt=img.alt;dialog.showModal();};img.addEventListener("click",open);img.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});});dialog.querySelector("button").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});})();

(() => {const controls=[...document.querySelectorAll("[data-direction]")];const choices={a:{file:"assets/direction-a.webp",width:2172,height:724,boxes:["0 0 794 724","794 0 742 724"]},b:{file:"assets/direction-b.webp",width:2146,height:733,boxes:["0 0 827 733","827 0 685 733"]}};const select=key=>{const c=choices[key];const heading=document.querySelector("#application .eyebrow");if(heading)heading.textContent=key.toUpperCase()+" 组 / 官方原包上的定位示意";document.querySelectorAll(".application-art svg[data-piece]").forEach(svg=>{const i=Number(svg.dataset.piece)-1;svg.setAttribute("viewBox",c.boxes[i]);const im=svg.querySelector("image");im.setAttribute("href",c.file);im.setAttribute("width",c.width);im.setAttribute("height",c.height);});const pack=document.querySelector(".package-pieces img");if(pack){pack.src=c.file;pack.alt=key.toUpperCase()+"组三枚贴饰包装排布候选";}controls.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.direction===key)));};controls.forEach(button=>button.addEventListener("click",()=>select(button.dataset.direction)));})();
