/* JS dùng chung cho mọi trang: danh sách mục lục, dữ liệu, thanh mục lục */
// ===== MỤC LỤC: trang nào đã có file thì điền href; chưa có thì bỏ trống (hiện mờ, chưa bấm được) =====
var MENU=[
 {id:"album",label:"Album",href:"trang-album.html"},
 {id:"merch",label:"Merch / Goods"},
 {id:"unofficial",label:"Unofficial Goods"},
 {id:"card",label:"Card"},
 {id:"concert",label:"Concert"},
 {id:"settings",label:"Cài đặt",href:"trang-cai-dat.html"}
];
// ===== DỮ LIỆU DÙNG CHUNG (trang chủ lấy tổng tiền từ đây) =====
var RATES={VND:1,KVND:1000,KRW:19.3,USD:25850,JPY:162.7};
// ===== DANH SÁCH ALBUM: thêm cuốn mới vào đây =====
var ALBUMS=[
 {name:"GREENGREEN ver. STREET",date:"13/06/2026",price:340000,sticker:["#39312E","#F0EDE8"],image:"anh/bia-greengreen.jpg",
  story:"Mở hộp mà tim đập nhanh hơn cả lúc xem điểm thi. Dặn lòng chỉ mua một cuốn thôi, nhưng nhìn bìa xong lại thấy quyết định hôm đó đúng đắn ghê."},
 {name:"Cuốn tiếp theo",date:"",price:0,sticker:["#FBFAF7","#39312E"],image:"",story:""}
];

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
