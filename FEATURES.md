# Feature checklist

Reference: [https://nfaccount.com/](https://nfaccount.com/) (the earlier `nfaaccount.com` spelling does not resolve). Loaded in headless Chromium with a normal desktop user agent on 29 Nov 2026. Curl can see a Cloudflare 503; the browser load succeeded.

Nothing below copies their name, sentences, logo, photos, or catalog. wGB◇ keeps seven CODM services and its own copy. Timings below are the ones measured on their shop and then used here.

## Pages and routes found

- [x] Home with hero, category strip, catalog, reasons, feedback
- [x] Product detail with tier list, quantity, add to cart, buy now
- [x] Cart drawer (their cart is a page; this template keeps a slide-over cart plus checkout)
- [x] Checkout rehearsal
- [x] Feedback / vouches
- [x] Status list (sample stock, not their live stock host)
- [x] Support / contact
- [x] Ordering guide
- [x] FAQ
- [x] Terms, privacy, refunds
- [ ] Their separate stock host, loader download, and account balance (out of scope; no backend)
- [ ] Real email login codes (the sign-in modal is a front-end shell and does not send mail)

## Header and navigation

- [x] Sticky dark header
- [x] Wordmark plus short line (“CODM SERVICES”)
- [x] Desktop links: Services, Vouches, Status, Guide, Support
- [x] Search button
- [x] Currency select (USD, EUR, GBP display rates from config)
- [x] Telegram button where they use Discord
- [x] Account button opening a sign-in modal
- [x] Cart button with count
- [x] Mobile menu button, cart stays visible
- [x] Skip link
- [x] Footer columns and policy links

## Home

- [x] Near-black page (`#060709`) with soft gray glows
- [x] Space Grotesk headlines, Inter body
- [x] Huge centered title, muted second line
- [x] Word crossfade, 2.4s hold, 220ms fade
- [x] Two actions: gray gradient primary, outlined secondary, 4px corners, 0.18s hover lift
- [x] Four-up icon row with dividers
- [x] Horizontal category cards using the collection photos (`object-fit: cover`)
- [x] Category tabs with counts
- [x] A–Z filter, search, sort, stock filter
- [x] Seven product cards, one photo each
- [x] Empty state when a letter or category hides them
- [x] Options modal
- [x] Numbered reason row
- [x] Feedback row, samples labeled as samples
- [x] FAQ accordion
- [x] Closing band

## Product, cart, checkout

- [x] Breadcrumb
- [x] Portrait photo, `object-fit: cover`, same file as the card
- [x] Tier buttons and price
- [x] Quantity, add to cart, buy now
- [x] Payment-methods modal (no charge)
- [x] Cart thumbnails
- [x] Checkout validation and `payments.start` hook
- [x] Toast, about 3.2s
- [x] Modal fade 0.15s, drawer 0.22s

## Motion

- [x] Page fade 0.45s
- [x] Button and card hover 0.18s
- [x] Card image scale on hover
- [x] “View service” label fades in 0.18s
- [x] Accordion 0.28s
- [x] Scroll reveal only for sections that start below the fold
- [x] Reduced motion turns the motion off

## Still different on purpose

- [x] Seven wGB◇ services, not their catalog
- [x] Original copy, mark, and collection photos
- [x] No live stock API and no real payment capture
