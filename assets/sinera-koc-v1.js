// Sinera Koç section on the home page: greeting on scroll and the live sample chat.
// Served as a file because the site CSP (script-src 'self') blocks inline scripts.
(function(){var s=document.getElementById("sinera-koc");if(!s||!("IntersectionObserver" in window))return;
var t;new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){s.classList.remove("nf-hello");void s.offsetWidth;s.classList.add("nf-hello");clearTimeout(t);t=setTimeout(function(){s.classList.remove("nf-hello")},2600)}})},{threshold:0.35}).observe(s)})();

(function(){
var c=document.getElementById("koc-chat");if(!c)return;
var body=c.querySelector(".nc-body"),inp=c.querySelector(".nc-input"),send=c.querySelector(".nc-send"),st=c.querySelector(".nc-st"),tabs=c.querySelectorAll(".nc-tabs button");
var data=[].map.call(c.querySelectorAll(".nc-conv"),function(cv){return{title:cv.getAttribute("data-title"),msgs:[].map.call(cv.querySelectorAll(".nb"),function(b){return{n:b.classList.contains("nb-n"),t:b.textContent,e:b.hasAttribute("data-eureka")}})}});
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var run=0,started=false,cur=0,lab=c.querySelector(".nc-state");
function mood(m,t){c.classList.remove("st-wait","st-talk","st-eureka","talk");if(m)c.classList.add("st-"+m);lab.textContent=t}
function sleep(ms,id){return new Promise(function(r,x){setTimeout(function(){id===run?r():x()},ms)})}
function bub(n){var d=document.createElement("div");d.className="nb "+(n?"nb-n":"nb-s");body.appendChild(d);return d}
function down(){body.scrollTop=body.scrollHeight}
function sel(i){tabs.forEach(function(b,k){b.setAttribute("aria-selected",k===i?"true":"false")})}
async function play(i,id,fresh){
  cur=i;sel(i);if(fresh)body.innerHTML="";var d=document.createElement("p");d.className="nc-day";d.textContent=data[i].title;body.appendChild(d);down();
  await sleep(fresh?600:1200,id);
  for(var m of data[i].msgs){
    if(m.n){mood("wait","Sinera Koç düşünüyor…");st.textContent="yazıyor…";await sleep(900,id);mood("talk","Sinera Koç yazıyor…")}
    else{mood("wait","Satıcı yazıyor…")}
    var bb=bub(m.n);bb.classList.add("nc-caret");down();
    for(var k=1;k<=m.t.length;k++){bb.textContent=m.t.slice(0,k);if(k%6===0)down();await sleep(m.n?18+Math.random()*22:30+Math.random()*45,id)}
    bb.classList.remove("nc-caret");down();st.textContent="satış pratiği koçu";
    if(m.e){mood("eureka","Eureka!");await sleep(2600,id)}
    mood("",m.n?"Sinera Koç dinliyor":"Sinera Koç okuyor…");await sleep(m.n?1500:700,id);
  }
  await sleep(2500,id);
}
async function loop(start){var id=++run;mood("","Sinera Koç dinliyor");st.textContent="satış pratiği koçu";inp.textContent="Mesajını yaz…";inp.classList.remove("on","nc-caret");
  try{var i=start,f=true;for(;;){await play(i,id,f);i=(i+1)%data.length;f=(i===start)}}catch(e){}}
tabs.forEach(function(b,k){b.addEventListener("click",function(){loop(k)})});
body.innerHTML="";
if("IntersectionObserver" in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){loop(0)}else{run++;body.innerHTML="";mood("","Sinera Koç dinliyor")}})},{threshold:0.4}).observe(c)}else loop(0);
})();
