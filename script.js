/* ==========================================================================
   Universal Fitness & Sport Arena — Interactive Scripts
   ========================================================================== */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "916269673000";
  const ARENA_NAME = "Universal Fitness & Sport Arena";
  const ARENA_ADDRESS =
    "Universal Fitness and Sport Arena, Guru Gobind Singh Marg, Nandanvan Rd, Jarway Alias Hirapur, Raipur, Chhattisgarh 492099";
  const MAPS_LINK =
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ARENA_ADDRESS);

  // Elements
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  const filterTabs = document.querySelectorAll(".filter-tab:not(.gallery-filter-tab)");
  const sportCards = document.querySelectorAll(".sport-card");
  const bookTriggers = document.querySelectorAll(".book-trigger");

  const bookingForm = document.getElementById("booking-form");
  const sportSelect = document.getElementById("booking-sport");
  const dateInput = document.getElementById("booking-date");
  const playersInput = document.getElementById("booking-players");
  const nameInput = document.getElementById("booking-name");
  const previewText = document.getElementById("inquiry-preview-text");

  const copyInquiryBtn = document.getElementById("copy-inquiry-btn");
  const copyAddressBtn = document.getElementById("copy-address-btn");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("current-year");

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------

  let toastTimeout = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  async function copyToClipboard(text, successMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(successMessage);
    } catch {
      showToast("Unable to copy automatically — please copy manually.");
    }
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return "Flexible date";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatRupees(value) {
    return "₹" + Math.round(value).toLocaleString("en-IN");
  }

  function openWhatsApp(message) {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // ------------------------------------------------------------------------
  // Header Scroll & Mobile Menu
  // ------------------------------------------------------------------------

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    });
  }

  // ------------------------------------------------------------------------
  // Sports & Fitness Category Filter
  // ------------------------------------------------------------------------

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      sportCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  const IST_TEXT = {
    now: "IST",
    open: "Turf open 24/7",
    peak: "Peak hours — book early",
    offPeak: "Off-peak — best availability",
    gym: "Gym / coaching: confirm timings",
  };

  // ------------------------------------------------------------------------
  // Live IST Status / Peak-Hours Indicator
  // ------------------------------------------------------------------------

  const istBars = document.querySelectorAll("[data-ist-live]");

  function getIstNow() {
    // IST is a fixed UTC+5:30 offset (no daylight saving).
    const utc = Date.now() + new Date().getTimezoneOffset() * 60000;
    return new Date(utc + 5.5 * 3600000);
  }

  function renderIstStatus() {
    if (!istBars.length) return;
    const t = IST_TEXT;
    const ist = getIstNow();
    const hour = ist.getHours();
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    const clock = `${h12}:${String(ist.getMinutes()).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
    const isPeak = hour >= 18 && hour < 23;

    istBars.forEach((bar) => {
      bar.innerHTML = "";
      const chips = [
        { text: `${t.now} ${clock}`, peak: false },
        { text: t.open, peak: false },
        { text: isPeak ? t.peak : t.offPeak, peak: isPeak },
        { text: t.gym, peak: false },
      ];
      chips.forEach((chip) => {
        const span = document.createElement("span");
        span.className = "ist-chip" + (chip.peak ? " ist-chip--peak" : "");
        span.textContent = chip.text;
        bar.appendChild(span);
      });
    });
  }

  renderIstStatus();
  setInterval(renderIstStatus, 30000);

  // ------------------------------------------------------------------------
  // 24-Hour Slot Picker
  // ------------------------------------------------------------------------

  const slotGrid = document.getElementById("slot-grid");
  const slotPeriodBtns = document.querySelectorAll(".slot-period-btn");
  const slotSummaryText = document.getElementById("slot-summary-text");
  const slotClearBtn = document.getElementById("slot-clear-btn");

  // Day order starts at 5 AM so the late-night block (10 PM–5 AM) stays contiguous.
  const PERIODS = {
    morning: [5, 6, 7, 8],
    day: [9, 10, 11, 12, 13, 14, 15, 16],
    evening: [17, 18, 19, 20, 21],
    night: [22, 23, 0, 1, 2, 3, 4],
  };
  const selectedSlots = new Set([19]);
  let activePeriod = "evening";

  function hourLabel(h) {
    const hh = ((h % 24) + 24) % 24;
    const suffix = hh >= 12 ? "PM" : "AM";
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${h12} ${suffix}`;
  }

  function hourLabelFull(h) {
    return hourLabel(h).replace(" ", ":00 ");
  }

  function dayOrder(h) {
    return (h - 5 + 24) % 24;
  }

  // Merge selected hours into contiguous ranges, e.g. "7:00 PM – 9:00 PM".
  function getSlotRanges() {
    const sorted = Array.from(selectedSlots).sort((a, b) => dayOrder(a) - dayOrder(b));
    const ranges = [];
    sorted.forEach((h) => {
      const last = ranges[ranges.length - 1];
      if (last && dayOrder(h) === dayOrder(last.end) + 1) {
        last.end = h;
      } else {
        ranges.push({ start: h, end: h });
      }
    });
    return ranges.map((r) => {
      const hours = dayOrder(r.end) - dayOrder(r.start) + 1;
      return `${hourLabelFull(r.start)} – ${hourLabelFull(r.end + 1)} (${hours} hr${hours > 1 ? "s" : ""})`;
    });
  }

  function getSlotText() {
    const ranges = getSlotRanges();
    return ranges.length ? ranges.join(", ") : "Time to be confirmed";
  }

  function renderSlotGrid() {
    if (!slotGrid) return;
    slotGrid.innerHTML = "";
    PERIODS[activePeriod].forEach((h) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-chip" + (selectedSlots.has(h) ? " is-selected" : "");
      btn.textContent = hourLabel(h);
      btn.dataset.hour = String(h);
      btn.setAttribute("aria-pressed", String(selectedSlots.has(h)));
      btn.addEventListener("click", () => {
        if (selectedSlots.has(h)) selectedSlots.delete(h);
        else selectedSlots.add(h);
        onSlotsChanged();
      });
      slotGrid.appendChild(btn);
    });
  }

  function onSlotsChanged() {
    renderSlotGrid();
    if (slotSummaryText) {
      const ranges = getSlotRanges();
      slotSummaryText.textContent = ranges.length
        ? `Selected: ${ranges.join(", ")}`
        : "No slots selected — tap hours above";
    }
    if (calcHours && selectedSlots.size > 0) {
      calcHours.value = String(Math.min(12, selectedSlots.size));
    }
    updateSplit();
    updatePreview();
  }

  slotPeriodBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activePeriod = btn.dataset.period;
      slotPeriodBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderSlotGrid();
    });
  });

  if (slotClearBtn) {
    slotClearBtn.addEventListener("click", () => {
      selectedSlots.clear();
      onSlotsChanged();
    });
  }

  // ------------------------------------------------------------------------
  // Per-Player Cost Split Calculator
  // ------------------------------------------------------------------------

  const calcRate = document.getElementById("calc-rate");
  const calcHours = document.getElementById("calc-hours");
  const calcPlayers = document.getElementById("calc-players");
  const calcTotal = document.getElementById("calc-total");
  const calcPerPlayer = document.getElementById("calc-per-player");
  const presetBtns = document.querySelectorAll(".preset-btn[data-rate]");

  function getSplit() {
    const rate = Math.max(0, Number(calcRate ? calcRate.value : 0) || 0);
    const hours = Math.max(1, Number(calcHours ? calcHours.value : 1) || 1);
    const players = Math.max(1, Number(calcPlayers ? calcPlayers.value : 1) || 1);
    const total = rate * hours;
    return { rate, hours, players, total, perPlayer: Math.ceil(total / players) };
  }

  function updateSplit() {
    if (!calcTotal || !calcPerPlayer) return;
    const s = getSplit();
    calcTotal.textContent = formatRupees(s.total);
    calcPerPlayer.textContent = formatRupees(s.perPlayer);
    presetBtns.forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.rate) === s.rate);
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (calcRate) calcRate.value = btn.dataset.rate;
      updateSplit();
      updatePreview();
    });
  });

  [calcRate, calcHours, calcPlayers].forEach((field) => {
    if (!field) return;
    field.addEventListener("input", () => {
      updateSplit();
      updatePreview();
    });
  });

  // ------------------------------------------------------------------------
  // Interactive WhatsApp Slot Inquiry Builder
  // ------------------------------------------------------------------------

  function setDefaultDate(input) {
    if (!input) return;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const todayIso = `${y}-${m}-${d}`;
    input.min = todayIso;
    if (!input.value) {
      input.value = todayIso;
    }
  }

  function buildInquiryMessage() {
    const sport = sportSelect ? sportSelect.value : "Cricket / Turf Play";
    const date = formatDisplayDate(dateInput ? dateInput.value : "");
    const slot = getSlotText();
    const players = playersInput && playersInput.value.trim()
      ? playersInput.value.trim()
      : "Not specified";
    const name = nameInput && nameInput.value.trim()
      ? nameInput.value.trim()
      : "";

    const lines = [
      "Hi Universal Fitness & Sport Arena (Hirapur, Raipur)!",
      `I would like to inquire about: ${sport}`,
      `Preferred Date: ${date}`,
      `Preferred Time: ${slot}`,
      `Players / Group: ${players}`,
    ];

    if (name) {
      lines.push(`Name: ${name}`);
    }

    lines.push("Please share slot availability and pricing details. Thank you!");
    return lines.join("\n");
  }

  function updatePreview() {
    if (!previewText) return;
    previewText.textContent = buildInquiryMessage();
  }

  function applySportFromQuery() {
    if (!sportSelect) return;
    const params = new URLSearchParams(window.location.search);
    const requestedSport = params.get("sport");
    if (!requestedSport) return;

    const matchingOption = Array.from(sportSelect.options).find(
      (opt) => opt.value.toLowerCase() === requestedSport.toLowerCase()
    );
    if (matchingOption) {
      sportSelect.value = matchingOption.value;
    }
  }

  setDefaultDate(dateInput);
  applySportFromQuery();
  onSlotsChanged();

  [sportSelect, dateInput, playersInput, nameInput].forEach((field) => {
    if (!field) return;
    field.addEventListener("input", updatePreview);
    field.addEventListener("change", updatePreview);
  });

  // Pre-fill sport when clicking "Book / Inquire" on a sport card
  bookTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const sport = btn.dataset.sport;
      if (!sportSelect) {
        const target = sport
          ? `booking.html?sport=${encodeURIComponent(sport)}`
          : "booking.html";
        window.location.href = target;
        return;
      }
      if (sport) {
        sportSelect.value = sport;
        updatePreview();
      }
      const bookingSection = document.getElementById("booking");
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: "smooth" });
      }
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      openWhatsApp(buildInquiryMessage());
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener("click", () => {
      copyToClipboard(buildInquiryMessage(), "Booking inquiry copied to clipboard!");
    });
  }

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", () => {
      copyToClipboard(ARENA_ADDRESS, "Arena address copied to clipboard!");
    });
  }

  // ------------------------------------------------------------------------
  // Share Match Invite (WhatsApp Squad Share)
  // ------------------------------------------------------------------------

  const shareSquadBtn = document.getElementById("share-squad-btn");

  function buildSquadInvite() {
    const sport = sportSelect ? sportSelect.value : "Turf Match";
    const date = formatDisplayDate(dateInput ? dateInput.value : "");
    const split = getSplit();
    const lines = [
      `⚽ Match on! ${sport}`,
      `📅 ${date}`,
      `🕒 ${getSlotText()}`,
      `📍 ${ARENA_NAME}, Hirapur, Raipur`,
      MAPS_LINK,
    ];
    if (split.total > 0) {
      lines.push(
        `💰 Approx. ${formatRupees(split.perPlayer)} per player (${split.players} players, ~${formatRupees(split.total)} total)`
      );
    }
    lines.push("Reply YES to confirm your spot!");
    return lines.join("\n");
  }

  if (shareSquadBtn) {
    shareSquadBtn.addEventListener("click", async () => {
      const text = buildSquadInvite();
      if (navigator.share) {
        try {
          await navigator.share({ title: "Match Invite", text });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      window.open(
        `https://wa.me/?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  // ------------------------------------------------------------------------
  // Booking Mode Tabs (Standard vs Tournament)
  // ------------------------------------------------------------------------

  const modeTabs = document.querySelectorAll(".booking-mode-tab");
  const modePanels = document.querySelectorAll("[data-booking-panel]");

  function setBookingMode(mode) {
    modeTabs.forEach((tab) => {
      const active = tab.dataset.bookingMode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    modePanels.forEach((panel) => {
      panel.hidden = panel.dataset.bookingPanel !== mode;
    });
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => setBookingMode(tab.dataset.bookingMode));
  });

  if (modeTabs.length && new URLSearchParams(window.location.search).get("mode") === "tournament") {
    setBookingMode("tournament");
  }

  // ------------------------------------------------------------------------
  // Tournament & Corporate Registration
  // ------------------------------------------------------------------------

  const tournForm = document.getElementById("tournament-form");
  const tournFields = {
    name: document.getElementById("tourn-name"),
    sport: document.getElementById("tourn-sport"),
    teams: document.getElementById("tourn-teams"),
    date: document.getElementById("tourn-date"),
    duration: document.getElementById("tourn-duration"),
    captain: document.getElementById("tourn-captain"),
    phone: document.getElementById("tourn-phone"),
  };
  const tournPreview = document.getElementById("tourn-preview-text");
  const copyTournBtn = document.getElementById("copy-tourn-btn");

  function buildTournamentMessage() {
    const val = (el, fallback) => (el && el.value.trim() ? el.value.trim() : fallback);
    const lines = [
      "Hi Universal Fitness & Sport Arena (Hirapur, Raipur)!",
      "I would like to register a tournament / corporate event:",
      `Event: ${val(tournFields.name, "Not specified")}`,
      `Sport / Format: ${val(tournFields.sport, "Not specified")}`,
      `Teams: ${val(tournFields.teams, "Not specified")}`,
      `Preferred Date: ${formatDisplayDate(tournFields.date ? tournFields.date.value : "")}`,
      `Duration: ${val(tournFields.duration, "Not specified")}`,
      `Organizer: ${val(tournFields.captain, "Not specified")}`,
      `Phone: ${val(tournFields.phone, "Not specified")}`,
      "Please share availability, packages and pricing. Thank you!",
    ];
    return lines.join("\n");
  }

  function updateTournPreview() {
    if (tournPreview) tournPreview.textContent = buildTournamentMessage();
  }

  if (tournForm) {
    setDefaultDate(tournFields.date);
    updateTournPreview();
    Object.values(tournFields).forEach((field) => {
      if (!field) return;
      field.addEventListener("input", updateTournPreview);
      field.addEventListener("change", updateTournPreview);
    });
    tournForm.addEventListener("submit", (e) => {
      e.preventDefault();
      openWhatsApp(buildTournamentMessage());
    });
  }

  if (copyTournBtn) {
    copyTournBtn.addEventListener("click", () => {
      copyToClipboard(buildTournamentMessage(), "Tournament request copied to clipboard!");
    });
  }

  // ------------------------------------------------------------------------
  // Google Pay / UPI Advance Payment
  // ------------------------------------------------------------------------

  const upiIdEl = document.getElementById("upi-id-value");
  const upiAmountInput = document.getElementById("upi-amount");
  const upiPayLink = document.getElementById("upi-pay-link");
  const copyUpiBtn = document.getElementById("copy-upi-btn");

  function updateUpiLink() {
    if (!upiPayLink || !upiIdEl) return;
    const amount = Math.max(1, Number(upiAmountInput ? upiAmountInput.value : 0) || 0);
    const params = [
      `pa=${encodeURIComponent(upiIdEl.textContent.trim())}`,
      `pn=${encodeURIComponent(ARENA_NAME)}`,
      `am=${amount.toFixed(2)}`,
      "cu=INR",
      `tn=${encodeURIComponent("Slot advance")}`,
    ];
    upiPayLink.href = `upi://pay?${params.join("&")}`;
  }

  if (upiAmountInput) upiAmountInput.addEventListener("input", updateUpiLink);
  updateUpiLink();

  if (copyUpiBtn && upiIdEl) {
    copyUpiBtn.addEventListener("click", () => {
      copyToClipboard(upiIdEl.textContent.trim(), "UPI ID copied!");
    });
  }

  // ------------------------------------------------------------------------
  // Fitness / BMI & Goal Calculator (sports.html)
  // ------------------------------------------------------------------------

  const bmiHeight = document.getElementById("bmi-height");
  const bmiWeight = document.getElementById("bmi-weight");
  const bmiGoal = document.getElementById("bmi-goal");
  const bmiScore = document.getElementById("bmi-score");
  const bmiBadge = document.getElementById("bmi-badge");
  const bmiMarker = document.getElementById("bmi-marker");
  const bmiAdvice = document.getElementById("bmi-advice");

  const BMI_GOAL_ADVICE = {
    "fat-loss": "Aim for 3–4 strength sessions plus 2 cardio days weekly, and a modest calorie deficit.",
    muscle: "Train 4–5 days with progressive overload, eat enough protein and sleep 7–8 hours.",
    fitness: "Mix 3 gym days with turf sports like football or cricket for balanced, fun fitness.",
  };

  function updateBmi() {
    if (!bmiScore) return;
    const h = Number(bmiHeight ? bmiHeight.value : 0) / 100;
    const w = Number(bmiWeight ? bmiWeight.value : 0);
    if (!h || !w || h < 1 || w < 20) {
      bmiScore.textContent = "--";
      if (bmiBadge) bmiBadge.textContent = "Enter valid values";
      if (bmiAdvice) bmiAdvice.textContent = "Enter your height and weight to see a starter plan.";
      return;
    }
    const bmi = w / (h * h);
    let label = "Healthy range";
    if (bmi < 18.5) label = "Underweight";
    else if (bmi >= 30) label = "Obesity range";
    else if (bmi >= 25) label = "Overweight";

    bmiScore.textContent = bmi.toFixed(1);
    if (bmiBadge) bmiBadge.textContent = label;
    if (bmiMarker) {
      const pct = Math.min(100, Math.max(0, ((bmi - 15) / 25) * 100));
      bmiMarker.style.left = `${pct}%`;
    }
    if (bmiAdvice) {
      const goal = bmiGoal ? bmiGoal.value : "fitness";
      bmiAdvice.textContent =
        (BMI_GOAL_ADVICE[goal] || BMI_GOAL_ADVICE.fitness) +
        " BMI is only a rough guide — our coaches can assess you in person.";
    }
  }

  [bmiHeight, bmiWeight, bmiGoal].forEach((field) => {
    if (!field) return;
    field.addEventListener("input", updateBmi);
    field.addEventListener("change", updateBmi);
  });
  updateBmi();

  // ------------------------------------------------------------------------
  // Gallery: Filter, Lightbox & Video Toggle (gallery.html)
  // ------------------------------------------------------------------------

  const galleryTabs = document.querySelectorAll(".gallery-filter-tab");
  const galleryCards = document.querySelectorAll("[data-gallery-category]");

  galleryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.galleryFilter;
      galleryTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      galleryCards.forEach((card) => {
        const show = filter === "all" || card.dataset.galleryCategory === filter;
        card.classList.toggle("is-hidden", !show);
        card.style.display = show ? "" : "none";
      });
    });
  });

  const galleryVideo = document.getElementById("gallery-reel-video");
  const galleryVideoBtn = document.getElementById("gallery-video-play");
  if (galleryVideo && galleryVideoBtn) {
    galleryVideoBtn.addEventListener("click", () => {
      if (galleryVideo.paused) {
        galleryVideo.play().catch(() => {});
        galleryVideoBtn.textContent = "Pause";
      } else {
        galleryVideo.pause();
        galleryVideoBtn.textContent = "Play";
      }
    });
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxTriggers = Array.from(document.querySelectorAll(".lightbox-trigger"));
  let lightboxIndex = 0;
  let lightboxOpener = null;

  function showLightbox(index) {
    if (!lightbox || !lightboxTriggers.length) return;
    lightboxIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
    const el = lightboxTriggers[lightboxIndex];
    if (lightboxImg) {
      lightboxImg.src = el.dataset.src;
      lightboxImg.alt = el.dataset.caption || "";
    }
    if (lightboxCaption) lightboxCaption.textContent = el.dataset.caption || "";
  }

  function openLightbox(index, opener) {
    if (!lightbox) return;
    lightboxOpener = opener || null;
    showLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxOpener) lightboxOpener.focus();
  }

  if (lightbox) {
    lightboxTriggers.forEach((el, i) => {
      el.addEventListener("click", () => openLightbox(i, el));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(i, el);
        }
      });
    });
    if (lightboxPrev) lightboxPrev.addEventListener("click", () => showLightbox(lightboxIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener("click", () => showLightbox(lightboxIndex + 1));
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showLightbox(lightboxIndex - 1);
      else if (e.key === "ArrowRight") showLightbox(lightboxIndex + 1);
    });
  }

  // ------------------------------------------------------------------------
  // Cleanup any previously registered Service Worker
  // ------------------------------------------------------------------------

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister());
    }).catch(() => {});
  }

  // ------------------------------------------------------------------------
  // Scroll Reveal Animations
  // ------------------------------------------------------------------------

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Footer year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

})();
