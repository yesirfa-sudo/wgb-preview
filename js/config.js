/* WHB site config
   Edit this file in VS Code. Brand links, sold accounts, and CODM services live here.
   Each product has a name, one price (options[0].price), a description (blurb / paragraphs),
   and an image used on the card, the product page, the options modal, and the cart.
   To add a service, duplicate an object in `products` and change id, name, category, price, and image.
   Category ids must match `categories`.
   Checkout calls `payments.start(order)`. Nothing is charged until you replace that function.
*/
function service(item) {
  var n = item.n;
  return {
    id: "codm-service-" + n,
    name: item.name,
    category: item.category,
    badge: "Collection",
    featured: Boolean(item.featured),
    stockStatus: "available",
    stockLabel: "Sample stock · available",
    blurb: item.blurb,
    paragraphs: [
      item.blurb,
      "The photo is assets/collection/codm-" + n + ".jpg. It is the same file on the card, this page, the options modal, and the cart."
    ],
    image: "assets/collection/codm-" + n + ".jpg",
    imageAlt: item.name + " collection image",
    options: [
      {
        id: "standard",
        name: "Standard",
        price: item.price,
        note: "Placeholder price. Change price in js/config.js."
      }
    ],
    includes: [
      "A written scope you replace with the real service",
      "One editable price",
      "The matching collection image",
      "Handoff notes that point buyers to Telegram"
    ],
    delivery: [
      "A person confirms the order on Telegram with @Zycaan.",
      "This template does not deliver anything automatically.",
      "After a real job, buyers can post payment and completion proof in the vouch channel once that link is set."
    ]
  };
}


/* Sold accounts. Each one is a listing that cannot be bought (sold: true).
   No emails or passwords live here. Photo: assets/sold/account-<n>.jpg */
/* Verified @WHBCodm sold-proof posts. Keys are account numbers. */
var SOLD_TELEGRAM_POSTS = {
  1: "https://t.me/WHBCodm/5",
  2: "https://t.me/WHBCodm/7",
  3: "https://t.me/WHBCodm/8",
  4: "https://t.me/WHBCodm/9",
  5: "https://t.me/WHBCodm/11",
  6: "https://t.me/WHBCodm/12",
  7: "https://t.me/WHBCodm/13",
  8: "https://t.me/WHBCodm/14",
  9: "https://t.me/WHBCodm/15",
  10: "https://t.me/WHBCodm/16",
  11: "https://t.me/WHBCodm/17",
  12: "https://t.me/WHBCodm/18",
  13: "https://t.me/WHBCodm/19",
  14: "https://t.me/WHBCodm/20",
  15: "https://t.me/WHBCodm/21",
  16: "https://t.me/WHBCodm/22",
  17: "https://t.me/WHBCodm/23",
  18: "https://t.me/WHBCodm/24",
  19: "https://t.me/WHBCodm/25",
  20: "https://t.me/WHBCodm/26",
  21: "https://t.me/WHBCodm/27",
  22: "https://t.me/WHBCodm/28",
  23: "https://t.me/WHBCodm/29",
  24: "https://t.me/WHBCodm/30",
  25: "https://t.me/WHBCodm/31",
  26: "https://t.me/WHBCodm/32",
  27: "https://t.me/WHBCodm/33",
  28: "https://t.me/WHBCodm/34",
  29: "https://t.me/WHBCodm/35",
  30: "https://t.me/WHBCodm/36"
};

function soldAccount(item) {
  var n = item.n;
  var stats = item.stats || "CODM NFA account";
  return {
    id: "codm-nfa-account-" + n,
    name: "CODM NFA Account #" + n,
    category: "sold",
    badge: "SOLD",
    sold: true,
    soldDate: item.date,
    featured: false,
    stockStatus: "sold",
    stockLabel: "Sold " + item.date,
    blurb: stats,
    paragraphs: [
      "This CODM NFA account is sold. " + stats + ".",
      "Sold on " + item.date + " for $" + item.price + ". The photos show the account as it was delivered. Login details are never shown on this site."
    ],
    image: "assets/sold/account-" + n + ".jpg",
    imageAlt: "CODM NFA Account #" + n + " (sold)",
    proof: item.proof || null,
    proofAlt: item.proof ? ("Payment proof for CODM NFA Account #" + n) : null,
    telegramPost: item.telegramPost || SOLD_TELEGRAM_POSTS[n] || null,
    options: [
      { id: "sold", name: "Sold", price: item.price, note: "Sold " + item.date + ". Not available." }
    ],
    includes: [
      "Collection, profile, and match-history screenshots",
      "Sold for $" + item.price + " on " + item.date
    ],
    delivery: [
      "This account is sold and cannot be ordered.",
      "Message @Zycaan on Telegram to ask about similar accounts in stock."
    ]
  };
}

window.WGB_CONFIG = {
  version: "alpha-1",
  brand: "WHB",
  domain: "codm.cheap",
  url: "https://codm.cheap",
  currency: "USD",
  currencies: [
    { code: "USD", label: "US Dollar", rate: 1 },
    { code: "EUR", label: "Euro", rate: 0.92 },
    { code: "GBP", label: "British Pound", rate: 0.79 }
  ],
  email: "support@codm.cheap",
  emailTodo: "TODO: confirm support@codm.cheap is a real inbox before you publish.",
  logo: "assets/brand/whb-logo.png",
  logoFull: "assets/brand/whb-logo-full.png",
  telegram: {
    handle: "@WHBCodm",
    url: "https://t.me/WHBCodm"
  },
  support: {
    handle: "@Zycaan",
    url: "https://t.me/Zycaan"
  },
  vouchChannel: {
    label: "Vouch / proof channel",
    url: "https://t.me/TODO_VOUCH_CHANNEL",
    todo: "TODO: replace vouchChannel.url with the real Telegram channel where buyers post payment and delivery proof."
  },
  announcement:
    "WHB storefront for codm.cheap. Payments stay off until you connect a provider. Support: Telegram @Zycaan.",
  hero: {
    eyebrow: "codm.cheap",
    words: ["CODM services", "Rank help", "Camo work", "Loadouts"],
    line: "For your squad",
    subtitle:
      "Call of Duty Mobile accounts and services from WHB. Browse sold proofs on the shop, or message @Zycaan on Telegram to buy.",
    chips: ["CODM desk", "Telegram handoff", "Sold proofs", "codm.cheap"]
  },
  stats: [
    { value: "CODM", label: "Primary game" },
    { value: "30", label: "Accounts sold" },
    { value: "24/7", label: "Telegram desk" },
    { value: "Manual", label: "Delivery style" }
  ],
  /* Payment hook. Replace start() with Tebex (or another provider) later.
     The order argument is { id, createdAt, lines, contact, total, currency }.
     Return { connected: true } only after the provider accepts the checkout. */
  payments: {
    provider: "none",
    tebexPublicToken: "",
    start: async function startPayment() {
      return {
        connected: false,
        provider: "none",
        message:
          "Payment provider is not connected, so no charge was made. Replace payments.start in js/config.js when you add Tebex."
      };
    }
  },
  nav: [
    { href: "index.html#catalog", label: "Services", page: "home" },
    { href: "sold.html", label: "Sold", page: "sold" },
    { href: "vouches.html", label: "Vouches", page: "vouches" },
    { href: "status.html", label: "Status", page: "status" },
    { href: "guide.html", label: "Guide", page: "guide" },
    { href: "contact.html", label: "Support", page: "contact" }
  ],
  footer: [
    {
      title: "Shop",
      links: [
        { href: "index.html#catalog", label: "Services" },
        { href: "sold.html", label: "Sold accounts" },
        { href: "guide.html", label: "Ordering guide" },
        { href: "checkout.html", label: "Checkout" }
      ]
    },
    {
      title: "Help",
      links: [
        { href: "faq.html", label: "FAQ" },
        { href: "vouches.html", label: "Vouches" },
        { href: "contact.html", label: "Contact" }
      ]
    },
    {
      title: "Policies",
      links: [
        { href: "terms.html", label: "Terms" },
        { href: "privacy.html", label: "Privacy" },
        { href: "refunds.html", label: "Refunds" }
      ]
    }
  ],
  categories: [
    { id: "rank", label: "Rank progress" },
    { id: "camo", label: "Camo & mastery" },
    { id: "loadout", label: "Loadout coaching" },
    { id: "pass", label: "Battle pass" },
    { id: "care", label: "Account care" },
    { id: "sold", label: "Sold accounts" }
  ],
  products: [
    service({ n: 1, name: "CODM Service 1", category: "rank", price: 18, featured: true, blurb: "Placeholder description for CODM Service 1. Edit the name, price, and this text in js/config.js." }),
    service({ n: 2, name: "CODM Service 2", category: "camo", price: 24, blurb: "Placeholder description for CODM Service 2. Edit the name, price, and this text in js/config.js." }),
    service({ n: 3, name: "CODM Service 3", category: "loadout", price: 29, blurb: "Placeholder description for CODM Service 3. Edit the name, price, and this text in js/config.js." }),
    service({ n: 4, name: "CODM Service 4", category: "pass", price: 34, blurb: "Placeholder description for CODM Service 4. Edit the name, price, and this text in js/config.js." }),
    service({ n: 5, name: "CODM Service 5", category: "care", price: 39, blurb: "Placeholder description for CODM Service 5. Edit the name, price, and this text in js/config.js." }),
    service({ n: 6, name: "CODM Service 6", category: "rank", price: 45, blurb: "Placeholder description for CODM Service 6. Edit the name, price, and this text in js/config.js." }),
    service({ n: 7, name: "CODM Service 7", category: "camo", price: 52, blurb: "Placeholder description for CODM Service 7. Edit the name, price, and this text in js/config.js." }),
    soldAccount({"n": 1, "proof": "assets/sold/proof-1.jpg", "price": 25, "date": "11/20/2026", "stats": "Inactive 1 month \u00b7 6 screenshots"}),
    soldAccount({"n": 2, "price": 30, "date": "11/21/2026", "stats": "3,283 likes \u00b7 Apple linkable \u00b7 Last active 04/2026 \u00b7 5 screenshots"}),
    soldAccount({"n": 3, "price": 20, "date": "11/21/2026", "stats": "Inactive since 04/26 \u00b7 3 screenshots"}),
    soldAccount({"n": 4, "proof": "assets/sold/proof-4.jpg", "price": 34, "date": "11/21/2026", "stats": "Apple linkable \u00b7 6 screenshots"}),
    soldAccount({"n": 5, "price": 20, "date": "11/21/2026", "stats": "6 screenshots"}),
    soldAccount({"n": 6, "price": 20, "date": "11/21/2026", "stats": "3,360 likes \u00b7 Inactive since 05/26 \u00b7 5 screenshots"}),
    soldAccount({"n": 7, "price": 20, "date": "11/21/2026", "stats": "8 mythic weapons \u00b7 Apple linkable \u00b7 Active \u00b7 5 screenshots"}),
    soldAccount({"n": 8, "price": 24, "date": "11/22/2026", "stats": "Apple linkable \u00b7 Active \u00b7 4 screenshots"}),
    soldAccount({"n": 9, "price": 50, "date": "11/23/2026", "stats": "4,083 likes \u00b7 Apple / Google / Facebook / Line linkable \u00b7 5 screenshots"}),
    soldAccount({"n": 10, "price": 15, "date": "11/23/2026", "stats": "836 likes \u00b7 Inactive since 01/2026 \u00b7 3 screenshots"}),
    soldAccount({"n": 11, "price": 45, "date": "11/23/2026", "stats": "7k CP \u00b7 Apple linkable \u00b7 8 screenshots"}),
    soldAccount({"n": 12, "price": 30, "date": "11/23/2026", "stats": "Apple linkable \u00b7 6 screenshots"}),
    soldAccount({"n": 13, "price": 30, "date": "11/23/2026", "stats": "Apple linkable \u00b7 6 screenshots"}),
    soldAccount({"n": 14, "price": 35, "date": "11/23/2026", "stats": "Apple linkable \u00b7 9 screenshots"}),
    soldAccount({"n": 15, "price": 10, "date": "11/23/2026", "stats": "5 screenshots"}),
    soldAccount({"n": 16, "price": 20, "date": "11/24/2026", "stats": "6 screenshots"}),
    soldAccount({"n": 17, "price": 20, "date": "11/25/2026", "stats": "12,114 likes \u00b7 7 screenshots"}),
    soldAccount({"n": 18, "price": 30, "date": "11/26/2026", "stats": "Apple linkable \u00b7 6 screenshots"}),
    soldAccount({"n": 19, "price": 20, "date": "11/26/2026", "stats": "2,501 likes \u00b7 5 screenshots"}),
    soldAccount({"n": 20, "price": 60, "date": "11/26/2026", "stats": "18k CP \u00b7 Activision only (no social link) \u00b7 Active \u00b7 5 screenshots"}),
    soldAccount({"n": 21, "price": 20, "date": "11/27/2026", "stats": "8 mythic weapons \u00b7 Apple linkable \u00b7 5 screenshots"}),
    soldAccount({"n": 22, "price": 12, "date": "11/27/2026", "stats": "Nothing linkable (high risk) \u00b7 Active \u00b7 3 screenshots"}),
    soldAccount({"n": 23, "price": 20, "date": "11/27/2026", "stats": "5,805 likes \u00b7 Apple linkable \u00b7 Active \u00b7 5 screenshots"}),
    soldAccount({"n": 24, "price": 30, "date": "11/27/2026", "stats": "8,568 likes \u00b7 Apple linkable \u00b7 Inactive since 09/26 \u00b7 5 screenshots"}),
    soldAccount({"n": 25, "price": 6, "date": "11/27/2026", "stats": "Nothing linkable (high risk) \u00b7 Active \u00b7 5 screenshots"}),
    soldAccount({"n": 26, "price": 12, "date": "11/28/2026", "stats": "Apple linkable \u00b7 6 screenshots"}),
    soldAccount({"n": 27, "price": 10, "date": "11/28/2026", "stats": "7,088 likes \u00b7 Active \u00b7 3 screenshots"}),
    soldAccount({"n": 28, "price": 30, "date": "11/28/2026", "stats": "4.9k CP \u00b7 Facebook / Line linkable \u00b7 6 screenshots"}),
    soldAccount({"n": 29, "price": 15, "date": "11/28/2026", "stats": "Activision only (no social link) \u00b7 Active \u00b7 6 screenshots"}),
    soldAccount({"n": 30, "price": 10, "date": "11/28/2026", "stats": "Nothing linkable (high risk) \u00b7 Active \u00b7 6 screenshots"})
  ],
  faqs: [
    {
      q: "What does WHB sell?",
      a: "Call of Duty Mobile accounts and in-game services. Sold account proofs are on the shop and in @WHBCodm. Service names and prices on the in-stock row are placeholders until they are rewritten."
    },
    {
      q: "Are CODM Service 1–7 live offers?",
      a: "Not until you say so. The names, prices, and descriptions are placeholders, and the photos are your collection images. Rewrite each object in js/config.js before you take a real order."
    },
    {
      q: "How do I pay?",
      a: "You do not, yet. Checkout builds an order and calls payments.start in js/config.js. The default function returns connected: false and does not charge anyone. That is the hook for Tebex or another provider."
    },
    {
      q: "How does delivery work?",
      a: "A person confirms the slot on Telegram with @Zycaan. This site does not message players by itself and does not drop items into the game."
    },
    {
      q: "Where do I see proof?",
      a: "Each sold account on the shop links to its proof post in @WHBCodm. The home page and Vouches page also show 54 paired payment and account screenshots from past sales."
    },
    {
      q: "Can I get a refund?",
      a: "Rehearsal orders in this template are not charges. The refunds page is a draft you should rewrite before real money moves. Until then, talk to @Zycaan."
    },
    {
      q: "Which game is this for?",
      a: "Call of Duty Mobile is the niche. The categories (rank, camo, loadouts, battle pass, account care) are labels for your own services. They are not tied to another shop’s catalog."
    },
    {
      q: "How do I add another service?",
      a: "Open js/config.js, duplicate the object inside products, and give it a new id. Set category to one of the category ids. Reload the site. The tabs, search, and product page pick it up."
    }
  ],
  vouches: [
    {
      sample: true,
      name: "Sample buyer A",
      service: "Rank progress",
      when: "Sample",
      text: "Replace this card with a real proof post from the Telegram vouch channel."
    },
    {
      sample: true,
      name: "Sample buyer B",
      service: "Camo route",
      when: "Sample",
      text: "Sample note only. Do not present it as a customer review."
    },
    {
      sample: true,
      name: "Sample buyer C",
      service: "Loadout review",
      when: "Sample",
      text: "Show a screenshot of payment and completion in the channel, then summarize it here if you want."
    },
    {
      sample: true,
      name: "Sample buyer D",
      service: "Battle pass",
      when: "Sample",
      text: "Delete these four samples once real vouches are ready."
    }
  ]
};
