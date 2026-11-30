/* WHB site config
   Edit this file in VS Code. Brand links and the seven CODM services live here.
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
      "A small desk for Call of Duty Mobile services. Seven collection listings are ready to rename. Reach @Zycaan on Telegram, and rewrite names, prices, and descriptions in js/config.js before a real order.",
    chips: ["CODM desk", "Telegram handoff", "Proof channel", "One-file config"]
  },
  stats: [
    { value: "CODM", label: "Primary game" },
    { value: "24/7", label: "Telegram desk" },
    { value: "Manual", label: "Delivery style" },
    { value: "7", label: "Collection services" }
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
    { id: "care", label: "Account care" }
  ],
  products: [
    service({ n: 1, name: "CODM Service 1", category: "rank", price: 18, featured: true, blurb: "Placeholder description for CODM Service 1. Edit the name, price, and this text in js/config.js." }),
    service({ n: 2, name: "CODM Service 2", category: "camo", price: 24, blurb: "Placeholder description for CODM Service 2. Edit the name, price, and this text in js/config.js." }),
    service({ n: 3, name: "CODM Service 3", category: "loadout", price: 29, blurb: "Placeholder description for CODM Service 3. Edit the name, price, and this text in js/config.js." }),
    service({ n: 4, name: "CODM Service 4", category: "pass", price: 34, blurb: "Placeholder description for CODM Service 4. Edit the name, price, and this text in js/config.js." }),
    service({ n: 5, name: "CODM Service 5", category: "care", price: 39, blurb: "Placeholder description for CODM Service 5. Edit the name, price, and this text in js/config.js." }),
    service({ n: 6, name: "CODM Service 6", category: "rank", price: 45, blurb: "Placeholder description for CODM Service 6. Edit the name, price, and this text in js/config.js." }),
    service({ n: 7, name: "CODM Service 7", category: "camo", price: 52, blurb: "Placeholder description for CODM Service 7. Edit the name, price, and this text in js/config.js." })
  ],
  faqs: [
    {
      q: "What does WHB sell?",
      a: "In-game services for Call of Duty Mobile. Seven collection listings are on the shop. Each name, price, and description in js/config.js is a placeholder until you rewrite it."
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
      a: "The home page and the Vouches page show 169 paired payment and account screenshots from past Call of Duty Mobile sales. You can also reach the shop on Telegram at t.me/WHBCodm."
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
