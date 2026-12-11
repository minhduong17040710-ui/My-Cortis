/* JS dùng chung cho mọi trang: danh sách mục lục, dữ liệu, thanh mục lục */
// ===== MỤC LỤC: trang nào đã có file thì điền href; chưa có thì bỏ trống (hiện mờ, chưa bấm được) =====
var MENU=[
 {id:"album",label:"Album",href:"trang-album.html"},
 {id:"merch",label:"Merch / Goods",href:"trang-merch.html"},
 {id:"unofficial",label:"Unofficial Goods",href:"trang-unofficial.html"},
 {id:"card",label:"Card"},
 {id:"concert",label:"Concert"},
 {id:"settings",label:"Cài đặt",href:"trang-cai-dat.html"}
];
// ===== DỮ LIỆU DÙNG CHUNG (trang chủ lấy tổng tiền từ đây) =====
var RATES={VND:1,KVND:1000,KRW:19.3,USD:25850,JPY:162.7};
// ===== DANH SÁCH ALBUM =====
// Album tự thêm bằng nút "Mua album mới rồi~" (đánh dấu u:1) được lưu trong trình duyệt (localStorage) và nạp lại ở đây.
// Muốn khai báo sẵn một album bằng code thì thêm vào mảng này, dạng: {name:"",date:"13/06/2026",price:340000,sticker:["#39312E","#F0EDE8"],image:"anh/bia.jpg",story:""}
var ALBUMS=[];
var ALBUM_KEY="so-tien-albums";
try{var _s=JSON.parse(localStorage.getItem(ALBUM_KEY)||"[]");if(Array.isArray(_s))_s.forEach(function(a){if(a&&typeof a.name==="string")ALBUMS.push(a)})}catch(e){}
// lưu các album tự thêm; trả về false nếu bộ nhớ trình duyệt không cho lưu (ví dụ đã đầy)
function saveAlbums(){try{localStorage.setItem(ALBUM_KEY,JSON.stringify(ALBUMS.filter(function(a){return a.u}),function(k,v){return(k==="image"&&this&&this.ib)?undefined:v}));return true}catch(e){return false}}
// Ảnh bìa album tự thêm nằm trong IndexedDB (khoá "al:"+id); album có ib:1 thì localStorage chỉ giữ chữ.

// ===== DANH SÁCH MERCH / GOODS =====
// Món tự thêm ở trang Merch / Goods (chạm logo Cortis to ở góc dưới phải) được lưu trong trình duyệt (localStorage).
// Mỗi món: {id, name, date:"2026-06-13", price:số VNĐ, note:"", img:"data URL ảnh", rot:góc xoay (độ), ar:rộng/cao, t:thời điểm thêm}
// Ảnh KHÔNG nằm trong localStorage nữa mà nằm trong IndexedDB (khoá "g:"+id); món có ib:1 nghĩa là ảnh đã ở IndexedDB, localStorage chỉ giữ chữ.
var GOODS=[];
var GOODS_KEY="so-tien-goods";
try{var _g=JSON.parse(localStorage.getItem(GOODS_KEY)||"[]");if(Array.isArray(_g))_g.forEach(function(x){if(x&&(x.img||x.ib))GOODS.push(x)})}catch(e){}
// lưu goods; trả về false nếu bộ nhớ trình duyệt không cho lưu (ví dụ đã đầy)
function saveGoods(){try{localStorage.setItem(GOODS_KEY,JSON.stringify(GOODS,function(k,v){return(k==="img"&&this&&this.ib)?undefined:v}));return true}catch(e){return false}}

// ===== KHO ẢNH (IndexedDB): chứa được hàng trăm ảnh, không dính hạn mức ~5MB của localStorage =====
// IMG.put(khoá, dataURL|Blob, cb(ok)) · IMG.get(khoá, cb(blob|null)) · IMG.del(khoá) · IMG.all(tiềnTố, cb({khoá:blob}|null)) · IMG.clear(tiềnTố, cb)
// Nếu trình duyệt không cho dùng IndexedDB (vd: chế độ riêng tư) thì put trả ok=false và trang tự lưu ảnh trong localStorage như cũ.
var IMG={_db:undefined,_q:null};
IMG.open=function(cb){
 if(IMG._db!==undefined)return cb(IMG._db);
 if(IMG._q)return IMG._q.push(cb);
 IMG._q=[cb];
 function fin(d){IMG._db=d;var q=IMG._q;IMG._q=null;q.forEach(function(f){f(d)})}
 try{var r=indexedDB.open("so-tien-anh",1);
  r.onupgradeneeded=function(){r.result.createObjectStore("img")};
  r.onsuccess=function(){var d=r.result;d.onversionchange=function(){d.close();IMG._db=undefined};fin(d)};
  r.onerror=r.onblocked=function(){fin(null)}}
 catch(e){fin(null)}};
IMG.blob=function(v){
 if(typeof v!=="string")return v;
 var i=v.indexOf(",");if(v.indexOf("data:")!==0||i<0)return null;
 var head=v.slice(5,i),b64=/;base64$/.test(head),body=v.slice(i+1),type=head.replace(/;base64$/,"")||"application/octet-stream";
 var bin;try{bin=b64?atob(body):decodeURIComponent(body)}catch(e){return null}
 var a=new Uint8Array(bin.length);for(var k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);
 return new Blob([a],{type:type})};
IMG.toData=function(b,cb){var r=new FileReader();r.onload=function(){cb(r.result)};r.onerror=function(){cb("")};r.readAsDataURL(b)};
IMG.put=function(key,val,cb){
 IMG.open(function(db){
  var b=db&&IMG.blob(val),done=false;function end(ok){if(!done){done=true;cb(ok)}}
  if(!db||!b)return end(false);
  try{var tx=db.transaction("img","readwrite");tx.objectStore("img").put(b,key);
   tx.oncomplete=function(){end(true)};tx.onerror=tx.onabort=function(){end(false)}}
  catch(e){end(false)}})};
IMG.get=function(key,cb){
 IMG.open(function(db){
  if(!db)return cb(null);var done=false,v=null;function end(){if(!done){done=true;cb(v)}}
  try{var tx=db.transaction("img","readonly"),rq=tx.objectStore("img").get(key);
   rq.onsuccess=function(){v=rq.result||null};tx.oncomplete=end;tx.onerror=tx.onabort=end}
  catch(e){end()}})};
IMG.del=function(key,cb){
 IMG.open(function(db){
  if(!db)return cb&&cb(false);
  try{var tx=db.transaction("img","readwrite");tx.objectStore("img").delete(key);
   tx.oncomplete=function(){cb&&cb(true)};tx.onerror=tx.onabort=function(){cb&&cb(false)}}
  catch(e){cb&&cb(false)}})};
IMG.all=function(prefix,cb){
 IMG.open(function(db){
  if(!db)return cb(null);var out={},done=false;function end(v){if(!done){done=true;cb(v)}}
  try{var tx=db.transaction("img","readonly"),rq=tx.objectStore("img").openCursor(IDBKeyRange.bound(prefix,prefix+"\uffff"));
   rq.onsuccess=function(){var c=rq.result;if(c){out[c.key]=c.value;c.continue()}};
   tx.oncomplete=function(){end(out)};tx.onerror=tx.onabort=function(){end(null)}}
  catch(e){end(null)}})};
IMG.clear=function(prefix,cb){
 IMG.open(function(db){
  if(!db)return cb&&cb(false);
  try{var tx=db.transaction("img","readwrite"),rq=tx.objectStore("img").openCursor(IDBKeyRange.bound(prefix,prefix+"\uffff"));
   rq.onsuccess=function(){var c=rq.result;if(c){c.delete();c.continue()}};
   tx.oncomplete=function(){cb&&cb(true)};tx.onerror=tx.onabort=function(){cb&&cb(false)}}
  catch(e){cb&&cb(false)}})};

// GOODS_READY(cb): chuyển ảnh cũ (nằm trong localStorage) sang IndexedDB rồi mới xoá khỏi localStorage, sau đó gắn ảnh vào từng món (g.img = đường dẫn tạm).
// Chạy một lần mỗi lần mở trang; trang nào cần hiện ảnh goods thì gọi GOODS_READY trước khi vẽ.
var _gr=false,_grq=null;
function GOODS_READY(cb){
 if(_gr)return cb();
 if(_grq)return _grq.push(cb);
 _grq=[cb];
 function fin(){_gr=true;var q=_grq;_grq=null;q.forEach(function(f){f()})}
 var legacy=GOODS.filter(function(g){return!g.ib&&typeof g.img==="string"&&g.img.indexOf("data:")===0});
 if(!legacy.length&&!GOODS.some(function(g){return g.ib}))return fin();
 IMG.open(function(db){
  if(!db)return fin(); // không có IndexedDB: giữ ảnh trong localStorage như cũ
  var i=0;
  (function next(){
   if(i>=legacy.length)return hydrate();
   var g=legacy[i++];
   IMG.put("g:"+g.id,g.img,function(ok){if(ok)g.ib=1;next()})})();
  function hydrate(){
   if(legacy.length)saveGoods(); // ảnh đã nằm an toàn trong IndexedDB, giờ mới bỏ khỏi localStorage
   IMG.all("g:",function(map){
    if(map)GOODS.forEach(function(g){if(!g.ib)return;var b=map["g:"+g.id];
     g.img=b?URL.createObjectURL(b):"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect x="4" y="4" width="112" height="112" rx="14" fill="none" stroke="#999" stroke-dasharray="6 5" stroke-width="3"/></svg>')});
    fin()})}})}
// sao lưu / khôi phục goods kèm ảnh (dùng ở trang Cài đặt)
function GOODS_EXPORT(cb){
 GOODS_READY(function(){
  var out=[],i=0;
  (function nx(){
   if(i>=GOODS.length)return cb(out);
   var g=GOODS[i++],o={};for(var k in g)if(k!=="img"&&k!=="ib")o[k]=g[k];
   if(!g.ib){o.img=g.img;out.push(o);return nx()}
   IMG.get("g:"+g.id,function(b){if(!b){out.push(o);return nx()}IMG.toData(b,function(u){o.img=u;out.push(o);nx()})})})()})}
function GOODS_IMPORT(list,cb){
 if(!Array.isArray(list))return cb(false);
 GOODS_READY(function(){IMG.open(function(db){
  function go(){
   GOODS.length=0;var i=0,bad=0;
   (function nx(){
    if(i>=list.length){if(!saveGoods())bad++;return cb(!bad)}
    var x=list[i++];if(!x||!x.img)return nx();
    var g={};for(var k in x)if(k!=="ib")g[k]=x[k];if(!g.id)g.id="g"+Date.now().toString(36)+i;
    if(!db){GOODS.push(g);return nx()}
    IMG.put("g:"+g.id,g.img,function(ok){if(ok)g.ib=1;GOODS.push(g);nx()})})()}
  if(db)IMG.clear("g:",go);else go()})})}

// ===== DANH SÁCH UNOFFICIAL GOODS =====
// Bảng treo ở trang Unofficial Goods lưu trong trình duyệt (localStorage).
// cats: các phân loại; items: thanh treo (type:"rail") và món (type:"good", có price là số VNĐ, b là số trang của bảng)
var UNOF={init:false,cats:[],items:[]};
var UNOF_KEY="so-tien-unofficial";
try{var _u=JSON.parse(localStorage.getItem(UNOF_KEY)||"null");if(_u&&typeof _u==="object"){UNOF.init=!!_u.init;
 if(Array.isArray(_u.cats))UNOF.cats=_u.cats.filter(function(c){return c&&typeof c.n==="string"});
 if(Array.isArray(_u.items))UNOF.items=_u.items.filter(function(x){return x&&(x.type==="rail"||(x.type==="good"&&(x.img||x.ib)))})}}catch(e){}
// lưu unofficial; trả về false nếu bộ nhớ trình duyệt không cho lưu (ví dụ đã đầy)
function saveUnoff(){try{localStorage.setItem(UNOF_KEY,JSON.stringify(UNOF,function(k,v){return(k==="img"&&this&&this.ib)?undefined:v}));return true}catch(e){return false}}
// Ảnh của món (khoá "u:"+id) và ảnh sticker dán trên món (khoá "u:"+id+":a") nằm trong IndexedDB; đối tượng có ib:1 thì localStorage chỉ giữ chữ.

(function(){
var $=function(i){return document.getElementById(i)},body=document.body,logoBtn=$("logoBtn"),menu=$("menu"),page=body.dataset.page;
MENU.forEach(function(m){var li=document.createElement("li"),a;
 if(m.href){a=document.createElement("a");a.href=m.href;if(m.id===page)a.setAttribute("aria-current","page")}
 else{a=document.createElement("span");a.title="Sắp có"}
 a.textContent=m.label;li.appendChild(a);menu.appendChild(li)});
function setOpen(o){body.classList.toggle("open",o);logoBtn.setAttribute("aria-expanded",o);
 logoBtn.setAttribute("aria-label",o?"Đóng mục lục và về trang chủ":"Mở mục lục")}
// bấm logo lần 1: mở mục lục. Bấm lần 2: đóng lại và về trang chủ
logoBtn.onclick=function(){if(body.classList.contains("open")){setOpen(false);if(page!=="home")location.href="index.html"}else setOpen(true)};
$("veil").onclick=function(){setOpen(false)};
document.addEventListener("keydown",function(e){if(e.key==="Escape")setOpen(false)});
})();

// ===== UNOFFICIAL: cùng cách làm với GOODS_READY =====
function _isData(u){return typeof u==="string"&&u.indexOf("data:")===0}
var _PH="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect x="4" y="4" width="112" height="112" rx="14" fill="none" stroke="#999" stroke-dasharray="6 5" stroke-width="3"/></svg>');
var _ur=false,_urq=null;
function UNOF_READY(cb){
 if(_ur)return cb();
 if(_urq)return _urq.push(cb);
 _urq=[cb];
 function fin(){_ur=true;var q=_urq;_urq=null;q.forEach(function(f){f()})}
 var goods=UNOF.items.filter(function(g){return g.type==="good"});
 var legacy=goods.filter(function(g){return(!g.ib&&_isData(g.img))||(g.acc&&g.acc.img&&!g.acc.ib&&_isData(g.acc.img))});
 if(!legacy.length&&!goods.some(function(g){return g.ib||(g.acc&&g.acc.ib)}))return fin();
 IMG.open(function(db){
  if(!db)return fin();
  var jobs=[];
  legacy.forEach(function(g){
   if(!g.ib&&_isData(g.img))jobs.push(["u:"+g.id,g.img,g,"ib"]);
   if(g.acc&&g.acc.img&&!g.acc.ib&&_isData(g.acc.img))jobs.push(["u:"+g.id+":a",g.acc.img,g.acc,"ib"])});
  (function next(){
   var j=jobs.shift();if(!j)return hydrate();
   IMG.put(j[0],j[1],function(ok){if(ok)j[2][j[3]]=1;next()})})();
  function hydrate(){
   if(legacy.length)saveUnoff();
   IMG.all("u:",function(map){
    if(map)goods.forEach(function(g){
     if(g.ib){var b=map["u:"+g.id];g.img=b?URL.createObjectURL(b):_PH}
     if(g.acc&&g.acc.ib){var c=map["u:"+g.id+":a"];g.acc.img=c?URL.createObjectURL(c):_PH}});
    fin()})}})}
function UNOF_EXPORT(cb){
 UNOF_READY(function(){
  var out={init:UNOF.init,cats:UNOF.cats,items:[]},list=UNOF.items.slice(),jobs=[];
  list.forEach(function(g){
   if(g.type!=="good"){out.items.push(JSON.parse(JSON.stringify(g)));return}
   var o={};for(var k in g)if(k!=="img"&&k!=="ib"&&k!=="acc")o[k]=g[k];
   if(g.acc){o.acc={};for(var k2 in g.acc)if(k2!=="img"&&k2!=="ib")o.acc[k2]=g.acc[k2]}
   out.items.push(o);
   if(g.ib)jobs.push(["u:"+g.id,o,"img"]);else o.img=g.img;
   if(g.acc&&g.acc.img){if(g.acc.ib)jobs.push(["u:"+g.id+":a",o.acc,"img"]);else o.acc.img=g.acc.img}});
  (function nx(){
   var j=jobs.shift();if(!j)return cb(out);
   IMG.get(j[0],function(b){if(!b)return nx();IMG.toData(b,function(u){j[1][j[2]]=u;nx()})})})()})}
function UNOF_IMPORT(d,cb){
 if(!d||!Array.isArray(d.items))return cb(false);
 UNOF_READY(function(){IMG.open(function(db){
  function go(){
   var jobs=[],bad=0,items=[];
   UNOF.init=!!d.init;UNOF.cats=Array.isArray(d.cats)?d.cats.filter(function(c){return c&&typeof c.n==="string"}):[];
   d.items.forEach(function(x){
    if(!x)return;var g=JSON.parse(JSON.stringify(x));delete g.ib;if(g.acc)delete g.acc.ib;
    if(g.type==="good"&&!g.img)return;
    items.push(g);
    if(g.type==="good"&&db){jobs.push(["u:"+g.id,g,"img"]);if(g.acc&&g.acc.img)jobs.push(["u:"+g.id+":a",g.acc,"img"])}});
   UNOF.items=items;
   (function nx(){
    var j=jobs.shift();
    if(!j){if(!saveUnoff())bad++;return cb(!bad)}
    IMG.put(j[0],j[1][j[2]],function(ok){if(ok)j[1].ib=1;else bad++;nx()})})()}
  if(db)IMG.clear("u:",go);else go()})})}

// mở trang nào cũng lặng lẽ dọn ảnh goods cũ khỏi localStorage (nếu còn) để trả lại chỗ cho các trang khác
GOODS_READY(function(){});

// ===== ALBUM: cùng cách làm; album tự thêm (u:1) được gắn id nếu chưa có =====
var _ar=false,_arq=null;
function ALBUMS_READY(cb){
 if(_ar)return cb();
 if(_arq)return _arq.push(cb);
 _arq=[cb];
 function fin(){_ar=true;var q=_arq;_arq=null;q.forEach(function(f){f()})}
 var mine=ALBUMS.filter(function(a){return a.u}),noid=false;
 mine.forEach(function(a,i){if(!a.id){a.id="a"+Date.now().toString(36)+i;noid=true}});
 var legacy=mine.filter(function(a){return!a.ib&&_isData(a.image)});
 if(!legacy.length&&!mine.some(function(a){return a.ib})){if(noid)saveAlbums();return fin()}
 IMG.open(function(db){
  if(!db){if(noid)saveAlbums();return fin()}
  var i=0;
  (function next(){
   if(i>=legacy.length)return hydrate();
   var a=legacy[i++];IMG.put("al:"+a.id,a.image,function(ok){if(ok)a.ib=1;next()})})();
  function hydrate(){
   if(legacy.length||noid)saveAlbums();
   IMG.all("al:",function(map){
    if(map)mine.forEach(function(a){if(!a.ib)return;var b=map["al:"+a.id];a.image=b?URL.createObjectURL(b):_PH});
    fin()})}})}
function ALBUMS_EXPORT(cb){
 ALBUMS_READY(function(){
  var out=[],list=ALBUMS.filter(function(a){return a.u}),i=0;
  (function nx(){
   if(i>=list.length)return cb(out);
   var a=list[i++],o={};for(var k in a)if(k!=="image"&&k!=="ib")o[k]=a[k];
   if(!a.ib){o.image=a.image||"";out.push(o);return nx()}
   IMG.get("al:"+a.id,function(b){if(!b){out.push(o);return nx()}IMG.toData(b,function(u){o.image=u;out.push(o);nx()})})})()})}
function ALBUMS_IMPORT(list,cb){
 if(!Array.isArray(list))return cb(false);
 ALBUMS_READY(function(){IMG.open(function(db){
  function go(){
   for(var j=ALBUMS.length-1;j>=0;j--)if(ALBUMS[j].u)ALBUMS.splice(j,1);
   var i=0,bad=0;
   (function nx(){
    if(i>=list.length){if(!saveAlbums())bad++;return cb(!bad)}
    var x=list[i++];if(!x||typeof x.name!=="string")return nx();
    var a={};for(var k in x)if(k!=="ib")a[k]=x[k];a.u=1;if(!a.id)a.id="a"+Date.now().toString(36)+i;
    if(!db||!_isData(a.image)){ALBUMS.push(a);return nx()}
    IMG.put("al:"+a.id,a.image,function(ok){if(ok)a.ib=1;ALBUMS.push(a);nx()})})()}
  if(db)IMG.clear("al:",go);else go()})})}
UNOF_READY(function(){});
ALBUMS_READY(function(){});
