# Feature checklist

Reference requested: `https://nfaaccount.com`.

**Fetch status:** `nfaaccount.com` and `www.nfaaccount.com` do not resolve (DNS SERVFAIL, lame delegation, Google public DNS reports the name servers refused the query). A normal HTTP client also received Cloudflare `503` from the nearby host `nfaccount.com`. A rendered fetch of that nearby shop showed a dark storefront pattern only: tall centered hero, cycling words, primary and secondary actions, highlight chips, featured cards with badges and an options modal, a moving strip, steps, reviews, and support links. Their catalog, name, logo, images, and sentences were not copied. Timings below are chosen for this template, not measured from a stylesheet we could not reliably download.

Legend: `[x]` in this alpha, `[ ]` still open for a follow-up.

## Pages

- [x] Home
- [x] Product detail for the single placeholder
- [x] Checkout (front-end rehearsal)
- [x] FAQ
- [x] Vouches / proof, with a TODO channel link
- [x] Contact / support
- [x] Ordering guide
- [x] Terms (draft)
- [x] Privacy (draft)
- [x] Refunds (draft)
- [ ] Live stock service on a separate host (inferred from the nearby shop; this alpha uses a static stock label)
- [ ] Accounts, order history, and a server (out of scope for the static brief; last rehearsal order is stored locally)

## Header, nav, footer

- [x] Sticky header that gains a border on scroll
- [x] Desktop navigation
- [x] Mobile menu
- [x] Search button (`/` focuses search when not typing)
- [x] Cart button with count
- [x] Telegram link
- [x] Dismissible announcement bar
- [x] Skip link
- [x] Footer columns, email TODO, copyright

## Home

- [x] Tall centered hero, grid backdrop, glow
- [x] Cycling headline (2.4s hold, 220ms fade)
- [x] Subtitle, two calls to action, chips
- [x] Marquee (32s linear)
- [x] Stat strip
- [x] Category tabs with counts, including empty tabs
- [x] Search, sort, availability filter
- [x] Seven product cards: **CODM Service 1** through **CODM Service 7**, each pointed at its own file (`assets/collection/codm-1.jpg` … `codm-7.jpg`) with `object-fit: cover` on the card, product page, options modal, and cart
- [ ] The seven attached JPEGs were not on disk at `/agent/uploads` when this was built, so those `codm-*.jpg` files are not in the repo yet. Cards fall back to `assets/placeholder.svg` until the files are copied in.
- [x] Empty state when a filter hides that card
- [x] Options modal (quick look) with add-to-cart
- [x] Hover lift on cards (180ms) and a “View service” label
- [x] Four-step section
- [x] Sample vouches, labeled sample
- [x] FAQ accordion preview
- [x] Closing band
- [x] Editor note pointing at `js/config.js`

## Product

- [x] Breadcrumb
- [x] Image slot (`assets/placeholder.svg` or `product.image`)
- [x] Tier picker that updates the price
- [x] Quantity, add to cart, buy now
- [x] Description, included list, delivery notes

## Cart and checkout

- [x] Slide-over cart (280ms)
- [x] Quantity and remove
- [x] Toast (about 3.2s)
- [x] Checkout form with inline errors
- [x] Empty cart state
- [x] `payments.start` hook, default does not charge
- [x] Rehearsal order id and receipt
- [ ] Real Tebex (or other) charge — left as a hook on purpose

## Motion

- [x] Page load fade (450ms)
- [x] Modal fade / scale (200ms)
- [x] Drawer and mobile menu slide
- [x] Accordion open (280ms grid rows)
- [x] Tab selection state
- [x] Scroll reveal for sections that start below the fold (hidden only after JS marks them; in-view sections stay visible)
- [x] `prefers-reduced-motion` disables the motion
- [ ] Frame-accurate match to nfaaccount.com once that host resolves

## Not copied, on purpose

- [x] Their product catalog is absent. The shop lists seven wGB◇ services instead.
- [x] Their name, logo, and sentences are absent.
- [x] Artwork is an original SVG slot.

## Still to tighten after this alpha

- [ ] Screenshots of the product page, an open modal, and mobile widths in the final set (home shot is in the alpha artifacts)
- [ ] Deeper keyboard focus trap inside dialogs
- [ ] Any page that exists only on nfaaccount.com and was never visible because the domain does not resolve
