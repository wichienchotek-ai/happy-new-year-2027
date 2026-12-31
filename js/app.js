/* ==========================================================================
   Love Card Interactive Web — Main Controller & Studio Customizer
   ========================================================================== */

(function () {
  const { config: initialConfig, isShared } = window.CardConfigCodec.fromLocation();
  let config = { ...initialConfig };
  let currentScene = 1;
  let splashTimer = null;
  let typingTimer = null;
  let isTypingDone = false;
  let fogCleared = false;
  let calendarTorn = false;
  let popperPopped = false;

  const $ = (id) => document.getElementById(id);

  const stage = $("stage");
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const dots = Array.from(document.querySelectorAll(".scene-dot"));
  const btnOpenStudio = $("btnOpenStudio");
  const btnSoundToggle = $("btnSoundToggle");
  const soundIcon = $("soundIcon");
  const toastEl = $("toast");

  /* ==================== HELPERS ==================== */

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-shown"), 2600);
  }

  function unlockAudioOnce() {
    if (window.LoveAudio) {
      window.LoveAudio.setConfig(config.musicMode, config.audioUrl, config.fireworkSound);
      window.LoveAudio.unlockAndStart();
    }
  }

  /* ==================== RENDER CONFIG TO DOM ==================== */

  function applyConfigToDOM() {
    document.body.setAttribute("data-theme", config.theme || "newyear");
    document.body.setAttribute("data-palette", config.palette || "kitty");
    document.title = `${config.calIntro || "มีอะไรอยากให้ดู..."} 🎀✨`;

    // Scene 1: Calendar
    $("calIntroText").textContent = config.calIntro;
    $("calPrevMonth").textContent = config.prevMonth;
    $("calPrevDay").textContent = config.prevDay;
    $("calPrevWeekday").textContent = config.prevWeekday;
    $("calPrevNote").textContent = config.prevNote;
    $("calNextMonth").textContent = config.nextMonth;
    $("calNextDay").textContent = config.nextDay;
    $("calNextWeekday").textContent = config.nextWeekday;
    $("calNextNote").textContent = config.nextNote;
    $("calHintText").textContent = config.calHint || "เปิดเสียงด้วยนะ แล้วรูดฉีกปฏิทินลงมาเลย";

    // Scene 2: Splash
    $("splashScript").textContent = config.splashScript;
    $("splashBig").textContent = config.splashBig;
    $("splashBig").setAttribute("data-text", config.splashBig);
    $("splashSub").textContent = config.splashSub;

    // Scene 3: Fog
    $("fogHintText").textContent = config.fogHint || "ลองใช้นิ้วเช็ดกระจกดูสิ";
    $("fogLine1").textContent = config.fog1;
    $("fogLine2").textContent = config.fog2;
    $("fogLine3").textContent = config.fog3;

    // Scene 4: Popper
    $("popperHintText").textContent = config.popperHint || "ดึงเชือกลงมาเลย";

    // Scene 5: Letter
    $("letterHeader").textContent = config.letterHeader;
    if (currentScene === 5 && isTypingDone) {
      $("letterGreeting").textContent = config.letterGreeting;
      $("letterBody").textContent = config.letterBody;
      $("letterSignature").textContent = config.letterSig;
    }

    // Scene 6: Finale
    $("finaleTitle").textContent = config.finaleTitle;
    $("finaleSubtitle").textContent = config.finaleSub;
    $("finaleSign").textContent = config.letterSig;

    // Audio config
    if (window.LoveAudio) {
      window.LoveAudio.setConfig(config.musicMode, config.audioUrl, config.fireworkSound);
    }

    // Hide studio button if shared & configured to hide
    if (isShared && config.hideStudio) {
      btnOpenStudio.classList.add("is-hidden");
      $("btnMakeOwn").classList.remove("is-hidden");
    } else {
      btnOpenStudio.classList.remove("is-hidden");
    }
  }

  /* ==================== SCENE TRANSITION ENGINE ==================== */

  function goToScene(num) {
    clearTimeout(splashTimer);
    clearTimeout(typingTimer);
    window.scrollTo(0, 0);
    stage.scrollTop = 0;

    currentScene = num;
    scenes.forEach((el) => {
      const n = Number(el.dataset.scene);
      el.classList.toggle("is-active", n === num);
    });
    dots.forEach((dot) => {
      dot.classList.toggle("is-active", Number(dot.dataset.goto) === num);
    });

    if (window.LoveFX) {
      window.LoveFX.setSceneMode(num);
    }

    if (num === 1) {
      resetCalendarScene();
    } else if (num === 2) {
      if (window.LoveFX) window.LoveFX.burstFireworksCluster(8);
      // Auto advance gently if user just watches, or let them tap
      splashTimer = setTimeout(() => {
        if (currentScene === 2 && !$("studioDrawer").classList.contains("is-open")) {
          goToScene(3);
        }
      }, 5400);
    } else if (num === 3) {
      initFogScene();
    } else if (num === 4) {
      resetPopperScene();
    } else if (num === 5) {
      startLetterScene();
      if (window.LoveFX) window.LoveFX.burstFireworksCluster(4);
    } else if (num === 6) {
      if (window.LoveFX) window.LoveFX.burstFireworksCluster(8);
      if (window.LoveAudio) window.LoveAudio.playChime();
    }
  }

  /* ==================== SCENE 1: TEAR-OFF CALENDAR ==================== */

  const calPage = $("calCurrentPage");
  const calDragHint = $("calDragHint");
  const btnCalNext = $("btnCalNext");
  let calDragging = false;
  let calStartY = 0;
  let calStartX = 0;
  let calDy = 0;
  let calDx = 0;

  function resetCalendarScene() {
    calendarTorn = false;
    calDragging = false;
    calDy = 0;
    calDx = 0;
    calPage.classList.remove("is-torn", "is-snapping");
    calPage.style.transform = "";
    calPage.style.opacity = "1";
    calDragHint.classList.remove("is-hidden");
    $("calHintText").classList.remove("is-hidden");
    btnCalNext.classList.add("is-hidden");
  }

  function completeCalendarTear() {
    if (calendarTorn) return;
    calendarTorn = true;
    unlockAudioOnce();
    if (window.LoveAudio) window.LoveAudio.playPaperTear();

    calDragHint.classList.add("is-hidden");
    calPage.classList.remove("is-snapping");
    calPage.classList.add("is-torn");
    calPage.style.transform = `translate3d(${calDx * 1.4 + 28}px, 520px, 0) rotate(${14 + Math.min(18, Math.abs(calDx) * 0.12)}deg) scale(0.92)`;
    calPage.style.opacity = "0";

    setTimeout(() => {
      if (window.LoveFX) window.LoveFX.burstFireworksCluster(6);
      $("calHintText").classList.add("is-hidden");
      btnCalNext.classList.remove("is-hidden");
    }, 260);

    // Smooth auto-transition to Glitter Splash
    splashTimer = setTimeout(() => {
      if (currentScene === 1 && !$("studioDrawer").classList.contains("is-open")) {
        goToScene(2);
      }
    }, 2350);
  }

  calPage.addEventListener("pointerdown", (e) => {
    if (calendarTorn) return;
    unlockAudioOnce();
    calDragging = true;
    calStartY = e.clientY;
    calStartX = e.clientX;
    calDy = 0;
    calDx = 0;
    calPage.classList.remove("is-snapping");
    calPage.setPointerCapture(e.pointerId);
  });

  calPage.addEventListener("pointermove", (e) => {
    if (!calDragging || calendarTorn) return;
    calDy = Math.max(0, e.clientY - calStartY);
    calDx = (e.clientX - calStartX) * 0.35;
    const progress = Math.min(1, calDy / 145);
    const tilt = (calDx * 0.08) + progress * 5.5;
    const skew = progress * 2.5;
    calPage.style.transform = `translate3d(${calDx}px, ${calDy}px, 0) rotate(${tilt}deg) skewX(${skew}deg)`;
    if (window.LoveFX && calDy > 18 && Math.random() > 0.65) {
      window.LoveFX.spawnTouchSparkle(e.clientX, e.clientY, 1);
    }
  });

  function endCalendarDrag() {
    if (!calDragging || calendarTorn) return;
    calDragging = false;
    if (calDy >= 82) {
      completeCalendarTear();
    } else {
      calPage.classList.add("is-snapping");
      calPage.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
      if (calDy < 8) {
        showToast("ลองลากกระดาษปฏิทินลงด้านล่างเพื่อฉีกนะ ↓");
      }
    }
  }

  calPage.addEventListener("pointerup", endCalendarDrag);
  calPage.addEventListener("pointercancel", endCalendarDrag);
  calPage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") completeCalendarTear();
  });
  btnCalNext.addEventListener("click", () => goToScene(2));

  /* ==================== SCENE 2: SPLASH ==================== */

  $("btnSplashNext").addEventListener("click", () => {
    unlockAudioOnce();
    goToScene(3);
  });

  /* ==================== SCENE 3: WIPE THE FOGGY GLASS ==================== */

  const fogCanvas = $("fogCanvas");
  const fogCtx = fogCanvas.getContext("2d");
  const fogHintOverlay = $("fogHintOverlay");
  const btnFogNext = $("btnFogNext");
  const GRID_COLS = 22;
  const GRID_ROWS = 22;
  let fogGrid = new Uint8Array(GRID_COLS * GRID_ROWS);
  let fogPointerDown = false;
  let fogLastPos = null;

  function initFogScene() {
    fogCleared = false;
    fogPointerDown = false;
    fogLastPos = null;
    fogGrid = new Uint8Array(GRID_COLS * GRID_ROWS);

    fogCanvas.classList.remove("is-cleared");
    fogHintOverlay.classList.remove("is-faded");
    btnFogNext.classList.add("is-hidden");

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fogCanvas.width = Math.floor(w * dpr);
    fogCanvas.height = Math.floor(h * dpr);
    fogCanvas.style.width = w + "px";
    fogCanvas.style.height = h + "px";
    fogCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Draw dreamy frosted glass condensation surface (pure pearl-white & baby pink in Kitty mode)
    const isKitty = (config.palette || "kitty") !== "cosmic";
    fogCtx.globalCompositeOperation = "source-over";
    const grad = fogCtx.createLinearGradient(0, 0, w, h);
    if (isKitty) {
      grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
      grad.addColorStop(0.5, "rgba(255, 240, 248, 0.95)");
      grad.addColorStop(1, "rgba(255, 224, 240, 0.96)");
    } else {
      grad.addColorStop(0, "rgba(222, 224, 240, 0.94)");
      grad.addColorStop(0.5, "rgba(209, 203, 232, 0.92)");
      grad.addColorStop(1, "rgba(196, 184, 224, 0.94)");
    }
    fogCtx.fillStyle = grad;
    fogCtx.fillRect(0, 0, w, h);

    // Add soft condensation cloud patches & frost droplets
    for (let i = 0; i < 65; i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      const rr = 35 + Math.random() * 110;
      const rg = fogCtx.createRadialGradient(rx, ry, 0, rx, ry, rr);
      rg.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      rg.addColorStop(1, "rgba(255, 255, 255, 0)");
      fogCtx.fillStyle = rg;
      fogCtx.beginPath();
      fogCtx.arc(rx, ry, rr, 0, Math.PI * 2);
      fogCtx.fill();
    }

    // Tiny frost speckles
    fogCtx.fillStyle = "rgba(255, 255, 255, 0.35)";
    for (let i = 0; i < 240; i++) {
      fogCtx.beginPath();
      fogCtx.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.8, 0, Math.PI * 2);
      fogCtx.fill();
    }
  }

  function wipeFogAt(x, y) {
    if (fogCleared) return;
    const radius = Math.max(44, Math.min(window.innerWidth, window.innerHeight) * 0.088);

    fogCtx.save();
    fogCtx.globalCompositeOperation = "destination-out";

    const drawStamp = (px, py) => {
      const g = fogCtx.createRadialGradient(px, py, radius * 0.25, px, py, radius);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.65, "rgba(0,0,0,0.85)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      fogCtx.fillStyle = g;
      fogCtx.beginPath();
      fogCtx.arc(px, py, radius, 0, Math.PI * 2);
      fogCtx.fill();

      // Mark grid cells covered
      const w = window.innerWidth;
      const h = window.innerHeight;
      const gx0 = Math.max(0, Math.floor(((px - radius * 0.72) / w) * GRID_COLS));
      const gx1 = Math.min(GRID_COLS - 1, Math.floor(((px + radius * 0.72) / w) * GRID_COLS));
      const gy0 = Math.max(0, Math.floor(((py - radius * 0.72) / h) * GRID_ROWS));
      const gy1 = Math.min(GRID_ROWS - 1, Math.floor(((py + radius * 0.72) / h) * GRID_ROWS));
      for (let gy = gy0; gy <= gy1; gy++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          fogGrid[gy * GRID_COLS + gx] = 1;
        }
      }
    };

    if (fogLastPos) {
      const dx = x - fogLastPos.x;
      const dy = y - fogLastPos.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 16));
      for (let i = 1; i <= steps; i++) {
        drawStamp(fogLastPos.x + (dx * i) / steps, fogLastPos.y + (dy * i) / steps);
      }
    } else {
      drawStamp(x, y);
    }
    fogCtx.restore();
    fogLastPos = { x, y };

    fogHintOverlay.classList.add("is-faded");
    if (window.LoveAudio) window.LoveAudio.playWipeSparkle();
    if (window.LoveFX) window.LoveFX.spawnTouchSparkle(x, y, 2);

    // Check cleared ratio in the central 65% area where the message lives
    let centralTotal = 0;
    let centralCleared = 0;
    for (let gy = 4; gy < GRID_ROWS - 4; gy++) {
      for (let gx = 3; gx < GRID_COLS - 3; gx++) {
        centralTotal++;
        if (fogGrid[gy * GRID_COLS + gx]) centralCleared++;
      }
    }

    if (centralCleared / centralTotal >= 0.42) {
      fogCleared = true;
      fogCanvas.classList.add("is-cleared");
      btnFogNext.classList.remove("is-hidden");
      if (window.LoveFX) window.LoveFX.burstFireworksCluster(6);
      if (window.LoveAudio) window.LoveAudio.playChime();
    }
  }

  fogCanvas.addEventListener("pointerdown", (e) => {
    unlockAudioOnce();
    fogPointerDown = true;
    fogLastPos = null;
    fogCanvas.setPointerCapture(e.pointerId);
    wipeFogAt(e.clientX, e.clientY);
  });

  fogCanvas.addEventListener("pointermove", (e) => {
    if (!fogPointerDown) return;
    wipeFogAt(e.clientX, e.clientY);
  });

  const stopFogWipe = () => {
    fogPointerDown = false;
    fogLastPos = null;
  };
  fogCanvas.addEventListener("pointerup", stopFogWipe);
  fogCanvas.addEventListener("pointercancel", stopFogWipe);

  btnFogNext.addEventListener("click", () => goToScene(4));

  /* ==================== SCENE 4: PULL PARTY POPPER ==================== */

  const popperRig = $("popperRig");
  const popperCone = $("popperCone");
  const popperString = $("popperString");
  const popperHandle = $("popperHandle");
  const popperSubHint = $("popperSubHint");
  let popperDragging = false;
  let popperStartY = 0;
  let popperPull = 0;

  function resetPopperScene() {
    popperPopped = false;
    popperDragging = false;
    popperPull = 0;
    popperRig.classList.remove("is-popped");
    popperCone.style.transform = "";
    popperString.style.height = "76px";
    popperHandle.style.transform = "";
    const isKitty = (config.palette || "kitty") !== "cosmic";
    popperSubHint.textContent = isKitty
      ? "จับน้องคิตตี้แล้วลากลงด้านล่างนะ ↓"
      : "จับห่วงสีทองแล้วลากลงด้านล่างนะ ↓";
  }

  function triggerPopperExplosion() {
    if (popperPopped) return;
    popperPopped = true;
    popperDragging = false;
    unlockAudioOnce();

    popperRig.classList.add("is-popped");
    stage.classList.add("is-shaking");
    setTimeout(() => stage.classList.remove("is-shaking"), 380);

    if (window.LoveAudio) window.LoveAudio.playPopperBang();

    const rect = popperCone.getBoundingClientRect();
    const ox = rect.left + rect.width * 0.5;
    const oy = rect.top + 18;
    if (window.LoveFX) {
      window.LoveFX.spawnConfettiBurst(ox, oy, 155);
      setTimeout(() => window.LoveFX.spawnConfettiBurst(ox, oy - 30, 80), 220);
    }

    setTimeout(() => {
      if (currentScene === 4) goToScene(5);
    }, 950);
  }

  function onPopperDown(e) {
    if (popperPopped) return;
    unlockAudioOnce();
    popperDragging = true;
    popperStartY = e.clientY;
    popperPull = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPopperMove(e) {
    if (!popperDragging || popperPopped) return;
    popperPull = Math.max(0, Math.min(130, e.clientY - popperStartY));
    const ratio = popperPull / 95;
    const wobble = Math.sin(popperPull * 0.45) * Math.min(6, ratio * 6);
    popperString.style.height = `${76 + popperPull}px`;
    popperCone.style.transform = `translateY(${popperPull * 0.14}px) rotate(${wobble}deg) scale(${1 + ratio * 0.06}, ${1 - ratio * 0.04})`;
    popperHandle.style.transform = `scale(${1 + ratio * 0.12})`;

    if (popperPull >= 88) {
      triggerPopperExplosion();
    }
  }

  function onPopperUp() {
    if (!popperDragging || popperPopped) return;
    popperDragging = false;
    if (popperPull >= 72) {
      triggerPopperExplosion();
    } else {
      popperString.style.height = "76px";
      popperCone.style.transform = "";
      popperHandle.style.transform = "";
      if (popperPull < 12) {
        showToast("ลากห่วงสีทองลงด้านล่างแรง ๆ เลยนะ! 🎉");
      }
    }
  }

  [popperHandle, popperCone].forEach((el) => {
    el.addEventListener("pointerdown", onPopperDown);
    el.addEventListener("pointermove", onPopperMove);
    el.addEventListener("pointerup", onPopperUp);
    el.addEventListener("pointercancel", onPopperUp);
  });

  /* ==================== SCENE 5: PARCHMENT SCROLL LETTER ==================== */

  const scrollContainer = $("scrollContainer");
  const letterGreeting = $("letterGreeting");
  const letterBody = $("letterBody");
  const letterSignature = $("letterSignature");
  const btnLetterNext = $("btnLetterNext");

  function finishLetterImmediately() {
    clearTimeout(typingTimer);
    isTypingDone = true;
    letterGreeting.textContent = config.letterGreeting;
    letterBody.textContent = config.letterBody;
    letterBody.classList.remove("is-typing");
    letterSignature.textContent = config.letterSig;
    letterSignature.classList.add("is-shown");
    btnLetterNext.classList.remove("is-hidden");
  }

  function startLetterScene() {
    clearTimeout(typingTimer);
    isTypingDone = false;

    scrollContainer.classList.remove("is-open");
    letterGreeting.textContent = "";
    letterBody.textContent = "";
    letterBody.classList.remove("is-typing");
    letterSignature.textContent = "";
    letterSignature.classList.remove("is-shown");
    btnLetterNext.classList.add("is-hidden");

    // Unfurl scroll smoothly
    requestAnimationFrame(() => {
      setTimeout(() => {
        scrollContainer.classList.add("is-open");
        letterGreeting.textContent = config.letterGreeting;
        letterBody.classList.add("is-typing");

        const fullText = config.letterBody || "";
        let idx = 0;

        const typeNext = () => {
          if (currentScene !== 5 || isTypingDone) return;
          if (idx < fullText.length) {
            const ch = fullText[idx];
            letterBody.textContent += ch;
            idx++;
            if (idx % 3 === 0 && ch.trim() && window.LoveAudio) {
              window.LoveAudio.playTypeTick();
            }
            const scrollPaper = $("scrollPaper");
            scrollPaper.scrollTop = scrollPaper.scrollHeight;
            const delay = ch === "\n" ? 260 : 38;
            typingTimer = setTimeout(typeNext, delay);
          } else {
            finishLetterImmediately();
          }
        };

        typingTimer = setTimeout(typeNext, 420);
      }, 120);
    });
  }

  $("scrollPaper").addEventListener("click", () => {
    if (currentScene === 5 && !isTypingDone) {
      finishLetterImmediately();
    }
  });

  btnLetterNext.addEventListener("click", () => goToScene(6));

  /* ==================== SCENE 6: FINALE ACTIONS ==================== */

  $("btnReplay").addEventListener("click", () => {
    unlockAudioOnce();
    goToScene(1);
  });

  $("btnMakeOwn").addEventListener("click", () => openStudio());

  /* ==================== TOP CONTROLS & DOTS ==================== */

  btnSoundToggle.addEventListener("click", () => {
    if (!window.LoveAudio) return;
    const next = !window.LoveAudio.enabled;
    window.LoveAudio.setEnabled(next);
    soundIcon.textContent = next ? "🔊" : "🔇";
    showToast(next ? "เปิดเสียงแล้ว 🎵" : "ปิดเสียงแล้ว 🔇");
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      unlockAudioOnce();
      goToScene(Number(dot.dataset.goto));
    });
  });

  /* ==================== STUDIO CUSTOMIZER DRAWER ==================== */

  const studioDrawer = $("studioDrawer");
  const studioBackdrop = $("studioBackdrop");

  function openStudio() {
    syncFormFromConfig();
    studioDrawer.classList.add("is-open");
    studioBackdrop.classList.remove("is-hidden");
  }

  function closeStudio() {
    studioDrawer.classList.remove("is-open");
    studioBackdrop.classList.add("is-hidden");
  }

  btnOpenStudio.addEventListener("click", openStudio);
  $("btnCloseStudio").addEventListener("click", closeStudio);
  studioBackdrop.addEventListener("click", closeStudio);

  const FIELD_BINDINGS = [
    ["inpToName", "toName"],
    ["inpFromName", "fromName"],
    ["inpCalIntro", "calIntro"],
    ["inpPrevMonth", "prevMonth"],
    ["inpPrevDay", "prevDay"],
    ["inpPrevWeekday", "prevWeekday"],
    ["inpPrevNote", "prevNote"],
    ["inpNextMonth", "nextMonth"],
    ["inpNextDay", "nextDay"],
    ["inpNextWeekday", "nextWeekday"],
    ["inpNextNote", "nextNote"],
    ["inpSplashScript", "splashScript"],
    ["inpSplashBig", "splashBig"],
    ["inpSplashSub", "splashSub"],
    ["inpFog1", "fog1"],
    ["inpFog2", "fog2"],
    ["inpFog3", "fog3"],
    ["inpLetterHeader", "letterHeader"],
    ["inpLetterGreeting", "letterGreeting"],
    ["inpLetterBody", "letterBody"],
    ["inpLetterSig", "letterSig"],
    ["inpFinaleTitle", "finaleTitle"],
    ["inpFinaleSub", "finaleSub"],
    ["inpMusicMode", "musicMode"],
    ["inpFireworkSound", "fireworkSound"],
    ["inpAudioUrl", "audioUrl"]
  ];

  function syncFormFromConfig() {
    for (const [id, key] of FIELD_BINDINGS) {
      const el = $(id);
      if (el) el.value = config[key] ?? "";
    }
    $("inpHideStudio").checked = Boolean(config.hideStudio);
    $("customAudioWrap").classList.toggle("is-hidden", config.musicMode !== "custom");

    document.querySelectorAll(".theme-chip[data-theme-pick]").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.themePick === config.theme);
    });
    document.querySelectorAll(".theme-chip[data-palette-pick]").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.palettePick === (config.palette || "kitty"));
    });
  }

  FIELD_BINDINGS.forEach(([id, key]) => {
    const el = $(id);
    if (!el) return;
    const evt = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evt, () => {
      const prevTo = config.toName;
      const prevFrom = config.fromName;
      config[key] = el.value;

      // Smart convenience sync when user updates To / From names
      if (key === "toName" && el.value.trim()) {
        const nextTo = el.value.trim();
        if (config.letterGreeting === `ถึง${prevTo}`) {
          config.letterGreeting = `ถึง${nextTo}`;
          $("inpLetterGreeting").value = config.letterGreeting;
        }
        if (config.nextNote.endsWith(prevTo)) {
          config.nextNote = config.nextNote.slice(0, -prevTo.length) + nextTo;
          $("inpNextNote").value = config.nextNote;
        }
        if (config.splashSub.endsWith(prevTo)) {
          config.splashSub = config.splashSub.slice(0, -prevTo.length) + nextTo;
          $("inpSplashSub").value = config.splashSub;
        }
      }
      if (key === "fromName" && el.value.trim()) {
        const nextFrom = el.value.trim();
        if (config.letterSig.endsWith(prevFrom)) {
          config.letterSig = config.letterSig.slice(0, -prevFrom.length) + nextFrom;
          $("inpLetterSig").value = config.letterSig;
        }
      }

      if (key === "musicMode") {
        $("customAudioWrap").classList.toggle("is-hidden", config.musicMode !== "custom");
      }

      if (key === "fireworkSound") {
        unlockAudioOnce();
        if (window.LoveAudio) {
          window.LoveAudio.setConfig(config.musicMode, config.audioUrl, config.fireworkSound);
        }
        if (config.fireworkSound !== "mute" && window.LoveFX) {
          window.LoveFX.launchFirework(window.innerWidth * 0.72, window.innerHeight * 0.28, true);
        }
      }

      applyConfigToDOM();
    });
  });

  $("inpHideStudio").addEventListener("change", (e) => {
    config.hideStudio = e.target.checked;
  });

  // Preview firework sound button
  const btnTestFirework = $("btnTestFirework");
  if (btnTestFirework) {
    btnTestFirework.addEventListener("click", () => {
      unlockAudioOnce();
      if (window.LoveAudio) {
        window.LoveAudio.setConfig(config.musicMode, config.audioUrl, config.fireworkSound);
      }
      if (config.fireworkSound === "mute") {
        showToast("ปิดเสียงพลุอยู่ครับ ลองเลือกสไตล์เสียงอื่นก่อนนะ 🔇");
        return;
      }
      if (window.LoveFX) {
        window.LoveFX.launchFirework(window.innerWidth * 0.72, window.innerHeight * 0.26, true);
      }
    });
  }

  // Palette selector (Pink Kitty vs Cosmic Night)
  document.querySelectorAll(".theme-chip[data-palette-pick]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const pal = chip.dataset.palettePick;
      config.palette = pal;
      syncFormFromConfig();
      applyConfigToDOM();
      if (currentScene === 3 && !fogCleared) initFogScene();
      if (currentScene === 4 && !popperPopped) resetPopperScene();
      showToast(pal === "kitty" ? "เปลี่ยนเป็นธีมชมพูคิตตี้แล้ว 🎀" : "เปลี่ยนเป็นธีมม่วงกลางคืนแล้ว 🌌");
    });
  });

  // Theme preset selector
  document.querySelectorAll(".theme-chip[data-theme-pick]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const pick = chip.dataset.themePick;
      if (!window.LOVE_THEMES[pick]) return;
      const keepPalette = config.palette || "kitty";
      config = { ...window.LOVE_THEMES[pick], palette: keepPalette };
      syncFormFromConfig();
      applyConfigToDOM();
      showToast(`เปลี่ยนเป็นธีม "${chip.querySelector(".theme-chip__name").textContent}" แล้ว ✨`);
    });
  });

  // Scene jump buttons
  document.querySelectorAll(".jump-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.jump);
      goToScene(target);
      if (window.innerWidth < 820) {
        closeStudio();
      }
    });
  });

  // Copy Share Link
  $("btnCopyShareLink").addEventListener("click", async () => {
    const encoded = window.CardConfigCodec.encode(config);
    const baseUrl = window.location.href.split("#")[0].split("?")[0];
    const shareUrl = `${baseUrl}#c=${encoded}`;

    // Update browser hash so current tab reflects it too
    try {
      window.history.replaceState(null, "", `#c=${encoded}`);
    } catch (_) {}

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("คัดลอกลิงก์แชร์เรียบร้อย! ส่งให้คนพิเศษได้เลย 🔗✨");
    } catch (_) {
      window.prompt("คัดลอกลิงก์ด้านล่างเพื่อแชร์:", shareUrl);
    }
  });

  // Export Standalone Single-File HTML (ready for GitHub Pages / sending directly)
  $("btnExportHtml").addEventListener("click", async () => {
    try {
      const [cssRes, themesRes, audioRes, fxRes, appRes] = await Promise.all([
        fetch("css/styles.css").then((r) => r.text()),
        fetch("js/themes.js").then((r) => r.text()),
        fetch("js/audio.js").then((r) => r.text()),
        fetch("js/effects.js").then((r) => r.text()),
        fetch("js/app.js").then((r) => r.text())
      ]);

      const clone = document.documentElement.cloneNode(true);
      // Reset runtime states in exported markup
      const drawer = clone.querySelector("#studioDrawer");
      if (drawer) drawer.classList.remove("is-open");
      const backdrop = clone.querySelector("#studioBackdrop");
      if (backdrop) backdrop.classList.add("is-hidden");

      // Inline local asset images & audio as base64 data URLs so standalone HTML is 100% self-contained
      const mediaEls = Array.from(clone.querySelectorAll('img[src^="assets/"], audio[src^="assets/"]'));
      await Promise.all(
        mediaEls.map(async (el) => {
          try {
            const resp = await fetch(el.getAttribute("src"));
            const blob = await resp.blob();
            const dataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            });
            el.setAttribute("src", dataUrl);
          } catch (_) {}
        })
      );

      // Replace external stylesheet with inline <style>
      const linkCss = clone.querySelector('link[href="css/styles.css"]');
      if (linkCss) {
        const styleEl = document.createElement("style");
        styleEl.textContent = cssRes;
        linkCss.replaceWith(styleEl);
      }

      // Remove external script tags
      clone.querySelectorAll("script[src]").forEach((s) => s.remove());

      // Inject embedded config + all scripts inline
      const safeJson = JSON.stringify(config).replace(/</g, "\\u003c");
      const inlineScript = document.createElement("script");
      inlineScript.textContent =
        `window.__EMBEDDED_CARD_CONFIG__ = ${safeJson};\n` +
        `${themesRes}\n${audioRes}\n${fxRes}\n${appRes}`;
      clone.querySelector("body").appendChild(inlineScript);

      const finalHtml = "<!DOCTYPE html>\n" + clone.outerHTML;
      const blob = new Blob([finalHtml], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `love-card-${config.theme || "newyear"}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("ดาวน์โหลดไฟล์ HTML เดี่ยวเรียบร้อย! อัปขึ้น GitHub Pages ได้เลย 💾");
    } catch (err) {
      showToast("กรุณาเปิดผ่าน START-WEB.bat หรือเซิร์ฟเวอร์เพื่อส่งออกไฟล์เดี่ยว");
      console.error(err);
    }
  });

  /* ==================== TAP SKY TO LAUNCH EXTRA FIREWORKS & UNLOCK AUDIO ==================== */

  document.addEventListener("pointerdown", () => {
    unlockAudioOnce();
  }, { passive: true });

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, input, textarea, select, .calendar-page--current, .scroll-paper")) {
      return;
    }
    if (currentScene === 2 || currentScene === 6) {
      unlockAudioOnce();
      if (window.LoveFX) {
        window.LoveFX.launchFirework(e.clientX, e.clientY, true);
      }
    }
  });

  /* ==================== BOOT ==================== */

  applyConfigToDOM();
  syncFormFromConfig();
  goToScene(1);
})();
