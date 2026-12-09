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
