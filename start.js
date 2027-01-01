'use strict';
/* Öffnet das verschlüsselte Kochbuch. Der Schlüssel bleibt nur auf diesem Gerät (nicht auslesbar in IndexedDB). */
(()=>{
const $=i=>document.getElementById(i),tor=$('tor'),mel=$('mel');
const db=f=>new Promise((ok,no)=>{const r=indexedDB.open('kochbuch',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onerror=()=>no(r.error);
 r.onsuccess=()=>{const d=r.result,t=d.transaction('s','readwrite'),q=f(t.objectStore('s'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
/* Aufbau buch.bin: 16 Byte Salz, 4 Byte Runden, 12 Byte Startwert, Rest AES-256-GCM (gzip) */
let paket=null;
const holen=async()=>{if(paket)return paket;const r=await fetch('buch.bin');if(!r.ok)throw Error('laden');return paket=new Uint8Array(await r.arrayBuffer())};
const ableiten=async(pw,b)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.toLowerCase().replace(/[^a-z0-9]/g,'')),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b.slice(0,16),iterations:new DataView(b.buffer).getUint32(16)},k,{name:'AES-GCM',length:256},false,['decrypt'])};
const entschl=async(k,b)=>{const z=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(20,32)},k,b.slice(32));
 return new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
function zeigen(d){
 const n=new DataView(d.buffer).getUint32(0),J=JSON.parse(new TextDecoder().decode(d.subarray(4,4+n)));let p=4+n;const U={};
 for(const[name,typ,len]of J.dateien){U[name]=URL.createObjectURL(new Blob([d.subarray(p,p+len)],{type:typ}));p+=len}
 const s=document.createElement('style');s.textContent=J.css.replace(/url\((img|schrift)\/([^)]+)\)/g,(_,o,x)=>`url(${U[o+'/'+x]})`);
 $('tor-css').remove();document.head.append(s);document.body.innerHTML=J.html;window.BILD=x=>U['img/'+x+'.webp'];
 const j=document.createElement('script');j.textContent=J.js;document.body.append(j);
}
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,handy=/iPhone|iPad|iPod/.test(navigator.userAgent);
const formular=()=>{$('weg').hidden=true;$('f').hidden=false};
$('hier').onclick=()=>{formular();$('pw').focus()};
$('f').onsubmit=async e=>{e.preventDefault();const a=$('auf');a.disabled=true;mel.textContent='Einen Moment …';
 let b;try{b=await holen()}catch(x){mel.textContent='Das Buch ließ sich nicht laden. Für das erste Öffnen brauchst du Internet.';a.disabled=false;return}
 let k,d;try{k=await ableiten($('pw').value,b);d=await entschl(k,b)}catch(x){mel.textContent='Das Passwort stimmt nicht.';a.disabled=false;$('pw').select();return}
 try{await db(s=>s.put(k,'k'))}catch(x){}
 try{navigator.storage?.persist?.()}catch(x){}
 zeigen(d)};
(async()=>{
 let k=null;try{k=await db(s=>s.get('k'))}catch(x){}
 if(k)try{return zeigen(await entschl(k,await holen()))}catch(x){if(!paket)mel.textContent='Das Buch ließ sich nicht laden. Bitte einmal mit Internet öffnen.'}
 tor.hidden=false;if(handy&&!app)$('weg').hidden=false;else formular();
})();
/* Offline-Speicher und neue Fassungen */
if('serviceWorker'in navigator){
 let alt=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!alt){alt=true;return}if($('neu'))return;const b=document.createElement('button');b.id='neu';b.textContent='Neue Fassung da. Tippen zum Laden.';
  b.style.cssText='position:fixed;z-index:99;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);font:16px/1.3 inherit;padding:12px 18px;border:0;border-radius:12px;background:#f8f3e8;color:#3b362f;box-shadow:0 4px 14px #0007;width:max-content;max-width:90vw';b.onclick=()=>location.reload();document.body.append(b)});
}
})();
