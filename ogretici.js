/* =====================================================================
   MONOCITY · ÖĞRETİCİ (06.12)
   1) Ana ekran turu  2) 10 adımlı ayarlı öğretici maç  3) Nasıl Oynanır
   Ödüller hesap başına bir kez verilir (mc_tut_v1_<uid>).
   ===================================================================== */
(function(){
  'use strict';
  var W = window;
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function fmt(n){ try{ return Number(n).toLocaleString('tr-TR'); }catch(e){ return String(n); } }
  function uid(){ return (W.MONOCITY_AUTH && MONOCITY_AUTH.uid) || 'guest'; }
  function SK(){ return 'mc_tut_v1_' + uid(); }
  function st(){ try{ var d = JSON.parse(localStorage.getItem(SK()) || 'null'); if(d && typeof d === 'object'){ d.rw = d.rw || {}; return d; } }catch(e){} return {rw:{}, fin:0, off:0}; }
  function sv(d){ try{ localStorage.setItem(SK(), JSON.stringify(d)); }catch(e){} }
  function nick(){ try{ var n = W.MONOCITY_ACCOUNT && MONOCITY_ACCOUNT.getName && MONOCITY_ACCOUNT.getName(); if(n) return n; }catch(e){} try{ if(W.players && players[0] && players[0].human) return players[0].name; }catch(e){} return 'Oyuncu'; }
  function vis(el){ if(!el) return false; var s = getComputedStyle(el); if(s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; }
  function byText(sel, re, root){ return $$(sel, root).filter(function(e){ return vis(e) && re.test((e.innerText || e.textContent || '').replace(/\s+/g, ' ')); })[0] || null; }
  function toast(t){ try{ if(W.toast) return W.toast(t); }catch(e){} }

  /* ---------------- ödüller ---------------- */
  var RW = {
    1:{it:['pawn','red'], n:'Kırmızı Piyon', m:1000},
    2:{it:['dice','blue'], n:'Mavi Zar', m:1000},
    3:{it:['frame','green'], n:'Yeşil Çerçeve', m:1000},
    4:{it:['fx','orange'], n:'Turuncu Bildirim Rengi', m:1000},
    5:{it:['nbox','mavi'], n:'Mavi Zar Sonucu Kutucuğu', m:2000},
    6:{it:['emo',0], n:'Emoji', m:2000},
    7:{pz:10, n:'10 Zar Parçası', m:2000},
    8:{pp:10, n:'10 Piyon Parçası', m:2000},
    9:{it:['emo',1], n:'Emoji', m:2000},
    10:{it:['board','brown'], n:'Ahşap Tahta', m:10000, d:200, t:10}
  };
  function emoPick(i){ var L = (W.MONOCITY_EMOJIS || []).filter(function(e){ return e && e.price > 0 && !e.ev; }); return L[i] || L[0] || null; }
  function rwText(n){ var r = RW[n]; if(!r) return ''; var nm = r.n; if(r.it && r.it[0] === 'emo'){ var e = emoPick(r.it[1]); if(e) nm = e.e + ' Emoji'; }
    var a = [nm]; if(r.m) a.push(fmt(r.m) + ' Metro'); if(r.d) a.push(r.d + ' Elmas'); if(r.t) a.push(r.t + ' Bilet'); return a.join(' + '); }
  function addCur(k, v){ try{ var p = MONOCITY_PROFILE.get(); p[k] = (Number(p[k]) || 0) + v; MONOCITY_PROFILE.save(); MONOCITY_PROFILE.syncLobby(); if(W.monocitySyncShopWallet) monocitySyncShopWallet(); if(W.monocityLobbyTick) monocityLobbyTick(); }catch(e){} }
  function give(n){
    var r = RW[n]; if(!r) return false; var d = st(); if(d.rw[n]) return false; d.rw[n] = Date.now(); sv(d);
    try{ if(r.it){ var c = r.it[0], id = r.it[1];
      if(c === 'nbox'){ if(W.monocityNbox && monocityNbox.grant) monocityNbox.grant(id); }
      else if(c === 'emo'){ var e = emoPick(id); if(e && W.MONOCITY_HW) MONOCITY_HW.grant('emo', e.e); }
      else if(W.MONOCITY_HW && MONOCITY_HW.grant) MONOCITY_HW.grant(c, id); } }catch(e){ console.warn('tut give', e); }
    try{ if(r.pz && W.MONOCITY_PARCA) MONOCITY_PARCA.add('z', r.pz); if(r.pp && W.MONOCITY_PARCA) MONOCITY_PARCA.add('p', r.pp); }catch(e){}
    if(r.m) addCur('metro', r.m); if(r.d) addCur('diamonds', r.d); if(r.t) addCur('tickets', r.t);
    return true;
  }

  /* ---------------- katman (karartma + delik + balon) ---------------- */
  var css = [
    '#mcTutOv{position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:Arial,Helvetica,sans-serif}',
    '#mcTutOv .bk{position:fixed;pointer-events:auto;background:transparent}#mcTutOv.dim .bk{background:rgba(0,0,0,.55)}#mcTutOv.hole .bk{background:transparent}',
    '#mcTutOv .ring{position:fixed;display:none;border-radius:14px;box-shadow:0 0 0 3px #ffd36b,0 0 18px 6px rgba(255,211,107,.8),0 0 0 9999px rgba(0,0,0,.55);animation:mcTutP 1.2s ease-in-out infinite}',
    '@keyframes mcTutP{0%,100%{box-shadow:0 0 0 3px #ffd36b,0 0 18px 6px rgba(255,211,107,.8),0 0 0 9999px rgba(0,0,0,.55)}50%{box-shadow:0 0 0 5px #fff1b8,0 0 30px 10px rgba(255,211,107,.95),0 0 0 9999px rgba(0,0,0,.55)}}',
    '#mcTutOv .hand{position:fixed;display:none;font-size:30px;filter:drop-shadow(0 2px 3px #000);animation:mcTutH 1s ease-in-out infinite}@keyframes mcTutH{0%,100%{transform:translate(0,0)}50%{transform:translate(-6px,-6px)}}',
    '#mcTutOv .bal{position:fixed;display:none;max-width:min(560px,92vw);background:linear-gradient(180deg,#fffaf0,#efe4cc);border:2px solid #c9a24a;border-radius:14px;padding:8px 14px 9px;box-shadow:0 8px 20px rgba(0,0,0,.55);color:#3a2408;pointer-events:auto;box-sizing:border-box}',
    '#mcTutOv .bal .hd{display:flex;align-items:center;gap:8px;margin-bottom:3px}#mcTutOv .bal .no{background:#5a3410;color:#ffe3a3;font:900 10px Arial;padding:2px 8px;border-radius:8px;white-space:nowrap}#mcTutOv .bal .tt{font:1000 14px Arial;color:#5a3410}',
    '#mcTutOv .bal .tx{font:700 12px/1.38 Arial}#mcTutOv .bal .rw{margin-top:5px;display:inline-flex;align-items:center;gap:5px;background:rgba(90,52,16,.1);border:1px dashed #b08a50;border-radius:9px;padding:2px 8px;font:900 11px Arial;color:#7a4a18}',
    '#mcTutOv .bal .bt{display:flex;gap:8px;justify-content:flex-end;margin-top:7px}#mcTutOv .bal button{border:0;border-radius:10px;padding:7px 16px;font:900 12px Arial;cursor:pointer;background:linear-gradient(180deg,#5be37a,#1f9d45);color:#fff;box-shadow:0 3px 0 #126b2d}#mcTutOv .bal button.s{background:rgba(90,52,16,.15);color:#5a3410;box-shadow:none}',
    '#mcTutOv .prg{position:fixed;left:10px;top:10px;display:none;gap:4px}#mcTutOv .prg i{width:14px;height:5px;border-radius:3px;background:rgba(255,255,255,.3)}#mcTutOv .prg i.d{background:#5be37a}#mcTutOv .prg i.c{background:#ffd36b}',
    '#mcTutOv .skip{position:fixed;right:10px;top:8px;display:none;pointer-events:auto;background:rgba(0,0,0,.6);border:1.5px solid rgba(255,255,255,.4);color:#fff;font:900 12px Arial;padding:6px 12px;border-radius:10px;cursor:pointer}',
    '#mcTutRw{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483001;pointer-events:none;background:linear-gradient(180deg,#2a1f05,#140e02);border:2px solid #ffd36b;border-radius:14px;padding:8px 18px;color:#ffe9a8;font:900 13px Arial;box-shadow:0 0 24px rgba(255,211,107,.6);animation:mcTutRw 2.6s ease-out forwards;white-space:nowrap}',
    '@keyframes mcTutRw{0%{opacity:0;transform:translate(-50%,10px) scale(.8)}12%{opacity:1;transform:translate(-50%,0) scale(1.05)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px)}}',
    '#mcTutHow{position:fixed;inset:0;z-index:3200000;display:flex;align-items:center;justify-content:center;background:rgba(4,8,20,.72);font-family:Arial,Helvetica,sans-serif}',
    '#mcTutHow .bx{width:min(760px,96vw);max-height:92vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#1b2650,#0f1834);border:2px solid #d6aa5c;border-radius:16px;color:#e6ecfa;box-shadow:0 14px 40px rgba(0,0,0,.6)}',
    '#mcTutHow .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(214,170,92,.35)}#mcTutHow .hd b{font:1000 17px Arial;color:#ffd36b;flex:1}#mcTutHow .hd button{border:0;background:none;color:#fff;font-size:18px;cursor:pointer}',
    '#mcTutHow .pl{margin:10px 14px 4px;display:flex;align-items:center;gap:10px;background:rgba(255,211,107,.1);border:1px solid rgba(255,211,107,.4);border-radius:12px;padding:8px 12px}#mcTutHow .pl span{flex:1;font:800 12px/1.35 Arial}#mcTutHow .pl button{border:0;border-radius:10px;padding:8px 14px;font:900 12px Arial;background:linear-gradient(180deg,#5be37a,#1f9d45);color:#fff;cursor:pointer;white-space:nowrap}',
    '#mcTutHow .ls{overflow-y:auto;padding:4px 14px 14px}#mcTutHow details{border:1px solid rgba(255,255,255,.12);border-radius:10px;margin:6px 0;background:rgba(255,255,255,.04)}#mcTutHow summary{cursor:pointer;padding:9px 12px;font:900 13px Arial;color:#ffe3a3}#mcTutHow details p{margin:0;padding:0 12px 10px;font:700 12px/1.5 Arial;color:#cfd8ee}',
    '#f14Set .t83Nv .mcTutSB{margin-top:0}',
    'body.mcTutOn #mkBP .tm,body.mcTutOn #mcSaT{visibility:hidden}'
  ].join('\n');
  (function(){ var s = document.createElement('style'); s.id = 'mc-tut-css'; s.textContent = css; (document.head || document.documentElement).appendChild(s); })();

  var OV = null, VKEY = '';
  function ov(){
    if(OV) return OV;
    OV = document.createElement('div'); OV.id = 'mcTutOv';
    OV.innerHTML = '<div class="bk" data-k="t"></div><div class="bk" data-k="l"></div><div class="bk" data-k="r"></div><div class="bk" data-k="b"></div><div class="ring"></div><div class="hand">👆</div><div class="bal"></div><div class="prg"></div><button type="button" class="skip">Atla ⏭</button>';
    document.body.appendChild(OV);
    OV.querySelector('.skip').addEventListener('click', function(e){ e.stopPropagation(); if(CUR && CUR.onSkip) CUR.onSkip(); });
    OV.querySelector('.bal').addEventListener('click', function(e){ var b = e.target.closest('button[data-b]'); if(!b) return; e.stopPropagation(); var f = CUR && CUR.btn && CUR.btn[+b.getAttribute('data-b')]; if(f && f.fn) f.fn(); });
    return OV;
  }
  var CUR = null;
  /* v: {t:element|null, title, text, no:'ADIM 3/10', rw, btn:[{l,fn,s}], block:true/false, prg:n, skip:fn} */
  function show(v){
    var o = ov(); CUR = v;
    if(!v){ o.style.display = 'none'; VKEY = ''; return; }
    o.style.display = 'block';
    var key = [v.title, v.text, v.no, v.rw, (v.btn || []).map(function(b){ return b.l; }).join('|'), v.prg].join('#');
    var bal = o.querySelector('.bal');
    if(key !== VKEY){ VKEY = key;
      if(v.text || v.title){ bal.style.display = 'block';
        bal.innerHTML = '<div class="hd">' + (v.no ? '<span class="no">' + esc(v.no) + '</span>' : '') + '<b class="tt">' + esc(v.title || '') + '</b></div><div class="tx">' + (v.text || '') + '</div>' + (v.rw ? '<div class="rw">🎁 ' + esc(v.rw) + '</div>' : '') +
          (v.btn && v.btn.length ? '<div class="bt">' + v.btn.map(function(b, i){ return '<button type="button" data-b="' + i + '"' + (b.s ? ' class="s"' : '') + '>' + esc(b.l) + '</button>'; }).join('') + '</div>' : '');
      } else bal.style.display = 'none';
      var pg = o.querySelector('.prg'); if(v.prg){ pg.style.display = 'flex'; var h = ''; for(var i = 1; i <= 10; i++) h += '<i class="' + (i < v.prg ? 'd' : (i === v.prg ? 'c' : '')) + '"></i>'; pg.innerHTML = h; } else pg.style.display = 'none';
      o.querySelector('.skip').style.display = v.onSkip ? 'block' : 'none';
    }
    layout();
  }
  function layout(){
    var o = OV, v = CUR; if(!o || !v) return;
    var ring = o.querySelector('.ring'), hand = o.querySelector('.hand'), bks = $$('.bk', o), bal = o.querySelector('.bal');
    var W0 = innerWidth, H0 = innerHeight, r = v.t && v.t.isConnected && vis(v.t) ? v.t.getBoundingClientRect() : null;
    o.classList.toggle('dim', !r && !!v.dim); o.classList.toggle('hole', !!r);
    if(r){ var pd = 5, L = r.left - pd, T = r.top - pd, R = r.right + pd, B = r.bottom + pd;
      ring.style.display = 'block'; ring.style.left = L + 'px'; ring.style.top = T + 'px'; ring.style.width = (R - L) + 'px'; ring.style.height = (B - T) + 'px';
      hand.style.display = v.lock ? 'none' : 'block'; hand.style.left = Math.min(W0 - 34, r.left + r.width * 0.62) + 'px'; hand.style.top = Math.min(H0 - 38, r.top + r.height * 0.45) + 'px';
      var set = function(b, x, y, w, h){ b.style.display = v.block === false ? 'none' : 'block'; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.width = Math.max(0, w) + 'px'; b.style.height = Math.max(0, h) + 'px'; };
      if(v.lock){ set(bks[0], 0, 0, W0, H0); bks[1].style.display = bks[2].style.display = bks[3].style.display = 'none'; }
      else { set(bks[0], 0, 0, W0, T); set(bks[1], 0, T, L, B - T); set(bks[2], R, T, W0 - R, B - T); set(bks[3], 0, B, W0, H0 - B); }
    } else {
      ring.style.display = 'none'; hand.style.display = 'none';
      bks.forEach(function(b, i){ if(i === 0 && v.block){ b.style.display = 'block'; b.style.left = '0px'; b.style.top = '0px'; b.style.width = W0 + 'px'; b.style.height = H0 + 'px'; } else b.style.display = 'none'; });
    }
    if(bal.style.display !== 'none'){
      var bw = Math.min(560, W0 * 0.92), bh = bal.offsetHeight || 90; bal.style.width = bw + 'px';
      var cands = [{x:(W0 - bw) / 2, y:6}, {x:(W0 - bw) / 2, y:H0 - bh - 8}];
      if(r){ cands.push({x:Math.min(W0 - bw - 8, r.right + 12), y:Math.max(6, Math.min(H0 - bh - 6, r.top))}); cands.push({x:Math.max(8, r.left - bw - 12), y:Math.max(6, Math.min(H0 - bh - 6, r.top))}); }
      if(v.mid) cands.unshift({x:(W0 - bw) / 2, y:(H0 - bh) / 2});
      var pick = cands[0];
      if(r){ for(var i = 0; i < cands.length; i++){ var c = cands[i]; if(!(c.x < r.right + 4 && c.x + bw > r.left - 4 && c.y < r.bottom + 4 && c.y + bh > r.top - 4)){ pick = c; break; } } }
      bal.style.left = Math.max(6, pick.x) + 'px'; bal.style.top = Math.max(6, pick.y) + 'px';
    }
  }
  addEventListener('resize', function(){ try{ layout(); }catch(e){} });
  function popRw(n){ var t = rwText(n); if(!t) return; var e = document.createElement('div'); e.id = 'mcTutRw'; e.textContent = '🎁 ' + t; document.body.appendChild(e); setTimeout(function(){ e.remove(); }, 2700); try{ if(W.monocitySfx) monocitySfx('win'); }catch(x){} }

  /* =====================================================================
     ÖĞRETİCİ MAÇ
     ===================================================================== */
  var T = null, H = {}, LB = 1;
  function L(){ return (W.board || []).length || 40; }
  function dist(a, b){ return ((b - a) % L() + L()) % L(); }
  function me(){ return (W.players || [])[0]; }
  function idle(){ return W.currentPlayer === 0 && !W.waiting && !W.rollInProgress && !W.gameOver; }
  function regs(){ var R = W.REGIONS || {}, out = {}; Object.keys(R).forEach(function(k){ if(/ULA/i.test(k)) return; out[k] = R[k]; }); return out; }
  function regOf(c){ var R = regs(); for(var k in R) if(R[k].indexOf(c) >= 0) return k; return null; }
  function ownerOf(c){ var ps = W.players || []; for(var i = 0; i < ps.length; i++) if(ps[i].properties && ps[i].properties[c] !== undefined) return ps[i]; return null; }
  function isCity(t){ return !!(W.cities && cities[t]) && !!regOf(t); }
  /* konumdan ileride (min..max kare) koşula uyan ilk kare */
  function ahead(fromPos, test, mn, mx){ var b = W.board || []; for(var d = mn; d <= mx; d++){ var i = (fromPos + d) % b.length; if(test(b[i], i)) return i; } for(var d2 = 1; d2 < b.length; d2++){ var j = (fromPos + d2) % b.length; if(test(b[j], j)) return j; } return -1; }
  function freeCity(t){ return isCity(t) && !ownerOf(t) && (T.used.indexOf(t) < 0); }
  function split(d){ var a = Math.floor((d - 1) / 2), b = d - a; if(a < 1){ a = 1; b = d - 1; } if(b > 6){ b = 6; a = d - 6; } if(a === b){ a--; b++; } return [a, b]; }
  function wtIdx(){ var b = W.board || []; for(var i = 0; i < b.length; i++) if(/^(DÜNYA|ŞEHİR) TURU$/.test(b[i])) return i; return -1; }
  function setBots(v){ (W.players || []).forEach(function(p, i){ if(i > 0) p.money = v; }); }

  var STEPS = [
    { n:1, title:'ŞEHİR SATIN AL', roll:true,
      prep:function(p){
        var tg = ahead(p.pos, function(t){ var rg = regOf(t); return isCity(t) && rg && regs()[rg].length >= 2 && regs()[rg].every(function(c){ return !ownerOf(c); }); }, 3, 11);
        var city = W.board[tg], rg = regOf(city); T.region = rg; T.used.push.apply(T.used, regs()[rg]);
        regs()[rg].forEach(function(c){ if(c !== city) p.properties[c] = LB; });
        return tg; },
      view:function(){ return bpView('Boş bir şehre geldin! Almak istediğin parçalara dokun: <b>ARSA</b> şart; istersen EV ve OTEL\'i de aynı anda alabilirsin.', function(){ return 'Seçimin hazır. Şimdi <b>SATIN AL</b>\'a bas. Bu şehirle bölge de tamamlanıyor!'; }, 0); } },
    { n:2, title:'BÖLGE BONUSU', info:true,
      text:function(){ var rg = T.region || ''; return '<b>' + esc(rg) + '</b> bölgesinin bütün şehirleri artık senin! Bir bölgenin tamamı sende olunca o bölgedeki <b>tüm kiralar 2×</b> olur. Satın alma ve satış ekranlarında 🌍 2× işaretiyle görürsün.'; } },
    { n:3, title:'EV VE OTEL DİK', roll:true,
      prep:function(p){ var tg = ahead(p.pos, function(t){ return freeCity(t) && regOf(t) !== T.region; }, 3, 10); var c = W.board[tg]; p.properties[c] = LB; T.used.push(c); return tg; },
      view:function(){ return bpView('Burası <b>senin şehrin</b>. Kendi şehrine her gelişinde eksik parçaları alabilirsin: <b>EV</b> ve <b>OTEL</b>\'e dokun, kiran yükselsin.', function(){ return 'Şimdi <b>SATIN AL</b>. Ev ve otel kiranı katlar.'; }, 1); } },
    { n:4, title:'KİRA ÖDE', roll:true,
      prep:function(p){ var tg = ahead(p.pos, function(t){ return freeCity(t); }, 3, 10); var c = W.board[tg]; W.players[1].properties[c] = 3; T.used.push(c); return tg; },
      view:function(){ var im = $('#infoModal'); if(vis(im)){ var b = byText('button', /PAS GE|Devam/i, im) || $$('button', im).filter(vis).pop(); return {t:b, text:'Bu şehir rakibine ait, <b>kirayı otomatik ödedin</b>. İstersen şehri <b>1,5× fiyatına</b> sahibinden satın alabilirsin; şimdilik <b>PAS GEÇ</b>.'}; } return null; } },
    { n:5, title:'AÇIK ARTIRMA', roll:true, need:true,
      prep:function(p){ var tg = ahead(p.pos, function(t){ return t === 'AÇIK ARTIRMA'; }, 2, 11); var ac = pickAuc(); T.auc = ac; W.__mcAucPre = {city:ac, mask:LB, ownerId:null, type:'free'}; setBots(Math.floor(cities[ac].land * 0.7)); return tg; },
      view:function(){ var m = $('#openModal'); if(vis(m)){ T.seen = 1; var b = $$('button', m).filter(function(x){ return vis(x) && /ARTIR|TEKL/i.test(x.innerText || ''); })[0];
          return {t:b, text:'Herkes <b>aynı anda</b> teklif verir, tur sonunda teklifler açılır. 3 turda en yüksek teklif kazanır. <b>+10K / +50K</b> ile teklifini büyüt; <b>PAS GEÇ</b> = artırmadan çıkış.', block:false}; }
        var im = $('#infoModal'); if(vis(im)){ var c = $$('button', im).filter(vis)[0]; return {t:c, text:'Açık artırma bitti! Sonucu gördün.'}; } return null; },
      after:function(){ setBots(3000000); } },
    { n:6, title:'ÖZEL MÜZAYEDE', roll:true, need:true,
      prep:function(p){ var tg = ahead(p.pos, function(t){ return t === 'MÜZAYEDE' || t === 'MÜZAYEDE ÖZEL'; }, 2, 11); var ac = pickAuc(); W.__mcAucPre = {city:ac, mask:LB, ownerId:null, type:'free'}; if(p.money < 1500000) p.money = 1500000; return tg; },
      view:function(){ var m = $('#secretModal'); if(vis(m)){ T.seen = 1; var b = $$('button', m).filter(function(x){ return vis(x) && /TEKL|VER/i.test(x.innerText || ''); })[0];
          return {t:b, text:'Burada sadece sen ve <b>banka</b> varsınız. Bankanın gizli fiyatını geçersen şehir senin; <b>tabanın biraz üstünde</b> bir teklif yaz (+10K) ve <b>TEKLİF VER</b>.', block:false}; }
        var im = $('#infoModal'); if(vis(im)){ var c = $$('button', im).filter(vis)[0]; return {t:c, text:'Müzayede sonucu: bankanın gizli fiyatını da burada görürsün.'}; } return null; } },
    { n:7, title:'MÜLK SATARAK AL', roll:true,
      prep:function(p){ var tg = ahead(p.pos, function(t){ return freeCity(t) && cities[t].land >= 60000; }, 3, 11); if(tg < 0) tg = ahead(p.pos, freeCity, 3, 11); var c = W.board[tg]; T.used.push(c); T.c7 = c; p.money = Math.floor(cities[c].land * 0.35); return tg; },
      view:function(){ var sale = $('#mcSale');
        if(sale && vis(sale) && sale.classList.contains('show')){ var ok = $('#mcSaOk', sale); if(ok && !ok.disabled) return {t:ok, text:'Eksik kapandı! <b>SAT VE AL</b>\'a bas, şehir senin olsun.'};
          var cd = saleCard(sale);
          return {t:cd || ok, text:'Paran yetmiyor ama mülklerin var! Eksiği kapatacak mülke dokun. <b>2× bölgedeki</b> şehirleri satma, bölge bozulur.'}; }
        return bpView('Bu şehrin <b>ARSA</b>\'sına dokun. Bakiyen yetmeyecek; nasıl alacağını göstereceğim.', function(by){ return /SATARAK/i.test(by.innerText || '') ? 'Paran yetmiyor! <b>MÜLK SATARAK AL</b>\'a bas; bir mülkünü satıp aradaki farkı kapatırsın.' : 'Şimdi satın al.'; }, 0); } },
    { n:8, title:'BORÇ İÇİN MÜLK SAT', roll:true,
      prep:function(p){
        /* 9. adımda Dünya Turu köşesine doğal zarla (3–11) varılabilecek boş şehri seç → piyon kaymaz */
        var wt = wtIdx(), tg = -1;
        if(wt >= 0){ var best = 99; for(var d = 3; d <= 11; d++){ var i = (p.pos + d) % L(), t = W.board[i], k = dist(i, wt); if(freeCity(t) && k >= 3 && k <= 11 && Math.abs(k - 5) < best){ best = Math.abs(k - 5); tg = i; } } }
        if(tg < 0) tg = ahead(p.pos, function(t){ return freeCity(t); }, 3, 10);
        var c = W.board[tg], bot = W.players[1]; bot.properties[c] = 7; T.used.push(c);
        /* borç: tek bir satılabilir (2× bölge dışı) mülk borcu kesin kapatsın */
        var rent = 0; try{ rent = calculateRent(c, 7, bot); }catch(e){ rent = Math.floor(cities[c].price * 0.3); }
        var V = 0; Object.keys(p.properties || {}).forEach(function(k){ if(!cities[k]) return; var rg = regOf(k); if(rg && regs()[rg].every(function(x){ return p.properties[x] !== undefined; })) return; var v = 0; try{ v = propertySaleValue(k, p.properties[k]); }catch(e){} if(v > V) V = v; });
        p.money = Math.max(0, rent - Math.floor(V * 0.6)); if(p.money >= rent) p.money = Math.max(0, rent - 1);
        T.wt = wt; return tg; },
      view:function(){ var sale = $('#mcSale');
        if(sale && vis(sale) && sale.classList.contains('show')){ var ok = $('#mcSaOk', sale); if(ok && !ok.disabled) return {t:ok, text:'Borç kapandı! <b>SAT VE ÖDE</b>.'};
          var cd = saleCard(sale);
          return {t:cd || ok, text:'Kirayı ödeyecek paran yok! Borcu kapatmak için mülk sat: üstteki çubuk dolunca borç kapanır. Normal maçta süre biterse sistem en ucuzdan kendisi satar.'}; }
        var im = $('#infoModal'); if(vis(im)){ var b = byText('button', /PAS GE|Devam/i, im) || $$('button', im).filter(vis).pop(); return {t:b, text:'Borcunu mülk satarak ödedin. Şimdi <b>PAS GEÇ</b>.'}; } return null; } },
    { n:9, title:'SEYAHAT → ŞANS', roll:true, need:true,
      prep:function(p){ var wt = T.wt != null && T.wt >= 0 ? T.wt : wtIdx(); var tg = wt >= 0 ? wt : ahead(p.pos, function(t){ return t === 'ŞANS'; }, 2, 11);
        T.ch9 = ahead(tg, function(t){ return t === 'ŞANS'; }, 1, L() - 1);
        var ac = pickAuc(); W.__mcAucPre = {city:ac, mask:LB, ownerId:null, type:'free'}; W.__MC_FORCE_CARD = 'allAuction'; setBots(Math.floor(cities[ac].land * 0.9)); if(p.money < 1500000) p.money = 1500000; return tg; },
      view:function(){ var m = $('#openModal'); if(vis(m)){ T.c9 = 1; T.seen = 1; var b = $$('button', m).filter(function(x){ return vis(x) && /ARTIR|TEKL|VER/i.test(x.innerText || ''); })[0];
          return {t:b, text:'<b>Genel müzayede:</b> herkes <b>tek bir gizli teklif</b> verir, en yüksek teklif kazanır. Eşitlik olursa tur tekrarlanır. Sonunda bütün teklifler açıklanır.', block:false}; }
        var ask = $('#mcWtAsk'); if(ask && ask.classList.contains('show')){ var y = $('.yes', ask); return {t:y, text:'<b>EVET, GİT</b>\'e bas, piyonun ŞANS karesine uçsun.'}; }
        if(W.monocityWorldTourPickActive && monocityWorldTourPickActive()){ T.wtOn = 1; var cell = $$('#board > .cell')[T.ch9];
          return {t:cell, text:'<b>SEYAHAT</b> köşesine geldin! Buradan tahtadaki <b>istediğin kareye</b> uçabilirsin: boş bir şehre, kendi şehrine ya da şansını denemek için ŞANS\'a. Şimdi işaretli <b>ŞANS</b> karesine dokun.'}; }
        var im = $('#infoModal'); if(vis(im)){ var b2 = $$('button', im).filter(vis)[0]; return {t:b2, text:!T.c9 ? 'Şans kartı çektin! Kartlar para, ceza, ışınlanma ya da müzayede getirebilir. Bu kart: <b>Tüm oyuncularla müzayede</b>, birazdan başlıyor!' : 'Genel müzayede bitti! Herkesin teklifini burada görürsün.'}; }
        return null; },
      after:function(){ setBots(3000000); } },
    { n:10, title:'HAZIRSIN!', info:true, fin:true,
      text:function(){ return 'Tebrikler <b>' + esc(nick()) + '</b>! Artık MONOCITY\'nin bütün sistemlerini biliyorsun: satın alma, bölge bonusu, ev-otel, kira, açık artırma, müzayede, mülk satma ve şans kartları. Kurallara istediğin zaman <b>Ayarlar → Öğretici</b>\'den bakabilirsin.'; } }
  ];
  /* yeni satın alma paneli (#mkBP) — eski #comboPurchase yedek */
  function bpView(selTxt, buyTxt, pref){
    var bp = $('#mkBP');
    if(bp && vis(bp) && bp.classList.contains('show')){
      var by = $('.ft .by', bp);
      if(by && !by.classList.contains('off') && !by.disabled) return {t:by, text:buyTxt(by)};
      var ops = $$('.ops .op', bp).filter(function(x){ return !x.classList.contains('lk') && !/ALINDI|✅|SENDE/i.test(x.innerText || ''); });
      var op = ops.filter(function(x){ return +x.getAttribute('data-i') === pref; })[0] || ops[0];
      return {t:op || by, text:selTxt};
    }
    var cp = $('#comboPurchase');
    if(vis(cp)){ var buy = $('#comboBuyBtn', cp); if(buy && !buy.disabled) return {t:buy, text:buyTxt(buy)};
      var it = $$('#comboGrid .comboItem', cp).filter(function(b){ return !b.disabled; })[0]; return {t:it || buy, text:selTxt}; }
    return null;
  }
  function saleCard(sale){
    var cs = $$('.sr[data-c]', sale).filter(function(x){ return !x.classList.contains('rg') && !x.classList.contains('on'); });
    var val = function(x){ var m = (x.innerText || '').match(/\d{1,3}(?:\.\d{3})+/); return m ? parseInt(m[0].replace(/\./g, ''), 10) : 0; };
    cs.sort(function(a, b){ return val(b) - val(a); });
    var c = cs[0]; if(!c) return null;
    var lst = c.closest('#mcSaL') || c.parentElement, lr = lst.getBoundingClientRect(), r = c.getBoundingClientRect();
    if(r.top < lr.top || r.bottom > lr.bottom){ try{ c.scrollIntoView({block:'center'}); }catch(e){} }
    return c;
  }
  function pickAuc(){ var b = W.board || [], best = null; b.forEach(function(t){ if(freeCity(t) && (!best || cities[t].land < cities[best].land)) best = t; }); if(best) T.used.push(best); return best; }

  function hook(){
    if(H.on) return; H.on = true;
    H.df = W.monocityDiceForce; H.pt = W.playTurn; H.stm = W.startTimer; H.spa = W.startPrivateAuction; H.sda = W.showDiceAnimation;
    W.showDiceAnimation = function(done){
      if(T && T.on && T.tg != null && W.currentPlayer === 0){ var p = me(), d = dist(p.pos, T.tg);
        if(d < 3 || d > 11){ p.pos = ((T.tg - 5) % L() + L()) % L(); d = 5; try{ renderBoard(); }catch(e){} }
        T.tg = null; T.rolled = true; T.rollAt = Date.now(); T.seen = 0; var sp = split(d), sk = 'white'; try{ sk = W.monocityDiceSkinFor ? monocityDiceSkinFor(p) : 'white'; }catch(e){}
        try{ var tl = document.getElementById('turnInfo'); if(tl) tl.innerHTML = '🎯 <b>' + esc(p.name) + '</b> ' + d + ' ATTI!'; }catch(e){}
        if(typeof W.monocityShowDice2 === 'function'){ try{ monocityShowDice2(sk, sp[0], sp[1], p.name, function(){ done(d); }); return; }catch(e){} }
        setTimeout(function(){ done(d); }, 600); return; }
      return H.sda.apply(this, arguments); };
    W.monocityDiceForce = function(n){
      if(T && T.on && T.tg != null && W.currentPlayer === 0){ var p = me(), lo = n === 2 ? 3 : 1, hi = n === 2 ? 11 : 6, d = dist(p.pos, T.tg);
        if(d < lo || d > hi){ var dd = n === 2 ? 5 : 3; p.pos = ((T.tg - dd) % L() + L()) % L(); d = dd; try{ renderBoard(); }catch(e){} }
        T.tg = null; T.rolled = true; return n === 2 ? split(d) : [d]; }
      return H.df ? H.df.apply(this, arguments) : null; };
    W.playTurn = function(p){ if(T && T.on && p && !p.human){ setTimeout(function(){ try{ W.nextTurn(); }catch(e){} }, 150); return; } return H.pt.apply(this, arguments); };
    W.startTimer = function(){ try{ if(typeof W.stopTimer === 'function') W.stopTimer(); }catch(e){} };
    if(typeof H.spa === 'function') W.startPrivateAuction = function(){ var r = H.spa.apply(this, arguments); try{ var sa = W.secretAuction; if(sa && sa.type === 'private'){ sa.bankLimit = auctionPackagePrice(sa.city, sa.selectedMask) + 5000; } }catch(e){} return r; };
  }
  function unhook(){ if(!H.on) return; H.on = false; W.showDiceAnimation = H.sda; W.monocityDiceForce = H.df; W.playTurn = H.pt; W.startTimer = H.stm; if(H.spa) W.startPrivateAuction = H.spa; }

  function busyUI(){
    if(W.openAuction || W.secretAuction) return true;
    if(['infoModal','openModal','secretModal'].some(function(id){ return vis(document.getElementById(id)); })) return true;
    var bp = $('#mkBP'); if(bp && bp.classList.contains('show') && vis(bp)) return true;
    var sl = $('#mcSale'); if(sl && sl.classList.contains('show') && vis(sl)) return true;
    try{ if(W.monocityWorldTourPickActive && monocityWorldTourPickActive()) return true; var wa = $('#mcWtAsk'); if(wa && wa.classList.contains('show')) return true; }catch(e){}
    return !!$$('body *').filter(function(e){ return /BAŞLIYOR/.test(e.textContent || '') && e.children.length < 3 && vis(e); }).length && false;
  }
  function stepOf(n){ for(var i = 0; i < STEPS.length; i++) if(STEPS[i].n === n) return STEPS[i]; return null; }
  function startMatch(){
    var d = st(); d.off = 1; sv(d);
    if(!W.__mcModesMM || !W.__mcModesMM.soloDirect){ toast('Öğretici şu an başlatılamadı.'); return; }
    T = {on:true, n:1, ph:'wait', used:[], t0:Date.now()}; document.body.classList.add('mcTutOn');
    hook();
    closePanels(); eqSwap();
    try{ W.players = []; }catch(e){}
    try{ var m = $('#mainMenu'); if(m) m.style.display = 'none'; }catch(e){}
    var cfg = {mod:'ozel', tur:'4', zar:2, para:3, thb:'tr'}, tried = 0;
    try{ W.__mcModesMM.soloDirect(cfg); }catch(e){ console.warn('tut start', e); }
    var w0 = Date.now();
    (function wait(){ if(!T) return; var ps = W.players || [];
      if(ps.length >= 2 && ps[0] && ps[0].human && W.board && W.board.length && gameOn()){
        ps.forEach(function(p){ p.properties = {}; p.pos = 0; p.money = 3000000; p.skip = 0; p.diceSkin = 'white'; p.pawnColor = 'white'; }); classic();
        try{ renderBoard(); }catch(e){}
        T.ph = 'run'; tick(); return; }
      if(!tried && Date.now() - w0 > 6000){ tried = 1; try{ closePanels(); if(typeof W.quickStartGameAfterMode === 'function'){ W.__mcModesMM.soloDirect(cfg); } }catch(e){} }
      if(Date.now() - w0 > 15000){ abort(); toast('Öğretici başlatılamadı, tekrar dene (Ayarlar → Öğretici)'); try{ var m2 = $('#mainMenu'); if(m2) m2.style.display = ''; }catch(e){} return; } setTimeout(wait, 300); })();
  }
  /* öğretici maçta her şey KLASİK: kuşanılanlar geçici olarak çıkarılır, bitince geri takılır */
  var EQK = ['mc_equipped_board','mc_equipped_dice','mc_equipped_pawn','mc_equipped_fx','mc_equipped_dfx','mc_equipped_nfx','mc_equipped_nbox','mc_equipped_ct','mc_lg_lmf'];
  function eqSwap(){ try{ if(localStorage.getItem('mc_tut_eqbak')) return; var b = {}; EQK.forEach(function(k){ b[k] = localStorage.getItem(k); }); localStorage.setItem('mc_tut_eqbak', JSON.stringify(b));
      EQK.forEach(function(k){ if(k === 'mc_equipped_dice' || k === 'mc_equipped_pawn') localStorage.setItem(k, 'white'); else localStorage.removeItem(k); }); }catch(e){}
    try{ W.__mcPickCos = null; }catch(e){} }
  function eqBack(){ try{ var raw = localStorage.getItem('mc_tut_eqbak'); if(!raw) return; var b = JSON.parse(raw) || {}; EQK.forEach(function(k){ if(b[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, b[k]); }); localStorage.removeItem('mc_tut_eqbak'); }catch(e){} }
  try{ if(localStorage.getItem('mc_tut_eqbak')) eqBack(); }catch(e){}
  function classic(){ (W.players || []).forEach(function(p){ if(!p) return; p.diceSkin = 'white'; p.pawnColor = 'white'; var c = p.cos || (p.cos = {}); if(c.__tut) return; c.board = 'white'; c.dice = 'white'; c.pawn = 'white'; c.fx = ''; c.dfx = ''; c.nfx = ''; c.nbox = ''; c.ct = 'white'; c.lmf = ''; c.__tut = 1; }); }
  function gameOn(){ var g = document.getElementById('game'); var mm = document.getElementById('mainMenu'); return !W.gameOver && !(mm && vis(mm)) && (!g || getComputedStyle(g).display !== 'none'); }
  function closePanels(){
    try{ $$('.show').forEach(function(e){ if(e.id === 'mcTutOv') return; var r = e.getBoundingClientRect(); if(r.width > innerWidth * 0.6 && r.height > innerHeight * 0.6 && getComputedStyle(e).position === 'fixed' && !/game|mainMenu|mcLobbyUI/.test(e.id)) e.classList.remove('show'); }); }catch(e){}
    try{ ['f40Ov','mcModeOv','f14Set','mcTutHow'].forEach(function(id){ var e = document.getElementById(id); if(e){ e.classList.remove('show'); if(id === 'mcTutHow') e.remove(); } }); }catch(e){}
  }
  function abort(){ show(null); unhook(); T = null; eqBack(); document.body.classList.remove('mcTutOn'); }
  function leaveGame(){
    try{ W.gameOver = true; }catch(e){}
    ['infoModal','openModal','secretModal'].forEach(function(id){ var m = document.getElementById(id); if(m) m.style.display = 'none'; });
    try{ var s = $('#mcSale'); if(s) s.classList.remove('show'); }catch(e){}
    try{ if(W.monocityGameOverToMenu) monocityGameOverToMenu(); else if(W.showMainMenu) showMainMenu(); }catch(e){ console.warn(e); }
    try{ var mr = document.getElementById('mcResult'); if(mr) mr.classList.remove('show'); }catch(e){}
  }
  function finish(skipped){
    var d = st(); if(!skipped){ d.fin = 1; } sv(d);
    show(null); var t = T; T = null; unhook(); document.body.classList.remove('mcTutOn'); leaveGame(); setTimeout(eqBack, 300);
  }
  function askSkip(){
    var keep = CUR; if(T) T.paused = true;
    show({title:'ÖĞRETİCİYİ ATLA?', text:'Kazandığın adım ödülleri sende kalır. Kalanları istediğin zaman <b>Ayarlar → Öğretici</b>\'den öğreticiyi bitirerek alabilirsin.', mid:true, dim:true, block:true,
      btn:[{l:'Devam et', s:1, fn:function(){ if(T) T.paused = false; VKEY = ''; show(keep); }}, {l:'Atla', fn:function(){ finish(true); }}]});
  }
  function done(s){
    if(s.after) try{ s.after(); }catch(e){}
    if(give(s.n)) popRw(s.n);
    T.n++; T.ph = 'run'; T.tg = null; T.rolled = false; T.landed = false; T.seen = 0; T.c9 = 0;
  }
  function tick(){
    if(!T || !T.on) return;
    try{ W.timerSeconds = 120; }catch(e){}
    try{ classic(); }catch(e){}
    try{ if(!T.paused) step(); else layout(); }catch(e){ console.warn('tut tick', e); }
    setTimeout(tick, 250);
  }
  function step(){
    var s = stepOf(T.n), p = me(); if(!s || !p){ finish(false); return; }
    try{ var mm = document.getElementById('mainMenu'); if(mm && vis(mm) && !W.gameOver && (W.players || []).length >= 2){ mm.style.display = 'none'; if(typeof W.setLobbyHitLayerVisible === 'function') setLobbyHitLayerVisible(false); } }catch(e){}
    if(W.gameOver && !s.fin){ finish(true); return; }
    var base = {no:'ADIM ' + s.n + '/10', title:s.title, rw:rwText(s.n), prg:s.n, onSkip:askSkip};
    if(s.info){
      if(!idle() && !s.fin){ show(Object.assign({}, base, {text:'', title:''})); return; }
      show(Object.assign({}, base, {text:s.text(), mid:true, dim:true, block:true, btn:[{l:s.fin ? 'ÖDÜLÜ AL · ANA EKRAN' : 'Anladım', fn:function(){ if(s.fin){ if(give(s.n)) popRw(s.n); finish(false); } else done(s); }}]}));
      return;
    }
    if(!T.rolled){
      if(!idle()){ show(Object.assign({}, base, {title:'', text:''})); return; }
      if(T.tg == null){ T.tg = s.prep(p); try{ renderBoard(); }catch(e){} }
      var rb = null; if(gameOn()){ ['mcIsoRoll','mgRoll','rollBtn'].some(function(id){ var e = document.getElementById(id); if(vis(e)){ rb = e; return true; } return false; }); }
      show(Object.assign({}, base, {t:rb, text:s.n === 1 ? 'Hoş geldin <b>' + esc(nick()) + '</b>! Sıra sende: <b>ZAR AT</b>\'a bas.' : 'Sıra sende, <b>ZAR AT</b>.'}));
      return;
    }
    /* zar atıldı: tur bitene kadar ilgili paneli göster */
    var calm = idle() && !busyUI();
    if(calm){ if(!T.calm) T.calm = Date.now(); } else T.calm = 0;
    var wait = s.need && !T.seen && Date.now() - (T.rollAt || 0) < 30000;
    if(!wait && (W.currentPlayer !== 0 || (T.landed && T.calm && Date.now() - T.calm > 1200))){ T.calm = 0; done(s); return; }
    if(!idle() || busyUI()) T.landed = true;
    var v = s.view ? s.view() : null;
    if(v) show(Object.assign({}, base, v)); else show(Object.assign({}, base, {title:'', text:''}));
  }

  /* =====================================================================
     ANA EKRAN TURU
     ===================================================================== */
  function lobbyOn(){ var mm = $('#mainMenu'), lu = $('#mcLobbyUI'); return vis(mm) && lu && vis(lu) && !$('#mcSplash'); }
  var TOUR = [
    {f:function(){ return $('#mcLobbyUI .md'); }, t:'OYUN KUR', x:'Buradan modunu seçip (Klasik · Rank · Özel) lobi kurarsın. Okları kullanarak mod değiştirebilirsin.'},
    {f:function(){ return $('#mcLobbyUI .sq.q'); }, t:'HIZLI BAŞLA', x:'⚡ Tek dokunuşla hemen bir maça girersin.'},
    {f:function(){ return $('#mcLobbyUI .sq.k'); }, t:'ÖZEL ODA', x:'🔑 Arkadaşlarınla oda koduyla oynamak için.'},
    {f:function(){ return byText('#mcLobbyUI .mclMenuItem', /MAĞAZA/); }, t:'MAĞAZA', x:'Tahta, zar, piyon, efekt ve elmas paketleri burada.'},
    {f:function(){ return byText('#mcLobbyUI .mclMenuItem', /ETKİNLİK/); }, t:'ETKİNLİKLER', x:'Süreli etkinlikler, ödül yolları ve çekilişler. Kaçırma!'},
    {f:function(){ return $('#f7SetsBtn'); }, t:'SETLERİM', x:'Sahip olduğun tahta, zar, piyon ve efektleri buradan takarsın.'},
    {f:function(){ var e = $$('#mcLobbyUI *').filter(function(x){ var r = x.getBoundingClientRect(); return vis(x) && /^ARKADAŞLAR/.test((x.innerText || '').trim()) && r.width > 150 && r.height > 120; }); return e[e.length - 1] || null; }, t:'ARKADAŞLAR', x:'Arkadaşlarını ekle, davet et, birlikte oyna.'},
    {f:function(){ return $$('#mcLobbyUI .mclIco')[5] || null; }, t:'AYARLAR', x:'Grafik, ses, gizlilik… <b>Öğretici ve Nasıl Oynanır</b> da burada.'}
  ];
  function tour(i, then){
    if(i >= TOUR.length){ then(); return; }
    var s = TOUR[i], el = s.f();
    if(!el){ tour(i + 1, then); return; }
    show({t:el, title:s.t, no:'TUR ' + (i + 1) + '/' + TOUR.length, text:s.x, block:true, lock:true, btn:[{l:'Atla', s:1, fn:function(){ then(); }}, {l:i === TOUR.length - 1 ? 'Bitir' : 'İleri', fn:function(){ tour(i + 1, then); }}]});
  }
  function welcome(){
    var d = st(); d.off = 1; sv(d);
    show({title:'MONOCITY\'YE HOŞ GELDİN!', no:'👋', mid:true, dim:true, block:true,
      text:'Merhaba <b>' + esc(nick()) + '</b>! Önce ana ekranı 30 saniyede tanıyalım, sonra kısa bir <b>öğretici maç</b> oynayalım (≈4 dk). Her adımda ödül var; sonunda <b>Ahşap Tahta + 10.000 Metro + 200 Elmas + 10 Bilet</b>!',
      btn:[{l:'Sonra', s:1, fn:function(){ show(null); toast('📘 Öğreticiye Ayarlar → Öğretici\'den ulaşabilirsin'); }}, {l:'BAŞLAYALIM', fn:function(){ tour(0, function(){ show(null); askMatch(); }); }}]});
  }
  function askMatch(){
    show({title:'ÖĞRETİCİ MAÇ', no:'🎓', mid:true, dim:true, block:true,
      text:'Şimdi botlara karşı kısa bir maçta oyunun bütün sistemlerini adım adım göstereceğim. Maç rank ve istatistiklerine sayılmaz.',
      btn:[{l:'Sonra', s:1, fn:function(){ show(null); }}, {l:'BAŞLA', fn:function(){ show(null); startMatch(); }}]});
  }
  setInterval(function(){
    try{ if(T || CUR) return; var d = st(); if(d.off || d.fin) return;
      if(!lobbyOn()) { W.__mcTutSeen = 0; return; }
      if(!W.__mcTutSeen) W.__mcTutSeen = Date.now();
      if(Date.now() - W.__mcTutSeen > 2500 && !$('.modal[style*="flex"]')) welcome();
    }catch(e){}
  }, 1000);

  /* =====================================================================
     NASIL OYNANIR (Ayarlar içinde)
     ===================================================================== */
  var RULES = [
    ['🎯 Amaç', 'Şehirleri satın al, geliştir ve rakiplerinden kira topla. Diğer oyuncular iflas edince ya da süre bitince en zengin oyuncu kazanır.'],
    ['🎲 Sıra ve zar', 'Sıran gelince ZAR AT\'a bas; piyonun zar kadar ilerler. Başlangıç karesinden her geçişinde başlangıç ödülü alırsın.'],
    ['🏙️ Şehir satın alma', 'Boş bir şehre gelince ARSA, EV ve OTEL\'i tek seferde seçip alabilirsin. Kendi şehrine her gelişinde eksik parçaları ekleyebilirsin. TAPU 1. turdan sonra alınabilir; tapulu şehir rakipler tarafından satın alınamaz.'],
    ['💰 Kira', 'Rakibinin şehrine gelince kira ödersin. İstersen şehri sahibinden 1,5× fiyatına satın alabilirsin (tapulu değilse).'],
    ['🌍 Bölge bonusu', 'Bir bölgenin bütün şehirleri sende olunca o bölgedeki tüm kiralar 2× olur. Bölgeden bir şehir satarsan bonus bozulur.'],
    ['🔨 Açık artırma', 'AÇIK ARTIRMA karesinde bankadaki boş bir şehir satışa çıkar. Herkes aynı anda teklif verir, her tur sonunda teklifler görünür. 3 turun sonunda en yüksek teklif kazanır; 3. turda eşitlik olursa 1 ek tur oynanır, yine eşitse şehir satılmaz. PAS diyen artırmadan çıkar.'],
    ['🏦 Özel müzayede', 'MÜZAYEDE karesine gelen oyuncu bankayla bire bir teklifleşir. Bankanın gizli bir kabul fiyatı vardır; teklifin bu fiyatı geçerse şehir senin olur.'],
    ['👥 Genel müzayede', 'Tüm oyuncular aynı anda tek bir gizli teklif verir, en yüksek teklif kazanır. Sonunda bütün teklifler açıklanır.'],
    ['✈️ Seyahat', 'SEYAHAT köşesine gelince tahtadaki istediğin kareye uçarsın: boş bir şehre, kendi şehrine ya da ŞANS\'a. Başlangıçtan geçersen başlangıç ödülünü de alırsın.'],
    ['❓ Şans kartları', 'ŞANS karesinde kart çekersin: para kazanma/kaybetme, ışınlanma, hapis, müzayede, mülk koruma gibi sürprizler.'],
    ['🚔 Hapishane · Park · Vergi', 'Hapishane ve park cezası seni bekletir (park cezasında parayla beklemeden çıkabilirsin). Vergi karesi bakiyenin bir kısmını alır.'],
    ['🏷️ Mülk satma ve iflas', 'Paran yetmeyince mülklerini satarak borcunu ödeyebilir ya da bir şehri "MÜLK SATARAK AL" ile alabilirsin. Borcunu hiçbir şekilde ödeyemezsen iflas edersin.']
  ];
  function howOpen(){
    var o = $('#mcTutHow'); if(o) o.remove();
    var d = st(), got = Object.keys(d.rw || {}).length;
    o = document.createElement('div'); o.id = 'mcTutHow';
    o.innerHTML = '<div class="bx"><div class="hd"><b>📘 NASIL OYNANIR</b><button type="button" data-x="1">✕</button></div>' +
      '<div class="pl"><span>🎓 <b>Öğretici maç</b> · ' + (d.fin ? 'tamamlandı ✓ (tekrar oynayabilirsin, ödül verilmez)' : 'ödüllerin: ' + got + '/10 adım') + '</span><button type="button" data-p="1">' + (d.fin ? 'TEKRAR OYNA' : 'OYNA') + '</button></div>' +
      '<div class="ls">' + RULES.map(function(r){ return '<details><summary>' + r[0] + '</summary><p>' + esc(r[1]) + '</p></details>'; }).join('') + '</div></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function(e){ if(e.target === o || e.target.closest('[data-x]')){ o.remove(); return; }
      if(e.target.closest('[data-p]')){ o.remove(); try{ var s = $('#f14Set'); if(s){ var x = s.querySelector('[data-x]'); if(x) x.click(); else s.classList.remove('show'); } }catch(x2){} startMatch(); } });
  }
  W.monocityTutorialOpen = howOpen;
  W.monocityTutorialStart = startMatch;
  setInterval(function(){
    try{ var s = $('#f14Set'); if(!s || !s.classList.contains('show')) return; var nv = s.querySelector('.t83Nv');
      if(nv){ if(nv.querySelector('.mcTutSB')) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'mcTutSB'; b.innerHTML = '<i>📘</i>ÖĞRETİCİ';
        b.addEventListener('click', function(e){ e.stopPropagation(); e.preventDefault(); howOpen(); }, true); nv.appendChild(b); return; }
      var bx = s.querySelector('.bx'); if(!bx || bx.querySelector('.mcTutSB')) return;
      var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 't79PB mcTutSB'; b2.innerHTML = '<span>📘 ÖĞRETİCİ · NASIL OYNANIR</span><small>Kurallar ve öğretici maç</small><i>›</i>';
      b2.addEventListener('click', function(e){ e.stopPropagation(); howOpen(); }); bx.appendChild(b2);
    }catch(e){}
  }, 600);
})();
