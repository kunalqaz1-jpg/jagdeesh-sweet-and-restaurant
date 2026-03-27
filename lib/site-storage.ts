import {
  products,
  sampleBookings,
  sampleOrders,
  type Booking,
  type Product,
  type StoredOrder,
} from "@/data/site-data";

const PRODUCT_STORAGE_KEY = "jagdish-products";
const ORDER_STORAGE_KEY = "jagdish-orders";
const BOOKING_STORAGE_KEY = "jagdish-bookings";
const listeners = new Set<() => void>();

function canUseStorage() {
  return typeof window !== "undefined";
}

function readStorage<T>(key: string, fallback: T): T {
  if (!canUseStorage()) {
    return fallback;
  }

  const raw = window.localStorage.getItem(key);

  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((listener) => listener());
}

export function subscribeStorage(listener: () => void) {
  listeners.add(listener);

  if (!canUseStorage()) {
    return () => {
      listeners.delete(listener);
    };
  }

  function handleStorage() {
    listener();
  }

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function readStoredProducts(): Product[] {
  return readStorage(PRODUCT_STORAGE_KEY, products);
}

export function persistProducts(nextProducts: Product[]) {
  writeStorage(PRODUCT_STORAGE_KEY, nextProducts);
}

export function readStoredOrders(): StoredOrder[] {
  return readStorage(ORDER_STORAGE_KEY, sampleOrders);
}

export function persistOrders(nextOrders: StoredOrder[]) {
  writeStorage(ORDER_STORAGE_KEY, nextOrders);
}

export function readStoredBookings(): Booking[] {
  return readStorage(BOOKING_STORAGE_KEY, sampleBookings);
}

export function persistBookings(nextBookings: Booking[]) {
  writeStorage(BOOKING_STORAGE_KEY, nextBookings);
}
