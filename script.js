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
  const bookingSaveStatus = document.getElementById("booking-save-status");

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

  const DEFAULT_WHATSAPP_MESSAGE = `Hi Universal Fitness & Sport Arena (Hirapur, Raipur)! I would like to inquire about your 24/7 turf and sports facilities. Please share details about available slots, pricing, and membership options. Thank you!`;

function openWhatsApp(message) {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function sendPredefinedWhatsApp() {
    openWhatsApp(DEFAULT_WHATSAPP_MESSAGE);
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
    const contactMethod = contactMethodSelect && contactMethodSelect.value
      ? contactMethodSelect.value
      : "WhatsApp";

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

    lines.push(`Contact method: ${contactMethod}`);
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

  function setBookingSaveStatus(message, isError) {
    if (!bookingSaveStatus) return;
    bookingSaveStatus.textContent = message;
    bookingSaveStatus.classList.toggle("is-error", Boolean(isError));
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const sport = sportSelect ? sportSelect.value.trim() : "";
      const date = dateInput ? dateInput.value.trim() : "";

      if (!sport) {
        setBookingSaveStatus("Please choose a sport or service.", true);
        return;
      }
      if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        setBookingSaveStatus("Please choose a valid preferred date.", true);
        return;
      }

      setBookingSaveStatus("Opening WhatsApp...", false);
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
  // Navbar BMI Calculator Popup (available on every page)
  // ------------------------------------------------------------------------

  const bmiOpeners = document.querySelectorAll("[data-bmi-open]");

  if (bmiOpeners.length) {
    const bmiModal = document.createElement("div");
    bmiModal.className = "bmi-modal";
    bmiModal.id = "bmi-modal";
    bmiModal.setAttribute("role", "dialog");
    bmiModal.setAttribute("aria-modal", "true");
    bmiModal.setAttribute("aria-labelledby", "bmi-modal-title");
    bmiModal.hidden = true;
    bmiModal.innerHTML = `
      <div class="bmi-modal-dialog">
        <div class="bmi-modal-head">
          <div>
            <span class="eyebrow">FITNESS CHECK</span>
            <h2 class="section-title" id="bmi-modal-title">BMI Calculator</h2>
          </div>
          <button type="button" class="bmi-modal-close" id="bmi-modal-close" aria-label="Close BMI calculator">&times;</button>
        </div>
        <div class="bmi-modal-body">
          <div>
            <p class="section-desc">Enter your height and weight to get an instant BMI estimate and a starter gym plan.</p>
            <form class="booking-form" novalidate>
              <div class="form-grid">
                <div class="form-field">
                  <label for="bm-height">Height (cm)</label>
                  <input type="number" id="bm-height" min="100" max="230" value="170" />
                </div>
                <div class="form-field">
                  <label for="bm-weight">Weight (kg)</label>
                  <input type="number" id="bm-weight" min="25" max="250" value="70" />
                </div>
                <div class="form-field form-field--full">
                  <label for="bm-goal">Your Goal</label>
                  <select id="bm-goal">
                    <option value="fat-loss">Fat loss</option>
                    <option value="muscle">Muscle gain</option>
                    <option value="fitness" selected>General fitness</option>
                  </select>
                </div>
              </div>
            </form>
          </div>
          <div class="bmi-result-card" aria-live="polite">
            <div class="bmi-score-row">
              <span class="bmi-score" id="bm-score">--</span>
              <span class="bmi-badge" id="bm-badge">Enter valid values</span>
            </div>
            <div class="bmi-bar" aria-hidden="true"><span class="bmi-marker" id="bm-marker"></span></div>
            <p id="bm-advice">Enter your height and weight to see a starter plan.</p>
            <a class="btn btn-primary btn-full" href="booking.html?sport=Gym%20%2F%20Fitness%20Membership">Book Gym Trial</a>
          </div>
        </div>
      </div>`;
    document.body.appendChild(bmiModal);

    const bmClose = bmiModal.querySelector("#bmi-modal-close");
    const bmHeight = bmiModal.querySelector("#bm-height");
    const bmWeight = bmiModal.querySelector("#bm-weight");
    const bmGoal = bmiModal.querySelector("#bm-goal");
    const bmScore = bmiModal.querySelector("#bm-score");
    const bmBadge = bmiModal.querySelector("#bm-badge");
    const bmMarker = bmiModal.querySelector("#bm-marker");
    const bmAdvice = bmiModal.querySelector("#bm-advice");
    let bmiOpener = null;

    function updateModalBmi() {
      const h = Number(bmHeight.value) / 100;
      const w = Number(bmWeight.value);
      if (!h || !w || h < 1 || w < 20) {
        bmScore.textContent = "--";
        bmBadge.textContent = "Enter valid values";
        bmAdvice.textContent = "Enter your height and weight to see a starter plan.";
        return;
      }
      const bmi = w / (h * h);
      let label = "Healthy range";
      if (bmi < 18.5) label = "Underweight";
      else if (bmi >= 30) label = "Obesity range";
      else if (bmi >= 25) label = "Overweight";

      bmScore.textContent = bmi.toFixed(1);
      bmBadge.textContent = label;
      const pct = Math.min(100, Math.max(0, ((bmi - 15) / 25) * 100));
      bmMarker.style.left = `${pct}%`;
      const goal = bmGoal.value;
      bmAdvice.textContent =
        (BMI_GOAL_ADVICE[goal] || BMI_GOAL_ADVICE.fitness) +
        " BMI is only a rough guide — our coaches can assess you in person.";
    }

    function openBmiModal(opener) {
      bmiOpener = opener || null;
      updateModalBmi();
      bmiModal.hidden = false;
      document.body.style.overflow = "hidden";
      bmHeight.focus();
    }

    function closeBmiModal() {
      if (bmiModal.hidden) return;
      bmiModal.hidden = true;
      document.body.style.overflow = "";
      if (bmiOpener) bmiOpener.focus();
    }

    bmiOpeners.forEach((btn) => {
      btn.addEventListener("click", () => {
        setMenuOpen(false);
        openBmiModal(btn);
      });
    });
    bmClose.addEventListener("click", closeBmiModal);
    bmiModal.addEventListener("click", (e) => {
      if (e.target === bmiModal) closeBmiModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !bmiModal.hidden) closeBmiModal();
    });
    [bmHeight, bmWeight, bmGoal].forEach((field) => {
      field.addEventListener("input", updateModalBmi);
      field.addEventListener("change", updateModalBmi);
    });
  }

  // ------------------------------------------------------------------------
  // Floating Ask Help Button + Popup (available on every page)
  // ------------------------------------------------------------------------

  const helpButton = document.createElement("button");
  helpButton.type = "button";
  helpButton.className = "floating-help";
  helpButton.id = "floating-help";
  helpButton.setAttribute("aria-label", "Ask for help");
  helpButton.setAttribute("aria-haspopup", "dialog");
  helpButton.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M9.1 9a3 3 0 1 1 4.8 2.4c-.9.7-1.9 1.2-1.9 2.6"></path>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
    <span>Ask Help</span>`;
  document.body.appendChild(helpButton);

  const helpModal = document.createElement("div");
  helpModal.className = "bmi-modal help-modal";
  helpModal.id = "help-modal";
  helpModal.setAttribute("role", "dialog");
  helpModal.setAttribute("aria-modal", "true");
  helpModal.setAttribute("aria-labelledby", "help-modal-title");
  helpModal.hidden = true;
  helpModal.innerHTML = `
    <div class="bmi-modal-dialog help-dialog">
      <div class="bmi-modal-head">
        <div>
          <span class="eyebrow">NEED A HAND?</span>
          <h2 class="section-title" id="help-modal-title">Ask Help</h2>
        </div>
        <button type="button" class="bmi-modal-close" id="help-modal-close" aria-label="Close help">&times;</button>
      </div>
      <p class="section-desc">Ask about slots, prices, facilities or coaching. Pick the fastest way to reach us.</p>
      <div class="help-options">
        <a class="help-option" href="tel:+916269673000">
          <span class="help-option-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
          </span>
          <span><strong>Call Now</strong><small>062696 73000 · Open 24 hours</small></span>
        </a>
        <a class="help-option" href="https://wa.me/916269673000?text=Hi%20Universal%20Fitness%20%26%20Sport%20Arena%2C%20I%20need%20help%20with%20a%20booking." target="_blank" rel="noopener noreferrer">
          <span class="help-option-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
          </span>
          <span><strong>Chat on WhatsApp</strong><small>Quick replies for booking and rates</small></span>
        </a>
        <a class="help-option" href="faq.html">
          <span class="help-option-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.1 9a3 3 0 1 1 4.8 2.4c-.9.7-1.9 1.2-1.9 2.6"></path>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </span>
          <span><strong>Read FAQs</strong><small>Timings, parking, payments and more</small></span>
        </a>
      </div>
    </div>`;
  document.body.appendChild(helpModal);

  const helpClose = helpModal.querySelector("#help-modal-close");

  function openHelp() {
    helpModal.hidden = false;
    document.body.style.overflow = "hidden";
    helpClose.focus();
  }

  function closeHelp() {
    if (helpModal.hidden) return;
    helpModal.hidden = true;
    document.body.style.overflow = "";
    helpButton.focus();
  }

  helpButton.addEventListener("click", openHelp);
  helpClose.addEventListener("click", closeHelp);
  helpModal.addEventListener("click", (e) => {
    if (e.target === helpModal) closeHelp();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !helpModal.hidden) closeHelp();
  });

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

  // ------------------------------------------------------------------------
  // Fitness Tools: Weight Planner & Assistant
  // ------------------------------------------------------------------------

  const FITNESS_KEY = "ufaFitness";
  const WEIGHT_KEY = "ufaWeight";

  function readStore(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch (err) {
      return null;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* storage may be blocked */
    }
  }

  function bmiLabel(bmi) {
    if (bmi < 18.5) return "Underweight";
    if (bmi >= 30) return "Obesity range";
    if (bmi >= 25) return "Overweight";
    return "Healthy range";
  }

  function saveFitnessFromFields(hEl, wEl, gEl) {
    if (!hEl || !wEl) return;
    const height = Number(hEl.value);
    const weight = Number(wEl.value);
    if (!height || !weight || height < 100 || height > 230 || weight < 20 || weight > 300) return;
    const m = height / 100;
    const bmi = weight / (m * m);
    const goal = gEl ? gEl.value : "fitness";
    writeStore(FITNESS_KEY, {
      height,
      weight,
      goal,
      bmi: Number(bmi.toFixed(1)),
      label: bmiLabel(bmi),
      updated: Date.now(),
    });
  }

  const pageBmiFields = [
    document.getElementById("bmi-height"),
    document.getElementById("bmi-weight"),
    document.getElementById("bmi-goal"),
  ];
  const modalBmiFields = [
    document.getElementById("bm-height"),
    document.getElementById("bm-weight"),
    document.getElementById("bm-goal"),
  ];

  function bindBmiSaving(fields, saveNow) {
    if (!fields[0] || !fields[1]) return;
    const handler = () => saveFitnessFromFields(fields[0], fields[1], fields[2]);
    fields.forEach((field) => {
      if (!field) return;
      field.addEventListener("input", handler);
      field.addEventListener("change", handler);
    });
    if (saveNow) handler();
  }

  const saveBmiOnLoad = Boolean(document.querySelector("[data-fitness-save]"));
  bindBmiSaving(pageBmiFields, saveBmiOnLoad);
  bindBmiSaving(modalBmiFields, false);

  // Weight Planner (weight.html)
  const wtHeight = document.getElementById("wt-height");
  const wtCurrent = document.getElementById("wt-current");
  const wtGoal = document.getElementById("wt-goal");
  const wtNow = document.getElementById("wt-now");
  const wtBadge = document.getElementById("wt-badge");
  const wtMarker = document.getElementById("wt-marker");
  const wtHealthy = document.getElementById("wt-healthy");
  const wtPlan = document.getElementById("wt-plan");

  function updateWeightPlan() {
    if (!wtNow) return;
    const height = Number(wtHeight ? wtHeight.value : 0);
    const current = Number(wtCurrent ? wtCurrent.value : 0);
    const goal = Number(wtGoal ? wtGoal.value : 0);
    if (!height || !current || !goal || height < 100 || height > 230 || current < 20 || current > 300 || goal < 20 || goal > 300) {
      wtNow.textContent = "--";
      if (wtBadge) wtBadge.textContent = "Enter valid values";
      if (wtHealthy) wtHealthy.textContent = "--";
      if (wtPlan) wtPlan.textContent = "Enter your height, current weight and goal weight to see your plan.";
      return;
    }
    const m = height / 100;
    const bmi = current / (m * m);
    const low = 18.5 * m * m;
    const high = 24.9 * m * m;
    const label = bmiLabel(bmi);
    wtNow.textContent = `${current.toFixed(1)} kg`;
    if (wtBadge) wtBadge.textContent = label;
    if (wtHealthy) wtHealthy.textContent = `${low.toFixed(1)} – ${high.toFixed(1)} kg`;
    if (wtMarker) {
      const min = low * 0.8;
      const max = high * 1.2;
      const pct = Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100));
      wtMarker.style.left = `${pct}%`;
    }
    const diff = current - goal;
    const goalInRange = goal >= low && goal <= high;
    let plan = "";
    if (Math.abs(diff) < 0.2) {
      plan = "You are already at your goal weight. Keep 3 gym days, turf sports and balanced meals to stay there.";
    } else {
      const weeks = Math.ceil(Math.abs(diff) / 0.5);
      const verb = diff > 0 ? "lose" : "gain";
      plan = `To ${verb} ${Math.abs(diff).toFixed(1)} kg at a steady pace of about 0.5 kg per week, plan for around ${weeks} week${weeks === 1 ? "" : "s"}. Mix 3–4 gym days with turf sports and a balanced diet.`;
    }
    if (!goalInRange) {
      plan += " Your goal weight is outside the healthy range for your height. Talk to a coach before you plan extreme changes.";
    }
    if (wtPlan) wtPlan.textContent = plan;
    writeStore(WEIGHT_KEY, {
      height,
      current: Number(current.toFixed(1)),
      goal: Number(goal.toFixed(1)),
      low: Number(low.toFixed(1)),
      high: Number(high.toFixed(1)),
      gap: Number(diff.toFixed(1)),
      label,
      updated: Date.now(),
    });
  }

  if (wtNow) {
    [wtHeight, wtCurrent, wtGoal].forEach((field) => {
      if (!field) return;
      field.addEventListener("input", updateWeightPlan);
      field.addEventListener("change", updateWeightPlan);
    });
    updateWeightPlan();
  }

  // Arena Assistant (assistant.html)
  const assistantLog = document.getElementById("assistant-log");
  const assistantForm = document.getElementById("assistant-form");
  const assistantInput = document.getElementById("assistant-input");

  if (assistantLog && assistantForm && assistantInput) {
    const FAQ_ASSISTANT_RULES = [
      {
        test: /\b(hour|hours|time|timing|timings|open|close|closing|schedule)\b/i,
        reply:
          'The arena is listed open <strong>24 hours, Monday to Sunday</strong>. Gym and coaching batches can run at set times, so confirm in advance on <a href="tel:+916269673000">062696 73000</a>. See the <a href="schedule.html">Schedule</a> page for details.',
      },
      {
        test: /\b(where|location|address|map|direction|directions|reach|near)\b/i,
        reply:
          'We are at <strong>Guru Gobind Singh Marg, Nandanvan Rd, Jarway Alias Hirapur, Raipur, Chhattisgarh 492099</strong>. Open the <a href="contact.html">Location &amp; Contact</a> page for the Google map.',
      },
      {
        test: /\b(parking|park|car|bike|two-wheeler)\b/i,
        reply:
          'Yes, parking is free. Options include a parking garage, parking lot, street parking and on-site parking. See the <a href="amenities.html">Amenities</a> page for more.',
      },
      {
        test: /\b(book|booking|slot|slots|available|availability|reserve|turf)\b/i,
        reply:
          'Open the <a href="booking.html">Book a Slot</a> page, pick your sport, date and hours, then send the ready-made message on WhatsApp. You can also call <a href="tel:+916269673000">062696 73000</a> to confirm a slot.',
      },
      {
        test: /\b(price|prices|rate|rates|cost|costs|fee|fees|charge|charges|pricing)\b/i,
        reply:
          'Rates depend on the sport, day, time and duration. Check the <a href="pricing.html">Pricing</a> page, then call or WhatsApp <a href="tel:+916269673000">062696 73000</a> for current rates. You can split the cost per player on the <a href="booking.html">booking page</a>.',
      },
      {
        test: /\b(coach|coaches|trainer|trainers|coaching|training|batch|batches)\b/i,
        reply:
          'We offer gym guidance and coaching for cricket, football, badminton, pickleball and volleyball. See the <a href="trainers.html">Trainers</a> page for details, then message us on WhatsApp to confirm current batch timings and fees.',
      },
      {
        test: /\b(wifi|wi-fi|restroom|restrooms|toilet|washroom|facility|facilities|amenities|shower|drinking)\b/i,
        reply:
          'Facilities include free Wi-Fi, clean restrooms, four free parking options, a gym and a floodlit turf. See the <a href="amenities.html">Amenities</a> page for the full list.',
      },
      {
        test: /\b(cricket|football|soccer|badminton|pickleball|volleyball|gym|sport|sports|game|games|activity|activities)\b/i,
        reply:
          'You can play box cricket and turf play, football, badminton, pickleball and volleyball, or work out in the gym. See all options on the <a href="programs.html">Programs</a> page or <a href="sports.html">Sports &amp; Turf</a> page.',
      },
      {
        test: /\b(pay|payment|payments|cash|card|advance)\b/i,
        reply:
          'Payments are handled at the arena desk. Call or WhatsApp <a href="tel:+916269673000">062696 73000</a> to confirm the accepted payment methods before you book.',
      },
      {
        test: /\b(bmi|weight|fitness|diet|calorie|body)\b/i,
        reply:
          'Try the <a href="bmi.html">BMI Calculator</a> and the <a href="weight.html">Weight Planner</a>. For a personal plan, book a gym trial or ask our coaches.',
      },
      {
        test: /\b(review|reviews|rating|ratings|google|feedback)\b/i,
        reply:
          'The arena is rated <strong>4.9 out of 5</strong> from 68 Google reviews. Read them on the <a href="reviews.html">Reviews</a> page.',
      },
      {
        test: /\b(contact|call|phone|number|whatsapp|instagram|talk)\b/i,
        reply:
          'Call or WhatsApp <a href="tel:+916269673000">062696 73000</a>, or message us on Instagram <a href="https://www.instagram.com/universal_fitness_hirapur/" target="_blank" rel="noopener noreferrer">@universal_fitness_hirapur</a>.',
      },
    ];

    const DEFAULT_ASSISTANT_REPLY =
      'I can help with timings, location, parking, booking, rates, coaching, facilities, sports and fitness tools. Pick a topic above, or call or WhatsApp <a href="tel:+916269673000">062696 73000</a> to talk to our team.';

    function addAssistantMessage(text, who, isHtml) {
      const bubble = document.createElement("div");
      bubble.className = `assistant-msg assistant-msg--${who}`;
      if (isHtml) bubble.innerHTML = text;
      else bubble.textContent = text;
      assistantLog.appendChild(bubble);
      assistantLog.scrollTop = assistantLog.scrollHeight;
    }

    function answerAssistant(question) {
      const q = question.trim();
      if (!q) return;
      addAssistantMessage(q, "user", false);
      const rule = FAQ_ASSISTANT_RULES.find((item) => item.test.test(q));
      addAssistantMessage(rule ? rule.reply : DEFAULT_ASSISTANT_REPLY, "bot", true);
    }

    document.querySelectorAll("[data-ask]").forEach((chip) => {
      chip.addEventListener("click", () => answerAssistant(chip.dataset.ask || chip.textContent));
    });

    assistantForm.addEventListener("submit", (e) => {
      e.preventDefault();
      answerAssistant(assistantInput.value);
      assistantInput.value = "";
      assistantInput.focus();
    });
  }

  // Footer year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Lightweight analytics (Google Analytics 4).
  // Replace GA_MEASUREMENT_ID with your GA4 Measurement ID (Admin -> Data Streams).
  // Leave the placeholder value to disable analytics entirely.
  const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
  function loadAnalytics() {
    if (!GA_MEASUREMENT_ID || GA_MEASUREMENT_ID === 'G-XXXXXXXXXX') return;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, { anonymize_ip: true });
  }
  function trackEvent(name, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params || {});
    }
  }
  loadAnalytics();
  document.addEventListener('click', function (e) {
    const a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) {
      trackEvent('call_click', { link_url: href });
    } else if (href.indexOf('wa.me') !== -1) {
      trackEvent('whatsapp_click', { link_url: href });
    } else if (href.indexOf('booking.html') === 0) {
      trackEvent('book_slot_click', { link_url: href });
    }
  });

})();
