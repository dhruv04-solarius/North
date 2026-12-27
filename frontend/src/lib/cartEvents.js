// Cart state lives server-side (cart_items table), not in React context — this
// tiny event lets any component that mutates the cart (product page, cart
// page) tell the Header to refetch its badge count immediately, instead of
// waiting for the next poll interval.
const EVENT_NAME = "north:cart-updated";

export function notifyCartUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENT_NAME));
  }
}

export function onCartUpdated(handler) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
