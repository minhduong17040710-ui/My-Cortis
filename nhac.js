/* ============================================================
   NHẠC DÙNG CHUNG CHO CẢ WEB (kho nhạc + trình phát nền), chỉ một file này.

   Thêm nhạc nền cho một trang mới: chép đúng 1 dòng vào <head> của trang đó
       <script src="nhac.js" data-phat></script>
   Trang vào là tự phát một bài ngẫu nhiên (hết bài thì sang bài ngẫu nhiên khác).

   Muốn có nút chuyển sang bài ngẫu nhiên khác: thêm thuộc tính data-nhac-next
   vào bất kỳ phần tử nào, ví dụ  <span data-nhac-next>...</span>
   (rê chuột vào sẽ thấy tên bài đang phát).

   Trang KHÔNG muốn tự phát (như trang Cài đặt): nạp nhac.js nhưng bỏ chữ data-phat.
   Chỉ các bài đã thêm ở Cài đặt > Playlist và chưa bị ẩn mới được phát.

   Dùng bằng code (hiếm khi cần): NHAC.start()  NHAC.next()  NHAC.stop()
   ============================================================ */
/* Kho nhạc dùng chung cho trang chủ và trang Cài đặt.
   File mp3/mp4 được lưu ngay trong trình duyệt (IndexedDB), chỉ có trên máy và trình duyệt này.
   - "songs": thông tin bài (id, t, name, artist, h = ẩn khỏi trang chủ, v = là video, size)
   - "files": file gốc, tách riêng để danh sách tải nhanh dù file nặng */
var MUS=(function(){
var db=null,waiting=[],opening=false;
function flush(v){var a=waiting;waiting=[];opening=false;a.forEach(function(f){f(v)})}
function open(cb){
 if(db)return cb(db);
 waiting.push(cb);if(opening)return;opening=true;
 var r;try{r=indexedDB.open("so-tien-nhac",1)}catch(e){return flush(null)}
 r.onupgradeneeded=function(){var d=r.result;
  if(!d.objectStoreNames.contains("songs"))d.createObjectStore("songs",{keyPath:"id"});
  if(!d.objectStoreNames.contains("files"))d.createObjectStore("files")};
 r.onsuccess=function(){db=r.result;db.onclose=function(){db=null};flush(db)};
 r.onerror=r.onblocked=function(){flush(null)}}
// chạy một giao dịch; done(ok, kết quả) chỉ được gọi đúng một lần
function tx(mode,fn,done){open(function(d){
 if(!d)return done(false);
 var t,res,fin=false;
 function end(ok,v){if(fin)return;fin=true;done(ok,v)}
 try{t=d.transaction(["songs","files"],mode);res=fn(t.objectStore("songs"),t.objectStore("files"))}catch(e){return end(false)}
 t.oncomplete=function(){end(true,res&&res.result)};
 t.onerror=t.onabort=function(){end(false)}})}
return{
 // danh sách thông tin bài, cũ trước mới sau
 all:function(cb){tx("readonly",function(s){return s.getAll()},function(ok,v){cb(ok?(v||[]).sort(function(a,b){return a.t-b.t}):[])})},
 // lưu bài mới (thông tin + file) trong một giao dịch, cb(true/false)
 add:function(meta,file,cb){tx("readwrite",function(s,f){s.put(meta);f.put(file,meta.id)},function(ok){cb&&cb(ok)})},
 // cập nhật thông tin (không động tới file)
 upd:function(meta,cb){tx("readwrite",function(s){s.put(meta)},function(ok){cb&&cb(ok)})},
 del:function(id,cb){tx("readwrite",function(s,f){s.delete(id);f.delete(id)},function(ok){cb&&cb(ok)})},
 // lấy file gốc của một bài, cb(file hoặc null)
 file:function(id,cb){tx("readonly",function(s,f){return f.get(id)},function(ok,v){cb(ok&&v?v:null)})}
}})();

/* ---------- Trình phát nền (xem hướng dẫn ở đầu file) ---------- */
var NHAC=(function(){
var au=null,list=[],cur=-1,url=null,fails=0,stamp=0,waiting=false,started=false,els=[];
function audio(){if(!au){au=new Audio();au.preload="auto";au.onended=next;au.onerror=function(){fails++;if(fails<=list.length)next()}}return au}
function pick(){var n=list.length;if(!n)return-1;if(n===1)return 0;var i;do{i=Math.floor(Math.random()*n)}while(i===cur);return i}
function setTitle(t){els.forEach(function(e){e.title=t})}
function play(i){
 if(i<0)return;cur=i;var m=list[i];
 MUS.file(m.id,function(f){
  if(!started)return;
  if(!f){fails++;if(fails<=list.length)next();return}
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(f);audio().src=url;setTitle(m.name+(m.artist?" · "+m.artist:""));
  var p=au.play();
  if(p&&p.then)p.then(function(){fails=0}).catch(function(e){if(e&&e.name==="NotAllowedError")wait()})})}
function next(){play(pick())}
// trình duyệt có thể chặn tự phát tiếng khi bạn chưa chạm vào trang: lần chạm đầu tiên sẽ bật nhạc
function wait(){if(waiting)return;waiting=true;var ev=["pointerdown","pointerup","click","keydown","touchend"];
 function go(){ev.forEach(function(t){removeEventListener(t,go,true)});waiting=false;stamp=Date.now();
  if(au&&au.src&&au.paused){var p=au.play();if(p&&p.catch)p.catch(function(){})}}
 ev.forEach(function(t){addEventListener(t,go,true)})}
function skip(e){if(Date.now()-stamp<700||!list.length)return;
 if(e.animate&&!(matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches))e.animate([{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"scale(1)"}],{duration:450,easing:"cubic-bezier(.3,1.6,.5,1)"});
 next()}
function bind(e){if(!e||e.__nhac)return;e.__nhac=1;els.push(e);
 if(!e.hasAttribute("role"))e.setAttribute("role","button");if(!e.hasAttribute("tabindex"))e.setAttribute("tabindex","0");
 e.style.cursor="pointer";
 e.addEventListener("click",function(){skip(e)});
 e.addEventListener("keydown",function(k){if(k.key==="Enter"||k.key===" "){k.preventDefault();skip(e)}})}
function start(){if(started)return;started=true;audio();
 MUS.all(function(all){list=all.filter(function(s){return!s.h});if(list.length)next()})}
function stop(){started=false;if(au){au.pause();au.removeAttribute("src")}if(url){URL.revokeObjectURL(url);url=null}}
addEventListener("pagehide",function(){if(au)au.pause()});
addEventListener("pageshow",function(e){if(e.persisted&&started&&au&&au.src){var p=au.play();if(p&&p.catch)p.catch(wait)}});
// tự chạy: <script src="nhac.js" data-phat> thì phát nhạc; mọi phần tử có data-nhac-next trở thành nút chuyển bài
var me=document.currentScript,auto=!!(me&&me.hasAttribute("data-phat"));
function init(){[].forEach.call(document.querySelectorAll("[data-nhac-next]"),bind);if(auto)start()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
return{start:start,next:next,stop:stop,bind:bind,playing:function(){return!!au&&!au.paused}}
})();
