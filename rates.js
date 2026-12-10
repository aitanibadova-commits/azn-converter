// Offline fallback: approximate AZN rates, used only when the network is unavailable
// and nothing is cached yet. 1 AZN = X units.
window.FALLBACK_RATES = {
  date: "2026-12-01",
  base: "AZN",
  rates: {
    AZN: 1,
    USD: 0.5882,
    EUR: 0.5051,
    RUB: 46.8,
    TRY: 24.9,
    GBP: 0.4398,
    GEL: 1.59,
    KZT: 301.2,
    UAH: 24.6,
    AED: 2.16,
    CNY: 4.25,
    JPY: 88.9,
    CHF: 0.4705,
    SAR: 2.206,
    IRR: 24750
  }
};
