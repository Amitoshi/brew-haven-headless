# Brew Haven: headless Shopify demo (Astro + Storefront API)

A portfolio demo by **Amit Jyoti Shaw**. Brew Haven is a fictional coffee shop. Shopify keeps the products, cart and checkout, and the storefront is a separate, static **Astro** site that talks to Shopify through the **Storefront GraphQL API**.

**Live demo:** https://amitjyotishaw.com/demos/brew-haven/
**How it's built (architecture, code, process):** https://amitjyotishaw.com/demos/brew-haven/code/

## What it shows
- Product data pulled from Shopify **at build time**, so every page is plain HTML.
- One static page per product (`getStaticPaths`) with a **variant picker** (Size × Grind) that needs no API call.
- A **cart** that runs on Shopify's Cart API (`cartCreate`, `cartLinesAdd`, `cartLinesUpdate`), with checkout on Shopify's hosted checkout.
- Tag-based filters that the merchant controls from the Shopify admin.
- A "See the code" section that renders the real source files at build time.

## Stack
Astro (static) · TypeScript · plain CSS · Shopify dev store · Headless sales channel · Storefront API 2025-10

## Run it
```bash
cp .env.example .env   # add your store domain and public Storefront token
npm install
npm run dev            # http://localhost:4321/demos/brew-haven/
npm run build          # static files in dist/
```

## Project structure
```
src/lib/shopify.ts     Storefront API client + money formatting
src/lib/queries.ts     GraphQL queries and cart mutations
src/lib/cart.ts        browser cart (create / add / update)
src/components/        ProductCard, CartDrawer
src/pages/             home, shop, products/[handle], code/*
```

## Notes
- The Storefront token is a public, read-and-cart-only token, made to be used in browsers.
- This is a demo store on a Shopify development store. Payments are test-only.
- Product photos: Unsplash.
