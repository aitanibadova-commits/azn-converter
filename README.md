# ₼ AZN Converter

A fast, mobile-friendly currency converter built around the Azerbaijani manat.

**Live:** https://aitanibadova-commits.github.io/azn-converter/

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## Features

- 15 currencies, including USD, EUR, RUB, TRY, GEL and KZT
- Live rates from [open.er-api.com](https://www.exchangerate-api.com/docs/free), cached for 6 hours
- Works offline: last loaded rates are kept in `localStorage`, with built-in fallback rates
- Interface in Azerbaijani, Russian and English
- Light and dark theme follow the system setting
- Remembers your last pair and amount
- No frameworks, no build step: plain HTML, CSS and JavaScript

## Run locally

Just open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

## How the conversion works

The API returns rates with AZN as the base (`1 AZN = X`). Any pair is converted through the manat:

```
result = amount / rate[from] * rate[to]
```

## License

MIT
