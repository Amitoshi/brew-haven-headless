// Browser-side cart. The cart lives in Shopify; we only keep its ID in localStorage.
// Every change goes through a Storefront API mutation, then the UI re-renders
// from the cart Shopify sends back (single source of truth).
import { storefront } from './shopify';
import { CART_CREATE, CART_GET, CART_LINES_ADD, CART_LINES_UPDATE } from './queries';

const KEY = 'bh-cart-id';

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: { amount: string; currencyCode: string } };
  lines: { nodes: CartLine[] };
};
export type CartLine = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    image: { url: string; altText: string | null } | null;
    price: { amount: string; currencyCode: string };
    product: { title: string; handle: string };
  };
};

type UserError = { field: string[] | null; message: string };

function check(errors: UserError[]) {
  if (errors.length) throw new Error(errors.map((e) => e.message).join('; '));
}

function emit(cart: Cart | null) {
  // Any component (header badge, drawer) can listen for this.
  window.dispatchEvent(new CustomEvent('cart:updated', { detail: cart }));
}

export async function getCart(): Promise<Cart | null> {
  const id = localStorage.getItem(KEY);
  if (!id) return null;
  const data = await storefront<{ cart: Cart | null }>(CART_GET, { id });
  if (!data.cart) localStorage.removeItem(KEY); // expired or already checked out
  return data.cart;
}

export async function addToCart(variantId: string, quantity = 1): Promise<Cart> {
  const lines = [{ merchandiseId: variantId, quantity }];
  const id = localStorage.getItem(KEY);
  let cart: Cart;

  if (id) {
    const data = await storefront<{ cartLinesAdd: { cart: Cart; userErrors: UserError[] } }>(
      CART_LINES_ADD, { cartId: id, lines },
    );
    check(data.cartLinesAdd.userErrors);
    cart = data.cartLinesAdd.cart;
  } else {
    const data = await storefront<{ cartCreate: { cart: Cart; userErrors: UserError[] } }>(
      CART_CREATE, { lines },
    );
    check(data.cartCreate.userErrors);
    cart = data.cartCreate.cart;
    localStorage.setItem(KEY, cart.id);
  }
  emit(cart);
  return cart;
}

export async function updateLine(lineId: string, quantity: number): Promise<Cart> {
  const id = localStorage.getItem(KEY);
  if (!id) throw new Error('No cart yet');
  const data = await storefront<{ cartLinesUpdate: { cart: Cart; userErrors: UserError[] } }>(
    CART_LINES_UPDATE, { cartId: id, lines: [{ id: lineId, quantity }] }, // quantity 0 removes the line
  );
  check(data.cartLinesUpdate.userErrors);
  emit(data.cartLinesUpdate.cart);
  return data.cartLinesUpdate.cart;
}
