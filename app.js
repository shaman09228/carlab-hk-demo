(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. LIVE HONG KONG OPENING HOURS STATUS (Asia/Hong_Kong)
  // Tue-Sat: 10:00 - 20:30 (last order 20:00)
  // Sun: 10:00 - 19:00 (last order 18:30) | Mon: Closed
  // =========================================================================
  function updateLiveStatus() {
    const dot = document.getElementById('statusDot');
    const text = document.getElementById('statusText');
    if (!dot || !text) return;

    const now = new Date();
    const hkParts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Hong_Kong',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const day = hkParts.find((p) => p.type === 'weekday')?.value || 'Tue';
    const hour = parseInt(hkParts.find((p) => p.type === 'hour')?.value || '12', 10);
    const minute = parseInt(hkParts.find((p) => p.type === 'minute')?.value || '0', 10);
    const mins = hour * 60 + minute;

    let open = false;
    let label = '';

    if (day === 'Mon') {
      label = '今日逢星期一休息 · 星期二 10:00 營業（黃大仙鳴鳳街56號）';
    } else if (day === 'Sun') {
      if (mins >= 600 && mins < 1110) {
        open = true;
        label = '營業中 · 黃大仙鳴鳳街56號 · 先到先洗（18:30 截單）';
      } else {
        label = '今日已截單 · 星期日營業至 19:00（18:30 截單）';
      }
    } else {
      if (mins >= 600 && mins < 1200) {
        open = true;
        label = '營業中 · 黃大仙鳴鳳街56號 · 先到先洗（20:00 截單）';
      } else {
        label = '休息時間 · 星期二至六 10:00–20:30（20:00 截單）';
      }
    }

    dot.classList.toggle('is-closed', !open);
    text.textContent = label;
  }
  updateLiveStatus();

  // =========================================================================
  // 2. SUBTLE SCROLL-DRIVEN BAY PUSH IN HERO
  // =========================================================================
  if (!prefersReducedMotion) {
    const heroImg = document.querySelector('.hero-img');
    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (ticking || !heroImg) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 700);
          const scale = 1.03 + (y / 700) * 0.08;
          heroImg.style.transform = `scale(${scale.toFixed(4)}) translateY(${(y * 0.08).toFixed(1)}px)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 3. INTERACTIVE 360° TOUCHLESS WATER-COATING SIMULATOR CANVAS
  // =========================================================================
  const stage = document.getElementById('simStage');
  const grimeCanvas = document.getElementById('grimeCanvas');
  const fxCanvas = document.getElementById('fxCanvas');
  const cleanPercentEl = document.getElementById('cleanPercent');
  const simPrompt = document.getElementById('simPrompt');
  const simNozzle = document.getElementById('simNozzle');
  const simCompleteBanner = document.getElementById('simCompleteBanner');
  const beadTestBtn = document.getElementById('beadTestBtn');
  const resetSimBtn = document.getElementById('resetSimBtn');

  if (stage && grimeCanvas && fxCanvas) {
    const gCtx = grimeCanvas.getContext('2d', { willReadFrequently: true });
    const fCtx = fxCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let spraying = false;
    let lastPt = null;
    let particles = [];
    let beads = [];
    let strokeCounter = 0;
    let hasInteracted = false;

    function buildGrimeLayer() {
      gCtx.globalCompositeOperation = 'source-over';
      gCtx.clearRect(0, 0, width, height);

      // Realistic Hong Kong rain + road film haze over the real Porsche Taycan photo
      const grad = gCtx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, 'rgba(34, 32, 29, 0.72)');
      grad.addColorStop(0.55, 'rgba(54, 48, 41, 0.80)');
      grad.addColorStop(1, 'rgba(38, 33, 27, 0.88)');
      gCtx.fillStyle = grad;
      gCtx.fillRect(0, 0, width, height);

      // Road dust speckles & dried rain spots
      for (let i = 0; i < 420; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const r = 1.5 + Math.random() * 14;
        const alpha = 0.06 + Math.random() * 0.16;
        gCtx.fillStyle = i % 3 === 0 ? `rgba(145, 134, 118, ${alpha})` : `rgba(26, 24, 21, ${alpha})`;
        gCtx.beginPath();
        gCtx.arc(x, y, r, 0, Math.PI * 2);
        gCtx.fill();
      }

      // Subtle dried water streaks
      gCtx.strokeStyle = 'rgba(180, 172, 158, 0.12)';
      gCtx.lineWidth = 2;
      for (let i = 0; i < 55; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height * 0.7;
        const len = 30 + Math.random() * 90;
        gCtx.beginPath();
        gCtx.moveTo(x, y);
        gCtx.lineTo(x + (Math.random() - 0.5) * 8, y + len);
        gCtx.stroke();
      }

      cleanPercentEl.textContent = '0%';
      simCompleteBanner.hidden = true;
      if (simPrompt) simPrompt.classList.remove('is-hidden');
      hasInteracted = false;
    }

    function resizeSim() {
      const rect = stage.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(240, Math.round(rect.height));
      grimeCanvas.width = width;
      grimeCanvas.height = height;
      fxCanvas.width = width;
      fxCanvas.height = height;
      buildGrimeLayer();
    }

    function computeCleanedPercent() {
      const step = 12;
      const data = gCtx.getImageData(0, 0, width, height).data;
      let total = 0;
      let cleared = 0;
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = data[(y * width + x) * 4 + 3];
          total++;
          if (alpha < 55) cleared++;
        }
      }
      const pct = total ? Math.min(100, Math.round((cleared / total) * 100)) : 0;
      cleanPercentEl.textContent = `${pct}%`;
      if (pct >= 84) {
        simCompleteBanner.hidden = false;
      }
    }

    function sprayAt(x, y) {
      const radius = Math.max(42, Math.min(width, height) * 0.1);
      gCtx.globalCompositeOperation = 'destination-out';
      const brush = gCtx.createRadialGradient(x, y, radius * 0.25, x, y, radius);
      brush.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
      brush.addColorStop(0.65, 'rgba(0, 0, 0, 0.55)');
      brush.addColorStop(1, 'rgba(0, 0, 0, 0)');
      gCtx.fillStyle = brush;
      gCtx.beginPath();
      gCtx.arc(x, y, radius, 0, Math.PI * 2);
      gCtx.fill();

      if (!prefersReducedMotion) {
        for (let i = 0; i < 6; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.8 + Math.random() * 4.5;
          particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.5,
            r: 1.5 + Math.random() * 2.8,
            life: 1,
          });
        }
      }

      strokeCounter++;
      if (strokeCounter % 6 === 0) {
        computeCleanedPercent();
      }
    }

    function getPt(e) {
      const rect = grimeCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * width,
        y: ((e.clientY - rect.top) / rect.height) * height,
        cssX: e.clientX - rect.left,
        cssY: e.clientY - rect.top,
      };
    }

    stage.addEventListener('pointerenter', () => {
      if (simNozzle) simNozzle.classList.add('is-visible');
    });

    stage.addEventListener('pointerleave', () => {
      spraying = false;
      lastPt = null;
      if (simNozzle) {
        simNozzle.classList.remove('is-visible', 'is-spraying');
      }
    });

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      spraying = true;
      if (!hasInteracted) {
        hasInteracted = true;
        if (simPrompt) simPrompt.classList.add('is-hidden');
      }
      if (simNozzle) simNozzle.classList.add('is-spraying');
      const pt = getPt(e);
      lastPt = pt;
      sprayAt(pt.x, pt.y);
      stage.setPointerCapture?.(e.pointerId);
    });

    stage.addEventListener('pointermove', (e) => {
      const pt = getPt(e);
      if (simNozzle) {
        simNozzle.style.transform = `translate3d(${pt.cssX}px, ${pt.cssY}px, 0)`;
      }
      if (!spraying) return;
      if (lastPt) {
        const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
        const steps = Math.max(1, Math.ceil(dist / 16));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          sprayAt(lastPt.x + (pt.x - lastPt.x) * t, lastPt.y + (pt.y - lastPt.y) * t);
        }
      } else {
        sprayAt(pt.x, pt.y);
      }
      lastPt = pt;
    });

    stage.addEventListener('pointerup', () => {
      spraying = false;
      lastPt = null;
      if (simNozzle) simNozzle.classList.remove('is-spraying');
      computeCleanedPercent();
    });

    // Hydrophobic water beading test button
    beadTestBtn?.addEventListener('click', () => {
      // Auto-clear remaining grime gently so beading shines on clean surface
      gCtx.globalCompositeOperation = 'destination-out';
      gCtx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      gCtx.fillRect(0, 0, width, height);
      cleanPercentEl.textContent = '100%';
      simCompleteBanner.hidden = false;
      if (simPrompt) simPrompt.classList.add('is-hidden');

      for (let i = 0; i < 95; i++) {
        beads.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.45,
          r: 2.5 + Math.random() * 4.5,
          vy: 1.4 + Math.random() * 3.8,
          vx: (Math.random() - 0.5) * 0.6,
          alpha: 0.9,
        });
      }
    });

    resetSimBtn?.addEventListener('click', () => {
      beads = [];
      particles = [];
      buildGrimeLayer();
    });

    // FX animation loop (spray mist + hydrophobic rolling beads)
    function animateFx() {
      fCtx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.045;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        fCtx.fillStyle = `rgba(186, 230, 253, ${p.life * 0.85})`;
        fCtx.beginPath();
        fCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fCtx.fill();
      }

      for (let i = beads.length - 1; i >= 0; i--) {
        const b = beads[i];
        b.y += b.vy;
        b.x += b.vx;
        b.vy += 0.12;
        if (b.y > height + 10) {
          beads.splice(i, 1);
          continue;
        }
        fCtx.fillStyle = `rgba(224, 242, 254, ${b.alpha * 0.72})`;
        fCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        fCtx.lineWidth = 1;
        fCtx.beginPath();
        fCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.stroke();
      }

      requestAnimationFrame(animateFx);
    }

    resizeSim();
    animateFx();
    window.addEventListener('resize', resizeSim);
  }

  // =========================================================================
  // 4. 5-STEP TOUCHLESS PROCESS SWITCHER
  // =========================================================================
  const stepBtns = document.querySelectorAll('.step-item');
  const processImg = document.getElementById('processImg');
  const processCaption = document.getElementById('processCaption');

  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stepBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      const nextImg = btn.getAttribute('data-img');
      const nextCap = btn.getAttribute('data-caption');
      if (processImg && nextImg) {
        processImg.style.opacity = '0.3';
        setTimeout(() => {
          processImg.src = nextImg;
          processImg.style.opacity = '1';
        }, 120);
      }
      if (processCaption && nextCap) {
        processCaption.textContent = nextCap;
      }
    });
  });

  // =========================================================================
  // 5. LIVE HK$ QUOTE BUILDER -> PRE-FILLED WHATSAPP MESSAGE
  // =========================================================================
  const vehicleBtns = document.querySelectorAll('.choice-card');
  const addonInputs = document.querySelectorAll('#addonList input, #specialtyList input');
  const vacuumInput = document.getElementById('vacuumInput');
  const vacuumPriceLabel = document.getElementById('vacuumPriceLabel');
  const carClubToggle = document.getElementById('carClubToggle');
  const totalPriceEl = document.getElementById('totalPrice');
  const estTimeEl = document.getElementById('estTime');
  const summaryItemsEl = document.getElementById('summaryItems');
  const clubBadge = document.getElementById('clubBadge');
  const waQuoteBtn = document.getElementById('waQuoteBtn');

  let selectedVehicle = {
    key: 'sedan5',
    label: '5 座私家車 · 無接觸水鍍膜洗車',
    base: 100,
    vac: 40,
    mins: 10,
  };

  function recalculateQuote() {
    if (vacuumInput && vacuumPriceLabel) {
      vacuumInput.dataset.price = String(selectedVehicle.vac);
      vacuumPriceLabel.textContent = `+HK$${selectedVehicle.vac}`;
    }

    const items = [{ name: selectedVehicle.label, price: selectedVehicle.base, cat: 'wash' }];
    let totalMins = selectedVehicle.mins;
    let washSubtotal = selectedVehicle.base;
    let specialtySubtotal = 0;

    addonInputs.forEach((inp) => {
      if (!inp.checked) return;
      const price = parseInt(inp.dataset.price || '0', 10);
      const mins = parseInt(inp.dataset.mins || '0', 10);
      const cat = inp.dataset.cat || 'wash';
      items.push({ name: inp.dataset.name || inp.value, price, cat });
      totalMins += mins;
      if (cat === 'specialty') specialtySubtotal += price;
      else washSubtotal += price;
    });

    const isClub = Boolean(carClubToggle?.checked);
    let discount = 0;
    if (isClub) {
      discount += 20; // -$20 single wash
      if (specialtySubtotal > 0) {
        discount += Math.round(specialtySubtotal * 0.1); // 10% off glass coating / deep clean
      }
    }

    const grandTotal = Math.max(0, washSubtotal + specialtySubtotal - discount);

    if (totalPriceEl) totalPriceEl.textContent = `HK$${grandTotal.toLocaleString('en-HK')}`;
    if (estTimeEl) {
      estTimeEl.textContent =
        totalMins >= 60
          ? `約 ${(totalMins / 60).toFixed(1).replace('.0', '')} 小時`
          : `約 ${totalMins} 分鐘`;
    }
    if (clubBadge) clubBadge.hidden = !isClub;

    if (summaryItemsEl) {
      summaryItemsEl.innerHTML = '';
      items.forEach((it) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${it.name}</span><span>HK$${it.price.toLocaleString('en-HK')}</span>`;
        summaryItemsEl.appendChild(li);
      });
      if (discount > 0) {
        const li = document.createElement('li');
        li.className = 'discount-row';
        li.innerHTML = `<span>車會會員優惠</span><span>-HK$${discount.toLocaleString('en-HK')}</span>`;
        summaryItemsEl.appendChild(li);
      }
    }

    if (waQuoteBtn) {
      const listText = items.map((i) => `• ${i.name} (HK$${i.price})`).join('\n');
      const clubLine = isClub ? `\n車會會員優惠：-HK$${discount}` : '';
      const msg = `Hi Car Lab 老闆！我喺網站計好咗報價，想查詢今日排隊／預約情況：\n${listText}${clubLine}\n預計總額：HK$${grandTotal}`;
      waQuoteBtn.href = `https://api.whatsapp.com/send?phone=85252933862&text=${encodeURIComponent(msg)}`;
    }
  }

  vehicleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      vehicleBtns.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      const vKey = btn.dataset.vehicle || 'sedan5';
      const labelMap = {
        sedan5: '5 座私家車 · 無接觸水鍍膜洗車',
        mpv7: '7 座車 / 客貨車 · 無接觸水鍍膜洗車',
        tall: '高身車 (>1.9m) · 全人手洗車',
      };
      selectedVehicle = {
        key: vKey,
        label: labelMap[vKey] || labelMap.sedan5,
        base: parseInt(btn.dataset.base || '100', 10),
        vac: parseInt(btn.dataset.vac || '40', 10),
        mins: parseInt(btn.dataset.time || '10', 10),
      };
      recalculateQuote();
    });
  });

  addonInputs.forEach((inp) => inp.addEventListener('change', recalculateQuote));
  carClubToggle?.addEventListener('change', recalculateQuote);
  recalculateQuote();

  // =========================================================================
  // 6. BILINGUAL HK CANTONESE / ENGLISH TOGGLE
  // =========================================================================
  const i18n = {
    zh: {
      brand_sub: '潔淨工房',
      nav_sim: '互動實測',
      nav_process: '5步無接觸',
      nav_quote: '即時報價',
      nav_gallery: '實景作品',
      nav_visit: '地址時間',
      nav_wa: 'WhatsApp 查詢',
      hero_title: '10分鐘無接觸水鍍膜，<br />零刷痕還原車漆光澤。',
      hero_lead:
        '一對90後車癡男女主理，黃大仙首間 360° 無接觸自動洗車屋。毋須預約、先到先洗，HK$100 即享高壓洗車連水鍍膜護理。',
      hero_cta_try: '親自試玩無接觸洗車',
      hero_cta_quote: '即時計算報價',
      spec_price_lbl: '無接觸水鍍膜洗車',
      spec_time_lbl: '全自動標準流程',
      spec_time_val: '10 分鐘',
      spec_height_lbl: '自動洗車機限高',
      spec_height_note: '(更高提供全人手)',
      spec_mode_lbl: '到場方式',
      spec_mode_val: '先到先洗 · 毋須預約',
      sim_title: '親自試噴：360° 無接觸水鍍膜實測',
      sim_desc:
        '按住並拖動高壓噴頭掃過車身，即時感受 Car Lab 零接觸高壓去污與水鍍膜鏡面效果（採用實景 Porsche Taycan 洗車後相片）。',
      sim_progress_lbl: '潔淨完成度',
      sim_bead_btn: '測試跣水珠效果',
      sim_reset_btn: '重置污漬',
      sim_drag_hint: '按住拖動噴頭沖走車身灰塵與水漬',
      sim_done_title: '全車潔淨完成 — 零接觸零花痕',
      sim_done_cta: '預約 / 計算你的愛車價錢',
      proc_title: 'HK$100 十分鐘標準五步流程',
      proc_desc:
        '全程不經傳統毛刷拍打，避免微細太陽紋；最後由兩位車癡店主親手收水，確保每部車乾爽出門口。',
      quote_title: '即時洗車與鍍膜報價器',
      quote_desc:
        '揀選你的車型與需要項目，即時計算實價，一鍵生成 WhatsApp 查詢訊息直接發給老闆確認。',
      gal_title: '黃大仙洗車屋實景記錄',
      gal_desc: '全部相片均於鳴鳳街 56 號 Car Lab 潔淨工房實拍，由日常代步車到超跑同樣細心對待。',
      visit_title: '隨時揸車過嚟，先到先洗',
    },
    en: {
      brand_sub: 'Wong Tai Sin',
      nav_sim: 'Interactive Wash',
      nav_process: '5-Step Bay',
      nav_quote: 'Live Quote',
      nav_gallery: 'Real Work',
      nav_visit: 'Visit Us',
      nav_wa: 'WhatsApp',
      hero_title: '10-minute touchless wash.<br />Zero brushes, pure gloss.',
      hero_lead:
        'Run by two car-obsessed founders in Wong Tai Sin. Walk in anytime — HK$100 for a full 360° touchless high-pressure wash with hydrophobic water coating.',
      hero_cta_try: 'Try the Touchless Spray',
      hero_cta_quote: 'Build Instant Quote',
      spec_price_lbl: 'Touchless Water-Coat Wash',
      spec_time_lbl: 'Standard Cycle',
      spec_time_val: '10 Minutes',
      spec_height_lbl: 'Bay Height Limit',
      spec_height_note: '(Hand wash >1.9m)',
      spec_mode_lbl: 'Walk-In Policy',
      spec_mode_val: 'First-Come · No Booking',
      sim_title: 'Test the 360° Touchless Water-Coating Spray',
      sim_desc:
        'Drag the high-pressure nozzle across the Porsche Taycan bay photo to rinse away HK road film and trigger our hydrophobic beading test.',
      sim_progress_lbl: 'Surface Clean',
      sim_bead_btn: 'Hydrophobic Bead Test',
      sim_reset_btn: 'Reset Grime',
      sim_drag_hint: 'Press & drag the 360° nozzle to wash the car',
      sim_done_title: 'Bay Cycle Complete — Zero Swirl Marks',
      sim_done_cta: 'Calculate Your Car Quote',
      proc_title: 'The HK$100 Five-Step Touchless Sequence',
      proc_desc:
        'Zero spinning bristles touching your clear coat — finished by hand with clean microfiber towels by the founders.',
      quote_title: 'Instant Wash & Coating Quote Builder',
      quote_desc:
        'Select your vehicle height, add-ons, or European 2-year glass coating to calculate live pricing and send straight to WhatsApp.',
      gal_title: 'Real Cars from Our Wong Tai Sin Bay',
      gal_desc:
        'Every photo is captured inside our Ming Fung Street bay — from daily commuters to supercars.',
      visit_title: 'Drive In Anytime — First Come, First Washed',
    },
  };

  let currentLang = 'zh';
  const langToggle = document.getElementById('langToggle');
  langToggle?.addEventListener('click', () => {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    langToggle.textContent = currentLang === 'zh' ? 'EN' : '繁';
    document.documentElement.lang = currentLang === 'zh' ? 'zh-HK' : 'en';
    const dict = i18n[currentLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && dict[key]) {
        if (dict[key].includes('<br')) el.innerHTML = dict[key];
        else el.textContent = dict[key];
      }
    });
  });
})();
