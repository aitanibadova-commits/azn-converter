(() => {
  "use strict";

  const API = "https://open.er-api.com/v6/latest/AZN";
  const CACHE_KEY = "azn-rates-v1";
  const PREFS_KEY = "azn-prefs-v1";
  const MAX_AGE = 6 * 60 * 60 * 1000; // refresh every 6 hours

  const CURRENCIES = {
    AZN: "Azərbaycan manatı", USD: "US Dollar", EUR: "Euro", RUB: "Российский рубль",
    TRY: "Türk lirası", GBP: "British Pound", GEL: "Georgian Lari", KZT: "Қазақ теңгесі",
    UAH: "Українська гривня", AED: "UAE Dirham", CNY: "Chinese Yuan", JPY: "Japanese Yen",
    CHF: "Swiss Franc", SAR: "Saudi Riyal", IRR: "Iranian Rial"
  };
  const POPULAR = ["USD", "EUR", "RUB", "TRY", "GBP", "GEL"];

  const TEXT = {
    az: { title: "Valyuta çevirici", amount: "Məbləğ", from: "Haradan", to: "Haraya",
          popular: "Populyar valyutalar", refresh: "Yenilə", updated: "Yeniləndi", offline: "Oflayn məzənnə",
          loading: "Yüklənir…" },
    ru: { title: "Конвертер валют", amount: "Сумма", from: "Из", to: "В",
          popular: "Популярные валюты", refresh: "Обновить", updated: "Обновлено", offline: "Офлайн-курс",
          loading: "Загрузка…" },
    en: { title: "Currency converter", amount: "Amount", from: "From", to: "To",
          popular: "Popular currencies", refresh: "Refresh", updated: "Updated", offline: "Offline rates",
          loading: "Loading…" }
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    amount: $("amount"), from: $("from"), to: $("to"), swap: $("swap"),
    result: $("result"), rate: $("rate"), popular: $("popular"),
    status: $("status"), refresh: $("refresh")
  };

  // localStorage can throw (private mode, blocked storage) — never let that break the app.
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ } }
  };

  const prefs = Object.assign({ from: "USD", to: "AZN", amount: "100", lang: "az" }, store.get(PREFS_KEY));
  let data = store.get(CACHE_KEY) || { ...window.FALLBACK_RATES, offline: true };

  const t = (key) => TEXT[prefs.lang][key];

  function parseAmount(raw) {
    const n = Number(String(raw).replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
  }

  function format(value, code) {
    const digits = value !== 0 && Math.abs(value) < 1 ? 4 : 2;
    return new Intl.NumberFormat(prefs.lang, { maximumFractionDigits: digits }).format(value) + " " + code;
  }

  // Rates are "1 AZN = X", so any pair goes through AZN.
  function convert(amount, from, to) {
    const r = data.rates;
    if (!(from in r) || !(to in r)) return NaN;
    return amount / r[from] * r[to];
  }

  function fillSelects() {
    const options = Object.keys(CURRENCIES)
      .filter((code) => code in data.rates)
      .map((code) => `<option value="${code}">${code} — ${CURRENCIES[code]}</option>`)
      .join("");
    els.from.innerHTML = options;
    els.to.innerHTML = options;
    els.from.value = prefs.from;
    els.to.value = prefs.to;
  }

  function render() {
    const amount = parseAmount(els.amount.value);
    const { value: from } = els.from;
    const { value: to } = els.to;

    els.result.textContent = Number.isNaN(amount) ? "—" : format(convert(amount, from, to), to);
    els.rate.textContent = `1 ${from} = ${format(convert(1, from, to), to)}`;

    els.popular.innerHTML = POPULAR
      .filter((code) => code in data.rates)
      .map((code) => `<li data-code="${code}"><b>1 ${code}</b><span>${format(convert(1, code, "AZN"), "AZN")}</span></li>`)
      .join("");

    const label = data.offline ? t("offline") : t("updated");
    els.status.textContent = `${label}: ${data.date}`;

    Object.assign(prefs, { from, to, amount: els.amount.value });
    store.set(PREFS_KEY, prefs);
  }

  function applyLanguage() {
    document.documentElement.lang = prefs.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("active", b.dataset.lang === prefs.lang));
    render();
  }

  async function loadRates(force = false) {
    const fresh = !data.offline && data.fetchedAt && Date.now() - data.fetchedAt < MAX_AGE;
    if (fresh && !force) return;

    els.refresh.disabled = true;
    els.status.textContent = t("loading");
    try {
      const res = await fetch(API, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const json = await res.json();
      if (json.result !== "success") throw new Error(json["error-type"]);
      data = {
        base: "AZN",
        rates: json.rates,
        date: new Date(json.time_last_update_unix * 1000).toISOString().slice(0, 10),
        fetchedAt: Date.now(),
        offline: false
      };
      store.set(CACHE_KEY, data);
      fillSelects();
    } catch (err) {
      console.warn("Could not load rates, using saved ones:", err);
    } finally {
      els.refresh.disabled = false;
      render();
    }
  }

  els.amount.value = prefs.amount;
  els.amount.addEventListener("input", render);
  els.from.addEventListener("change", render);
  els.to.addEventListener("change", render);
  els.swap.addEventListener("click", () => {
    [els.from.value, els.to.value] = [els.to.value, els.from.value];
    render();
  });
  els.popular.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    els.from.value = li.dataset.code;
    els.to.value = "AZN";
    render();
  });
  els.refresh.addEventListener("click", () => loadRates(true));
  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => { prefs.lang = b.dataset.lang; applyLanguage(); }));

  fillSelects();
  applyLanguage();
  loadRates();
})();
