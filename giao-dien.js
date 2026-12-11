/* Giao diện + sticker dùng chung. Gắn vào <head> của MỌI trang: <script src="giao-dien.js"></script> */
(function(){
var LS=localStorage,ROOT=document.documentElement,BASE={id:"base",bg:"#F0EDE8",ink:"#39312E",fixed:1};
function get(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function set(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
var GD=window.GD={
 themes:function(){return [BASE].concat(get("gd_themes",[]))},
 byId:function(id){return GD.themes().filter(function(t){return t.id===id})[0]||BASE},
 active:function(){return GD.byId(get("gd_active","base"))},
 // đổi các biến màu của web (hoặc của một phần tử xem trước)
 apply:function(t,el){var m="color-mix(in srgb,",v={"--bg":t.bg,"--ink":t.ink,"--logo-color":t.ink,"--drawer":m+t.bg+" 88%,"+t.ink+")","--muted":m+t.ink+" 60%,"+t.bg+")"};
  for(var k in v)(el||ROOT).style.setProperty(k,v[k])},
 setActive:function(id){set("gd_active",id);GD.apply(GD.active())},
 add:function(bg,ink){var t={id:"t"+Date.now().toString(36),bg:bg,ink:ink},l=get("gd_themes",[]);l.push(t);set("gd_themes",l);return t},
 remove:function(id){set("gd_themes",get("gd_themes",[]).filter(function(t){return t.id!==id}));if(get("gd_active","base")===id)GD.setActive("base")},
 // mỗi giao diện có 2 sticker logo tròn mặc định
 defaults:function(){var o=[];GD.themes().forEach(function(t){o.push({id:"d:"+t.id+":0",fill:t.ink,logo:t.bg},{id:"d:"+t.id+":1",fill:"#FBFAF7",logo:t.ink})});return o},
 hidden:function(){return get("gd_hide",[])},
 toggleHide:function(id){var h=GD.hidden(),i=h.indexOf(id);i<0?h.push(id):h.splice(i,1);set("gd_hide",h)}
};
function db(cb){try{var q=indexedDB.open("gd",2);q.onupgradeneeded=function(){var d=q.result;["stk","pol"].forEach(function(n){if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:"id"})})};q.onsuccess=function(){cb(q.result)};q.onerror=function(){cb(null)}}catch(e){cb(null)}}
GD.stk={
 all:function(cb){db(function(d){if(!d)return cb([]);var r=d.transaction("stk").objectStore("stk").getAll();r.onsuccess=function(){cb(r.result.sort(function(a,b){return b.t-a.t}))};r.onerror=function(){cb([])}})},
 put:function(o,cb){db(function(d){if(!d)return cb&&cb();var x=d.transaction("stk","readwrite");x.objectStore("stk").put(o);x.oncomplete=function(){cb&&cb()};x.onerror=function(){cb&&cb()}})},
 del:function(id,cb){db(function(d){if(!d)return cb&&cb();var x=d.transaction("stk","readwrite");x.objectStore("stk").delete(id);x.oncomplete=function(){cb&&cb()}})}
};
// polaroid: {id, t, img (data URL), ar (rộng/cao), h (1 = đang ẩn)}; all() xếp mới nhất trước như stk
GD.pol={
 all:function(cb){db(function(d){if(!d)return cb([]);var r=d.transaction("pol").objectStore("pol").getAll();r.onsuccess=function(){cb(r.result.sort(function(a,b){return b.t-a.t}))};r.onerror=function(){cb([])}})},
 visible:function(cb){GD.pol.all(function(l){cb(l.filter(function(r){return!r.h}))})},
 put:function(o,cb){db(function(d){if(!d)return cb&&cb(false);var x=d.transaction("pol","readwrite");x.objectStore("pol").put(o);x.oncomplete=function(){cb&&cb(true)};x.onerror=x.onabort=function(){cb&&cb(false)}})},
 del:function(id,cb){db(function(d){if(!d)return cb&&cb(false);var x=d.transaction("pol","readwrite");x.objectStore("pol").delete(id);x.oncomplete=function(){cb&&cb(true)};x.onerror=x.onabort=function(){cb&&cb(false)}})}
};
// sao lưu / nhập lại
GD.exportAll=function(cb){GD.stk.all(function(s){GD.pol.all(function(p){cb({v:1,themes:get("gd_themes",[]),active:get("gd_active","base"),hide:GD.hidden(),stickers:s,polaroids:p})})})};
GD.importAll=function(o,cb){set("gd_themes",o.themes||[]);set("gd_active",o.active||"base");set("gd_hide",o.hide||[]);
 var l=o.stickers||[],pl=o.polaroids||[],i=0,j=0;(function nx(){if(i>=l.length)return np();GD.stk.put(l[i++],nx)})();
 function np(){if(j>=pl.length){GD.apply(GD.active());return cb()}GD.pol.put(pl[j++],np)}};
GD.apply(GD.active());
})();
