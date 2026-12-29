(function () {
  'use strict';
  const config = {"groups":{"southeastAsia":["CNY","USD","THB","IDR","VND"],"americas":["CNY","USD"],"europe":["CNY","USD","EUR"],"other":["CNY","USD"]},"southeastAsiaCountries":["BN","KH","ID","LA","MY","MM","PH","SG","TH","TL","VN"],"rates":{"CNY":1,"USD":0.14716147783376274,"IDR":2620.555840821566,"EUR":0.1268262987012987,"THB":4.8078,"VND":3856.475},"referencePeriod":"2026-01-02 / 2026-10-14","sources":{"USD_IDR_EUR":"ECB daily CNY cross-rate medians, 201 observations","THB_VND":"Frankfurter CNY cross-rate weekday medians, 204 observations"},"schemaVersion":1};
  const available = ['CNY', 'USD', 'EUR', 'THB', 'IDR', 'VND'];
  let selected = ['CNY', 'USD'];
  const listeners = new Set();
  const numeric = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
  const title = currency => currency[0] + currency.slice(1).toLowerCase();
  const currencies = () => [...selected];

  function values(product, prefix = 'price') {
    if (prefix === 'price' && product.prices) return product.prices;
    if (prefix === 'suggestedRetailPrice' && product.suggestedRetailPrices) return product.suggestedRetailPrices;
    return Object.fromEntries(Object.keys(config.rates).map(currency => [currency, product[prefix + title(currency)]]));
  }

  function format(input, exclude) {
    const cny = numeric(input.CNY) ?? (numeric(input.USD) === null ? null : numeric(input.USD) / config.rates.USD);
    if (cny === null && !currencies().some(c => numeric(input[c]) !== null)) return '—';
    return currencies().filter(c => c !== exclude).map(currency => {
      const amount = numeric(input[currency]) ?? (cny === null ? null : cny * config.rates[currency]);
      if (amount === null) return currency + ' —';
      const whole = currency === 'IDR' || currency === 'VND';
      const money = new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : currency === 'USD' ? 4 : 2 }).format(amount);
      return currency + ' ' + money;
    }).join(' · ');
  }

  function setCurrencies(next) {
    const valid = available.filter(c => Array.isArray(next) && next.includes(c));
    if (!valid.length) return false;
    selected = valid;
    try { localStorage.setItem('shanle-price-currencies-v1', JSON.stringify(selected)); } catch {}
    if (typeof document !== 'undefined') mount();
    for (const listener of listeners) listener();
    return true;
  }

  const api = {
    currencies, format, values, setCurrencies,
    text: (product, prefix = 'price') => format(values(product, prefix)),
    secondary: (product, prefix) => format(values(product, prefix), selected[0]),
    primary: (product, prefix) => format(values(product, prefix)).split(' · ')[0],
    onChange(callback) { listeners.add(callback); return () => listeners.delete(callback); },
  };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  window.ShanlePricing = api;
  try {
    const saved = JSON.parse(localStorage.getItem('shanle-price-currencies-v1'));
    const valid = available.filter(c => Array.isArray(saved) && saved.includes(c));
    if (valid.length) selected = valid;
    localStorage.removeItem('shanle-price-region-v1');
  } catch {}

  function mount() {
    if (!document.body) return;
    document.body.classList.add('region-pricing');
    document.getElementById('shanle-region-bar')?.remove();
    let bar = document.getElementById('shanle-currency-options');
    if (!bar) {
      bar = document.createElement('fieldset');
      bar.id = 'shanle-currency-options';
      bar.innerHTML = '<legend>Display currencies</legend>' + available.map(c =>
        `<label><input type="checkbox" value="${c}"><span>${c}</span></label>`).join('');
      bar.addEventListener('change', () => {
        setCurrencies([...bar.querySelectorAll('input:checked')].map(input => input.value));
        mount();
      });
      document.body.prepend(bar);
    }
    for (const input of bar.querySelectorAll('input')) {
      input.checked = selected.includes(input.value);
      input.disabled = selected.length === 1 && input.checked;
    }
    document.querySelectorAll('.hero-stat strong').forEach(element => {
      if (/^(?:CNY|USD|IDR|EUR|THB|VND)(?:\s*·\s*(?:CNY|USD|IDR|EUR|THB|VND))*$/.test(element.textContent.trim())) element.textContent = currencies().join(' · ');
    });
  }

  api.ready = Promise.resolve({ currencies: currencies() });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true }); else mount();
}());
