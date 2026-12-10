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
function saveAlbums(){try{localStorage.setItem(ALBUM_KEY,JSON.stringify(ALBUMS.filter(function(a){return a.u})));return true}catch(e){return false}}

// ===== DANH SÁCH MERCH / GOODS =====
// Món tự thêm ở trang Merch / Goods (chạm logo Cortis to ở góc dưới phải) được lưu trong trình duyệt (localStorage).
// Mỗi món: {id, name, date:"2026-06-13", price:số VNĐ, note:"", img:"data URL ảnh", rot:góc xoay (độ), ar:rộng/cao, t:thời điểm thêm}
var GOODS=[];
var GOODS_KEY="so-tien-goods";
try{var _g=JSON.parse(localStorage.getItem(GOODS_KEY)||"[]");if(Array.isArray(_g))_g.forEach(function(x){if(x&&x.img)GOODS.push(x)})}catch(e){}
// lưu goods; trả về false nếu bộ nhớ trình duyệt không cho lưu (ví dụ đã đầy)
function saveGoods(){try{localStorage.setItem(GOODS_KEY,JSON.stringify(GOODS));return true}catch(e){return false}}

// ===== DANH SÁCH UNOFFICIAL GOODS =====
// Bảng treo ở trang Unofficial Goods lưu trong trình duyệt (localStorage).
// cats: các phân loại; items: thanh treo (type:"rail") và món (type:"good", có price là số VNĐ, b là số trang của bảng)
var UNOF={init:false,cats:[],items:[]};
var UNOF_KEY="so-tien-unofficial";
try{var _u=JSON.parse(localStorage.getItem(UNOF_KEY)||"null");if(_u&&typeof _u==="object"){UNOF.init=!!_u.init;
 if(Array.isArray(_u.cats))UNOF.cats=_u.cats.filter(function(c){return c&&typeof c.n==="string"});
 if(Array.isArray(_u.items))UNOF.items=_u.items.filter(function(x){return x&&(x.type==="rail"||(x.type==="good"&&x.img))})}}catch(e){}
// lưu unofficial; trả về false nếu bộ nhớ trình duyệt không cho lưu (ví dụ đã đầy)
function saveUnoff(){try{localStorage.setItem(UNOF_KEY,JSON.stringify(UNOF));return true}catch(e){return false}}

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
