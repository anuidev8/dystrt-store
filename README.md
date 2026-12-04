# DY//STRT storefront

Next.js store on the Shopify Storefront API. Shopify keeps products, cart and checkout. Design spec: `../design/v2/preview.html`.

```bash
npm install
npm run dev
```

## Go live on Shopify

1. In Shopify admin, install the **Headless** channel and create a storefront.
2. Publish the products to that channel, set real prices, and remove the `placeholder-price` tag. Products with that tag cannot be bought.
3. Copy `.env.example` to `.env.local` and paste the **private** access token.
4. Put each product in its collection: `quiet-defiance`, `art-and-soul`, `no-signal` or `underground`.

5. Set `FORMS_WEBHOOK_URL` so sign-ups and stories are delivered, then rebuild. Forms say "Opens soon" until then.
6. Write the store policies and journal posts in Shopify admin. They appear on `/policies` and `/journal`.

Set `COMING_SOON=1` and rebuild to show only the coming soon page.

## Test store

Without a Shopify token the store runs on `data/catalog.json` in test mode: example prices, a test checkout (cards 4242 and 0002) and a test login (code 246810). Accounts and orders are saved only in the visitor's browser. Connecting Shopify turns all of it off: `/checkout`, `/account` and `/order` close, the bag opens Shopify's checkout, and the "Log in" links disappear until Shopify customer accounts are linked.

Rebuild the catalog file with `python3 scripts/build-catalog.py`.

## Where things are

- `components/Intro.tsx`: opening sequence, once per visit
- `components/FittingRoom.tsx`: the character, rail and 360 turn, shared by the Tee Lab, checkout, order and account
- `lib/shop.ts`: test accounts and orders
- `lib/shopify.ts`: products and cart from Shopify
- `app/tokens.css`: colors, type and timing
