/* портфолио · интерактив */
(function(){
  "use strict";

  /* шапка: тень при скролле */
  const header=document.querySelector(".site-header");
  addEventListener("scroll",()=>header.classList.toggle("scrolled",scrollY>10),{passive:true});

  /* мобильное меню */
  const burger=document.getElementById("burger"),nav=document.getElementById("nav");
  burger.addEventListener("click",()=>{burger.classList.toggle("open");nav.classList.toggle("open");});
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{burger.classList.remove("open");nav.classList.remove("open");}));

  /* появление секций */
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target);}
  }),{threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));

  /* подсветка активного пункта меню */
  const links=[...nav.querySelectorAll("a")];
  const secIo=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting)links.forEach(l=>l.classList.toggle("active",l.getAttribute("href")==="#"+e.target.id));
  }),{rootMargin:"-40% 0px -55% 0px"});
  document.querySelectorAll("section[id]").forEach(s=>secIo.observe(s));

  /* счётчики */
  const nIo=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;nIo.unobserve(e.target);
    const el=e.target,end=+el.dataset.count,t0=performance.now(),dur=1200;
    (function tick(t){const p=Math.min((t-t0)/dur,1);
      el.textContent=Math.round(end*(1-Math.pow(1-p,3)));
      if(p<1)requestAnimationFrame(tick);})(t0);
  }),{threshold:.6});
  document.querySelectorAll(".stat-num").forEach(el=>nIo.observe(el));

  /* терминал: построчный вывод */
  const lines=[...document.querySelectorAll(".term-body p")];
  const tIo=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;tIo.unobserve(e.target);
    lines.forEach((p,i)=>setTimeout(()=>p.classList.add("shown"),450*i+300));
  }),{threshold:.4});
  const term=document.querySelector(".term");if(term)tIo.observe(term);

  /* демо-форма */
  const form=document.getElementById("contact-form");
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const btn=form.querySelector("button"),note=form.querySelector(".form-note");
    btn.textContent="Отправлено ✓";btn.disabled=true;
    note.textContent="Спасибо! В боевой версии письма уходят на почту или в Telegram-бот.";
  });
})();
