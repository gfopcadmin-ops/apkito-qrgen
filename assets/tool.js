(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `
  <div class="card">
    <h2>${esc(L.step1||'')}</h2>
    <div class="field"><label>${esc(L.text||'')}</label>
      <textarea id="txt" rows="3" placeholder="${esc(L.ph||'')}" style="min-height:84px"></textarea></div>
    <div class="field"><label>${esc(L.size||'')}</label>
      <div class="seg" id="size">
        <button data-v="240">${esc(L.small||'240 px')}</button>
        <button data-v="320" class="on">${esc(L.medium||'320 px')}</button>
        <button data-v="480">${esc(L.large||'480 px')}</button>
      </div></div>
    <div class="field"><label>${esc(L.level||'')}</label>
      <div class="seg" id="lvl">
        <button data-v="L">L · 7%</button>
        <button data-v="M" class="on">M · 15%</button>
        <button data-v="Q">Q · 25%</button>
        <button data-v="H">H · 30%</button>
      </div></div>
  </div>
  <div class="card">
    <div class="qrbox"><canvas id="qr" width="320" height="320"></canvas></div>
    <div class="note" id="cap"></div>
    <div class="row" style="margin-top:10px">
      <button class="btn ghost" id="cp">${esc(T('copy'))}</button>
      <button class="btn grad" id="dl">${esc(T('download'))}</button>
    </div>
    <div class="err" id="err"></div>
  </div>`;
  let size = 320, lvl = 'M', value = '';
  function seg(id, fn){ $$('#'+id+' button').forEach(b => b.onclick = function(){ $$('#'+id+' button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); fn(b.dataset.v); }); }
  seg('size', v => { size = +v; draw(); });
  seg('lvl', v => { lvl = v; draw(); });
  function draw(){
    const cv = $('#qr'), ctx = cv.getContext('2d'), err = $('#err');
    err.style.display = 'none';
    const text = $('#txt').value.trim();
    value = text;
    if(!text){ ctx.clearRect(0,0,cv.width,cv.height); $('#cap').textContent = ''; return; }
    try{
      const qr = qrcode(0, lvl); qr.addData(text, 'Byte'); qr.make();
      const n = qr.getModuleCount(), quiet = 4, total = n + quiet*2;
      const px = Math.max(2, Math.floor(size / total)) * Math.ceil(2);
      const dim = total * Math.max(2, Math.floor(size/total));
      cv.width = dim; cv.height = dim; cv.style.width = 'min(240px, 100%)'; cv.style.height = 'auto';
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,dim,dim);
      ctx.fillStyle = '#000000'; const cell = dim/total;
      for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(qr.isDark(r,c)) ctx.fillRect(Math.floor((c+quiet)*cell), Math.floor((r+quiet)*cell), Math.ceil(cell), Math.ceil(cell));
      $('#cap').textContent = (L.version||'') + ' ' + ((n-21)/4+1) + ' · ' + n + '×' + n + ' · ' + text.length + ' ' + (L.chars||'');
    }catch(e){ err.style.display='block'; err.textContent = (L.tooLong||'Error') + ' ' + e.message; }
  }
  $('#txt').addEventListener('input', draw);
  $('#cp').onclick = function(){ if(value) copyText(value); };
  $('#dl').onclick = function(){ if(!value){ toast(T('err')); return; } const cv = $('#qr'); cv.toBlob(function(b){ if(b) saveBlob(b, 'qrcode.png'); }, 'image/png'); };
  if(isDemo()){ $('#txt').value = CFG.demoText || 'https://example.com'; }
  draw();
})();
