// Small, dependency-free client for the Shopify Storefront GraphQL API.
// Used at build time (product pages) and in the browser (cart).

const domain = import.meta.env.PUBLIC_SHOPIFY_DOMAIN;
const token = import.meta.env.PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
const version = import.meta.env.PUBLIC_SHOPIFY_API_VERSION ?? '2025-10';

export class ShopifyError extends Error {}

export async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!domain || !token) {
    throw new ShopifyError('Missing PUBLIC_SHOPIFY_DOMAIN or PUBLIC_SHOPIFY_STOREFRONT_TOKEN in .env');
  }

  const res = await fetch(`https://${domain}/api/${version}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': token,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new ShopifyError(`Storefront API HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    // GraphQL returns 200 even when the query fails, so check the errors array too.
    throw new ShopifyError(json.errors.map((e: { message: string }) => e.message).join('; '));
  }
  return json.data as T;
}

/** Format a Shopify MoneyV2 value, e.g. { amount: "549.0", currencyCode: "INR" } -> "₹549" */
export function money(m: { amount: string; currencyCode: string }): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: m.currencyCode,
    maximumFractionDigits: 0,
  }).format(Number(m.amount));
}
