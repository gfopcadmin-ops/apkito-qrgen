/* shared core for APK batch tools */
(function(){
  const CFG = window.CFG || {};
  window.CFG = CFG;
  const UI = CFG.ui || {};
  window.T = function(k){ return UI[k] || k; };
  window.$ = function(s,r){ return (r||document).querySelector(s); };
  window.$$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  window.esc = function(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); };
  window.UID = Math.random().toString(36).slice(2,8);
  window.isDemo = function(){ return /[?&]demo=1/.test(location.search) || CFG.demo === true; };
  let toastEl, toastT;
  window.toast = function(msg){
    if(!toastEl){ toastEl=document.createElement('div'); toastEl.className='toast'; document.body.appendChild(toastEl); }
    toastEl.textContent=msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT=setTimeout(function(){ toastEl.classList.remove('on'); }, 1900);
  };
  window.copyText = function(t){
    if(window.Android && Android.copy){ Android.copy(String(t)); return; }
    if(navigator.clipboard){ navigator.clipboard.writeText(String(t)).then(function(){toast(T('copied'));},function(){}); }
  };
  window.num = function(n,d){ d = d==null?2:d; try{ return Number(n).toLocaleString(CFG.locale||'en-US',{minimumFractionDigits:0,maximumFractionDigits:d}); }catch(e){ return String(Math.round(Number(n)*Math.pow(10,d))/Math.pow(10,d)); } };
  window.money = function(n,cur){ try{ if(cur && String(cur).length !== 3) return String(cur) + ' ' + num(n,2); return Number(n).toLocaleString(CFG.locale||'en-US',{style:'currency',currency:cur||CFG.currency||'USD',maximumFractionDigits:2}); }catch(e){ return num(n,2); } };
  window.blobToB64 = function(blob){
    return new Promise(function(res,rej){ const r=new FileReader(); r.onload=function(){ res(String(r.result).split(',')[1]||''); }; r.onerror=rej; r.readAsDataURL(blob); });
  };
  window.saveBlob = function(blob,name){
    blobToB64(blob).then(function(b64){
      if(window.Android && Android.saveFile){
        const r = Android.saveFile(name, blob.type||'application/octet-stream', b64);
        if(String(r).indexOf('ERR')===0){ toast(T('saveErr')); } else { toast(T('saved')+' · '+name); }
      } else {
        const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click();
        setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000); toast(T('saved')+' · '+name);
      }
    }).catch(function(){ toast(T('saveErr')); });
  };
  window.dataUrlToBlob = function(dataUrl){ const p=dataUrl.split(','); const bin=atob(p[1]); const arr=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i); return new Blob([arr],{type:p[0].split(':')[1].split(';')[0]}); };
  window.pickFiles = function(accept,multiple){
    return new Promise(function(res){
      const inp=document.createElement('input'); inp.type='file'; inp.accept=accept||'*/*'; inp.style.display='none';
      if(multiple) inp.multiple=true; document.body.appendChild(inp);
      inp.onchange=function(){ res(Array.prototype.slice.call(inp.files||[])); setTimeout(function(){inp.remove();},500); };
      inp.click();
    });
  };
  window.readFile = function(file,as){ return new Promise(function(res,rej){ const r=new FileReader(); r.onload=function(){res(r.result);}; r.onerror=rej; if(as==='dataurl') r.readAsDataURL(file); else if(as==='buffer') r.readAsArrayBuffer(file); else r.readAsText(file); }); };
  window.readImage = function(file){ return new Promise(function(res,rej){ const img=new Image(); const url=URL.createObjectURL(file); img.onload=function(){ res(img); }; img.onerror=function(){ rej(new Error('image')); }; img.src=url; }); };
  window.loadImageSrc = function(src){ return new Promise(function(res,rej){ const img=new Image(); img.onload=function(){ res(img); }; img.onerror=function(){ rej(new Error('image')); }; img.src=src; }); };
  window.canvasBlob = function(cv,type,q){ return new Promise(function(res){ cv.toBlob(function(b){ res(b); }, type||'image/png', q); }); };
  window.downloadCanvas = function(cv,type,q,name){ return canvasBlob(cv,type,q).then(function(b){ if(b) saveBlob(b,name); else toast(T('err')); }); };
  window.bytes = function(n){ if(n<1024) return n+' B'; if(n<1048576) return (n/1024).toFixed(1)+' KB'; return (n/1048576).toFixed(2)+' MB'; };
  // A pleasant sample picture drawn with canvas (used by demo mode and previews).
  window.sampleCanvas = function(w,h,label){
    w=w||900; h=h||600; const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const c=cv.getContext('2d');
    const g=c.createLinearGradient(0,0,w,h); g.addColorStop(0,'#0ea5e9'); g.addColorStop(.45,'#6366f1'); g.addColorStop(1,'#f97316'); c.fillStyle=g; c.fillRect(0,0,w,h);
    // sun
    const sg=c.createRadialGradient(w*.72,h*.3,10,w*.72,h*.3,Math.min(w,h)*.42); sg.addColorStop(0,'rgba(255,240,180,.98)'); sg.addColorStop(.35,'rgba(253,186,116,.55)'); sg.addColorStop(1,'rgba(253,186,116,0)'); c.fillStyle=sg; c.beginPath(); c.arc(w*.72,h*.3,Math.min(w,h)*.42,0,7); c.fill();
    // mountains
    function mountain(pts,col){ c.fillStyle=col; c.beginPath(); c.moveTo(0,h); pts.forEach(function(p){ c.lineTo(p[0],p[1]); }); c.lineTo(w,h); c.closePath(); c.fill(); }
    mountain([[0,h*.72],[w*.2,h*.42],[w*.36,h*.64],[w*.55,h*.38],[w*.78,h*.7],[w,h*.5]],'rgba(30,41,120,.55)');
    mountain([[0,h*.88],[w*.18,h*.62],[w*.32,h*.78],[w*.48,h*.56],[w*.7,h*.84],[w*.88,h*.66],[w,h*.76]],'rgba(17,24,80,.78)');
    // water reflection
    c.fillStyle='rgba(14,116,144,.55)'; c.fillRect(0,h*.86,w,h*.14);
    c.fillStyle='rgba(255,255,255,.25)'; for(let i=0;i<8;i++){ c.fillRect(w*(.08+i*.11), h*(.88+(i%3)*.025), w*.06, 3); }
    if(label){ c.font='700 '+(Math.round(h*.06))+'px sans-serif'; c.fillStyle='rgba(255,255,255,.92)'; c.fillText(label, w*.05, h*.12); }
    return cv;
  };
  window.boot = function(opts){
    opts=opts||{};
    const app=document.getElementById('app');
    app.innerHTML = '<header class="hero">'
      + '<div class="brand"><span class="mark">◆</span><span>'+esc(CFG.siteName||'')+'</span><span class="dot"></span><span>'+esc(CFG.badge||'')+'</span></div>'
      + '<div class="ico">'+esc(CFG.emoji||'🧰')+'</div>'
      + '<h1>'+esc(CFG.name||'')+'</h1><p>'+(CFG.headerTag||esc(CFG.short||''))+'</p></header>'
      + '<div class="wrap main" id="main"></div>'
      + '<div class="foot"><b>'+esc(CFG.siteName||'')+'</b> · '+esc(T('foot'))+'</div>';
    return document.getElementById('main');
  };
})();
