// Live Sinera Koç in the hero. The card shows the 90-day plan until the server says
// the chat is open; ?koc=<trial code> opens it for testing. The chat stays in this tab's memory.
(function(){
var k=document.getElementById("koc-canli");if(!k||!window.fetch)return;
var URL_="/sb/functions/v1/koc-tanitim/",kod=new URLSearchParams(location.search).get("koc")||undefined;
var q=function(s){return k.querySelector(s)},govde=q(".kc-govde"),form=q("form"),alan=q("textarea"),dugme=q(".kc-gonder"),durum=q(".kc-durum"),hazir=q(".kc-hazir"),not_=q(".kc-not"),sekmeler=k.querySelectorAll("[role=tab]");
var sohbet=[],mesgul=false,bitti=false,onerildi=false,izletildi=false;
function iste(b){b.kod=kod;return fetch(URL_,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function sec(i,odak){sekmeler.forEach(function(s,n){var a=n===i;s.setAttribute("aria-selected",a);s.tabIndex=a?0:-1;document.getElementById(s.getAttribute("aria-controls")).hidden=!a;if(a&&odak)s.focus()})}
sekmeler.forEach(function(s,n){s.addEventListener("click",function(){sec(n)});s.addEventListener("keydown",function(e){if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();sec(1-n,true)}})});
function balon(m,sinif){var d=document.createElement("div");d.className="kc-b "+sinif;d.textContent=m;govde.appendChild(d);govde.scrollTop=govde.scrollHeight;return d}
function hal(h,m){k.classList.toggle("kc-dusunuyor",h);durum.textContent=m}
function boy(){alan.style.height="auto";alan.style.height=Math.min(alan.scrollHeight+2,110)+"px";dugme.disabled=mesgul||bitti||!alan.value.trim()}
function dugmeEkle(m,h){var a=document.createElement("a");a.href=h;a.className="kc-basvur";a.textContent=m;if(h[0]!=="#")a.target="_blank";govde.appendChild(a);govde.scrollTop=govde.scrollHeight}
function basvuru(){dugmeEkle("Başvuru formuna gidin","#basvuru")}
function hata(m,geri,son){sohbet.pop();balon(m,"kc-hata");if(son){bitti=true;alan.disabled=true;basvuru()}else if(!alan.value)alan.value=geri}
function gonder(m,secili){m=m.trim();if(!m||mesgul||bitti)return;
  mesgul=true;hazir.hidden=true;alan.value="";boy();balon(m,"kc-z");sohbet.push({rol:"ziyaretci",metin:m});hal(true,"yazıyor…");
  iste({sohbet:sohbet}).then(function(c){
    if(c.metin){sohbet.push({rol:"koc",metin:c.metin});balon(c.metin,"kc-k");if(sohbet.length>=24){bitti=true;alan.disabled=true;basvuru()}else{if(!izletildi&&(sohbet.length>=6||/örnek yazışma/i.test(c.metin))){izletildi=true;dugmeEkle("Örnek yazışmayı izleyin","/demo/")}if(!onerildi&&/başvuru form/i.test(c.metin)){onerildi=true;basvuru()}}if(secili&&!bitti&&hazir.querySelector("button:not([hidden])")){govde.appendChild(hazir);hazir.hidden=false;govde.scrollTop=govde.scrollHeight}}
    else hata(c.hata||"Şu anda cevap veremiyorum.",m,c.bitti||c.kapali)
  }).catch(function(){hata("Bağlantı kurulamadı. Lütfen tekrar deneyin.",m)}).then(function(){mesgul=false;hal(false,"yapay zekâ satış koçu");boy()})}
form.addEventListener("submit",function(e){e.preventDefault();gonder(alan.value)});
alan.addEventListener("input",boy);
alan.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();gonder(alan.value)}});
hazir.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){if(mesgul||bitti)return;b.hidden=true;gonder(b.textContent,true)})});
iste({islem:"durum"}).then(function(c){if(c.acik){k.classList.add("kc-acik");sec(0);boy()}}).catch(function(){});
})();
