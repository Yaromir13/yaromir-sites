/* «Зерно» · каталог + корзина */
(function(){
"use strict";

/* ── товары ── */
const PRODUCTS=[
 {id:1,name:"Иргачефф G1",origin:"Эфиопия · мытая",cat:"filter",notes:"Жасмин, персик, бергамот",price:990,weight:"250 г",emoji:"🌸",bg:"linear-gradient(135deg,#f3e2c8,#e3b98a)",badge:"Хит",hit:true},
 {id:2,name:"Уила Эль-Параисо",origin:"Колумбия · мытая",cat:"espresso",notes:"Карамель, красный апельсин, какао",price:890,weight:"250 г",emoji:"🍊",bg:"linear-gradient(135deg,#f6d9b5,#d99a5b)",badge:""},
 {id:3,name:"Ньери AA",origin:"Кения · мытая",cat:"filter",notes:"Чёрная смородина, грейпфрут",price:1090,weight:"250 г",emoji:"🫐",bg:"linear-gradient(135deg,#e5d5ee,#b392cf)",badge:"Новинка"},
 {id:4,name:"Серрадо natural",origin:"Бразилия · натуральная",cat:"espresso",notes:"Фундук, шоколад, плотное тело",price:750,weight:"250 г",emoji:"🍫",bg:"linear-gradient(135deg,#e8cdb4,#a9744f)",badge:""},
 {id:5,name:"Антигуа",origin:"Гватемала · мытая",cat:"espresso",notes:"Миндаль, слива, пряности",price:860,weight:"250 г",emoji:"🌰",bg:"linear-gradient(135deg,#ecd9c0,#c08d5e)",badge:""},
 {id:6,name:"Ньямасеке",origin:"Руанда · мытая",cat:"filter",notes:"Лайм, тростниковый сахар",price:940,weight:"250 г",emoji:"🍋",bg:"linear-gradient(135deg,#eee7c2,#cdb661)",badge:""},
 {id:7,name:"Калимо Swiss Water",origin:"Колумбия · без кофеина",cat:"decaf",notes:"Молоко, мёд, мягкая кислотность",price:920,weight:"250 г",emoji:"🌙",bg:"linear-gradient(135deg,#d8d3ea,#8f86b8)",badge:""},
 {id:8,name:"Декаф-бленд «Вечер»",origin:"Бразилия / Перу",cat:"decaf",notes:"Какао, финик, без горечи",price:790,weight:"250 г",emoji:"🌌",bg:"linear-gradient(135deg,#cfd4dd,#6b7280)",badge:""}
];
const fmt=n=>n.toLocaleString("ru-RU")+" ₽";

/* ── рендер каталога ── */
const grid=document.getElementById("grid");
grid.innerHTML=PRODUCTS.map(p=>`
 <article class="card" data-cat="${p.cat}">
  <div class="card-img" style="background:${p.bg}">
   ${p.badge?`<span class="badge ${p.hit?"hit":""}">${p.badge}</span>`:""}${p.emoji}
  </div>
  <div class="card-body">
   <span class="card-origin">${p.origin}</span>
   <h3>${p.name}</h3>
   <p class="card-notes">${p.notes} · ${p.weight}</p>
   <div class="card-row">
    <span class="price">${fmt(p.price)}</span>
    <button class="add" data-id="${p.id}">В корзину</button>
   </div>
  </div>
 </article>`).join("");

/* ── фильтр по категориям ── */
document.getElementById("filters").addEventListener("click",e=>{
 const b=e.target.closest(".chip");if(!b)return;
 document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("active",c===b));
 const cat=b.dataset.cat;
 document.querySelectorAll(".card").forEach(c=>c.classList.toggle("hide",cat!=="all"&&c.dataset.cat!==cat));
});

/* ── корзина ── */
let cart={};
try{cart=JSON.parse(localStorage.getItem("zerno-cart"))||{}}catch(e){cart={}}
const save=()=>localStorage.setItem("zerno-cart",JSON.stringify(cart));

const cartEl=document.getElementById("cart"),overlay=document.getElementById("overlay");
const body=document.getElementById("cart-body"),countEl=document.getElementById("cart-count"),totalEl=document.getElementById("cart-total");

function render(){
 const ids=Object.keys(cart).filter(id=>cart[id]>0);
 const count=ids.reduce((s,id)=>s+cart[id],0);
 const total=ids.reduce((s,id)=>s+PRODUCTS.find(p=>p.id==id).price*cart[id],0);
 countEl.textContent=count;totalEl.textContent=fmt(total);
 body.innerHTML=count?ids.map(id=>{
  const p=PRODUCTS.find(x=>x.id==id);
  return `<div class="ci">
   <div class="ci-img" style="background:${p.bg}">${p.emoji}</div>
   <div><h4>${p.name}</h4><span class="ci-price">${fmt(p.price)} · ${p.weight}</span></div>
   <div class="qty"><button data-dec="${id}">−</button><b>${cart[id]}</b><button data-inc="${id}">+</button></div>
   <button class="ci-del" data-del="${id}">удалить</button>
  </div>`;}).join(""):`<p class="cart-empty">Корзина пуста.<br>Самое время выбрать зерно 🌱</p>`;
 save();
}

grid.addEventListener("click",e=>{
 const b=e.target.closest(".add");if(!b)return;
 const id=b.dataset.id;cart[id]=(cart[id]||0)+1;render();
 b.textContent="Добавлено ✓";b.classList.add("added");
 setTimeout(()=>{b.textContent="В корзину";b.classList.remove("added")},1200);
 countEl.classList.remove("pop");void countEl.offsetWidth;countEl.classList.add("pop");
 toast("Добавлено в корзину");
});

body.addEventListener("click",e=>{
 const t=e.target;
 if(t.dataset.inc){cart[t.dataset.inc]++;render()}
 if(t.dataset.dec){cart[t.dataset.dec]--;if(cart[t.dataset.dec]<=0)delete cart[t.dataset.dec];render()}
 if(t.dataset.del){delete cart[t.dataset.del];render()}
});

/* ── открытие/закрытие ── */
const open=()=>{cartEl.classList.add("open");overlay.classList.add("show")};
const close=()=>{cartEl.classList.remove("open");overlay.classList.remove("show")};
document.getElementById("cart-open").addEventListener("click",open);
document.getElementById("cart-close").addEventListener("click",close);
overlay.addEventListener("click",close);
addEventListener("keydown",e=>e.key==="Escape"&&close());

/* ── оформление ── */
document.getElementById("checkout").addEventListener("click",()=>{
 if(!Object.keys(cart).length){toast("Сначала добавьте кофе 🙂");return}
 cart={};render();close();toast("Заказ оформлен! (демо)");
});

/* ── подписка ── */
document.getElementById("subs-form").addEventListener("submit",e=>{
 e.preventDefault();document.getElementById("subs-ok").hidden=false;
});

/* ── тост ── */
let toastEl,tTimer;
function toast(msg){
 toastEl=toastEl||Object.assign(document.createElement("div"),{className:"toast"});
 toastEl.textContent=msg;document.body.append(toastEl);
 requestAnimationFrame(()=>toastEl.classList.add("show"));
 clearTimeout(tTimer);tTimer=setTimeout(()=>toastEl.classList.remove("show"),2200);
}

render();
})();
