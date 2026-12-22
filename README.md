# 泊盏 Bozhan: concept online shop

An invented ceramics studio, built by Tidewright to show a complete shop: four glazes, 24 products, basket, stock, delivery costs, checkout and order confirmation, in Chinese and English. Not a real business. No money is taken and nothing is sent.

Plain HTML, CSS and JavaScript with no build step. Put the folder on any static host.

- `data.js`: products, prices, stock, delivery costs and all wording
- `app.js`: pages, basket, checkout and the glaze change
- `assets/`: pots rendered in 3D for this project, plus Noto Serif SC, Young Serif and Instrument Sans (SIL Open Font License)

`display-zh.woff2` holds only the characters used on the site. If you add Chinese headings, rebuild it with the new characters.

## To turn it into a real shop
Add a payment provider such as Stripe, WeChat Pay or Alipay, a server that holds stock and orders, confirmation emails, and real terms, returns and privacy pages. Replace the renders with photographs, then remove the three `CONCEPT MARKER` items.
