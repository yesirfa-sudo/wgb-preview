# WHB storefront

Static shop for **WHB** (`codm.cheap`). It lists seven Call of Duty Mobile services, each with one collection photo. Names, prices, and descriptions in `js/config.js` are placeholders. Cart and checkout run in the browser. No payment is captured until you connect a provider.

Open `index.html` by double-click. No build step.

## Run locally

- Double-click `index.html`, or use VS Code Live Server.
- Or from this folder:

```bash
python3 -m http.server 4179
```

Then open `http://127.0.0.1:4179`.

## Edit the shop

All brand values, links, and products are in [`js/config.js`](js/config.js).

| What | Where |
| --- | --- |
| Name, domain, email | `brand`, `domain`, `email` |
| Telegram | `telegram.url` is `https://t.me/WHBCodm`. Owner/support contact is `@Zycaan` in `support` |
| Vouch channel | `vouchChannel.url` — **TODO**, placeholder on purpose |
| Support email | `support@codm.cheap` — **TODO: confirm the inbox** |
| Hero lines, FAQs, sample vouches | same file |
| Payment | `payments.start` |

## Edit a product

In `js/config.js`, each entry under `products` has:

- `name` — card title, default `CODM Service 1` through `CODM Service 7`
- `price` — the amount on the card, product page, options modal, and cart
- `blurb` — the short description
- `n` — which photo to use: `assets/collection/codm-1.jpg` … `codm-7.jpg`

The same photo is cropped with `object-fit: cover` on the card, the product page, the options modal, and the cart thumbnail.

To add an eighth service, copy a `service({...})` line, give it a new `n`, and add `assets/collection/codm-8.jpg`. `category` must be one of: `rank`, `camo`, `loadout`, `pass`, `care`.

## Payment hook

Checkout calls `payments.start(order)` and expects `{ connected: true }` only after a provider accepts the charge. The default returns `connected: false`. When you add Tebex, put the public token in `payments.tebexPublicToken` and replace `start`. The order object includes `id`, `lines`, `contact`, `total`, and `currency`.

## Pages

Home, product, checkout, FAQ, vouches, contact, ordering guide, terms, privacy, refunds. Terms and the refund page are drafts.

## Why config.js, not JSON

The payment hook is a function, and `file://` pages often block `fetch` of a JSON file. A script tag works when someone double-clicks `index.html`.
