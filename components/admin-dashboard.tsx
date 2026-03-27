"use client";

import Link from "next/link";
import { Package, PhoneCall, Plus, Sparkles, Store, Users } from "lucide-react";
import { useDeferredValue, useEffect, useState, useSyncExternalStore } from "react";
import {
  contactInfo,
  type BookingStatus,
  type OrderStatus,
  type Product,
  type ProductCategory,
} from "@/data/site-data";
import {
  persistBookings,
  persistOrders,
  persistProducts,
  readStoredBookings,
  readStoredOrders,
  readStoredProducts,
  subscribeStorage,
} from "@/lib/site-storage";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function AdminDashboard() {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const products = useSyncExternalStore(
    subscribeStorage,
    readStoredProducts,
    readStoredProducts,
  );
  const orders = useSyncExternalStore(
    subscribeStorage,
    readStoredOrders,
    readStoredOrders,
  );
  const bookings = useSyncExternalStore(
    subscribeStorage,
    readStoredBookings,
    readStoredBookings,
  );
  const [category, setCategory] = useState<ProductCategory>("restaurant");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [badge, setBadge] = useState("");
  const [vibe, setVibe] = useState("");
  const [highlight, setHighlight] = useState("");
  const [description, setDescription] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    if (!savedMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => setSavedMessage(""), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [savedMessage]);

  const visibleProducts = products.filter((product) => {
    const query = deferredSearch.trim().toLowerCase();
    if (!query) {
      return true;
    }
    return (
      product.name.toLowerCase().includes(query) ||
      product.badge.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    );
  });

  const pendingOrders = orders.filter((order) => order.status !== "Completed").length;
  const pendingBookings = bookings.filter((booking) => booking.status !== "Confirmed").length;
  const revenue = orders.reduce((total, order) => total + order.total, 0);

  function addProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !name.trim() ||
      !price.trim() ||
      !badge.trim() ||
      !vibe.trim() ||
      !highlight.trim() ||
      !description.trim()
    ) {
      setSavedMessage("Complete every product field before saving.");
      return;
    }

    const newProduct: Product = {
      id: `${name.trim().toLowerCase().replace(/\s+/g, "-")}-${Date.now().toString().slice(-4)}`,
      category,
      name: name.trim(),
      price: Number(price),
      badge: badge.trim(),
      vibe: vibe.trim(),
      highlight: highlight.trim(),
      description: description.trim(),
      gradient:
        category === "restaurant"
          ? "from-[#4b220f] via-[#8f4820] to-[#d79c4d]"
          : "from-[#fff0d2] via-[#e2bc68] to-[#b47718]",
    };

    const nextProducts = [newProduct, ...products];
    persistProducts(nextProducts);
    setName("");
    setPrice("");
    setBadge("");
    setVibe("");
    setHighlight("");
    setDescription("");
    setSavedMessage("Product saved to the local admin catalog.");
  }

  function updateOrderStatus(orderId: string, status: OrderStatus) {
    const nextOrders = orders.map((order) =>
      order.id === orderId ? { ...order, status } : order,
    );
    persistOrders(nextOrders);
    setSavedMessage(`Order ${orderId} updated.`);
  }

  function updateBookingStatus(bookingId: string, status: BookingStatus) {
    const nextBookings = bookings.map((booking) =>
      booking.id === bookingId ? { ...booking, status } : booking,
    );
    persistBookings(nextBookings);
    setSavedMessage(`Booking ${bookingId} updated.`);
  }

  return (
    <div className="section-shell min-h-screen py-10 text-[#fff5e1]">
      <div className="mb-10 flex flex-col gap-6 rounded-[32px] border border-white/10 bg-[rgba(255,255,255,0.04)] p-8 backdrop-blur-md lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h1 className="mt-3 font-display text-5xl text-[#fff7ea]">
            Manage products, orders, and bookings.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#e9d5ad]/78">
            This version is intentionally browser-local, so the homepage and admin stay synced
            without needing a backend before visual sign-off.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={contactInfo.primaryPhoneHref} className="ghost-button">
            <PhoneCall className="h-4 w-4" />
            Call outlet
          </a>
          <Link href="/" className="gold-button">
            <Store className="h-4 w-4" />
            Back to website
          </Link>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="soft-panel p-6">
          <Package className="h-5 w-5 text-[#f6d98d]" />
          <p className="mt-4 font-display text-4xl text-[#fff5df]">{products.length}</p>
          <p className="text-sm text-[#ebd8b1]/74">Products in catalog</p>
        </div>
        <div className="soft-panel p-6">
          <Sparkles className="h-5 w-5 text-[#f6d98d]" />
          <p className="mt-4 font-display text-4xl text-[#fff5df]">{pendingOrders}</p>
          <p className="text-sm text-[#ebd8b1]/74">Active orders</p>
        </div>
        <div className="soft-panel p-6">
          <Users className="h-5 w-5 text-[#f6d98d]" />
          <p className="mt-4 font-display text-4xl text-[#fff5df]">{pendingBookings}</p>
          <p className="text-sm text-[#ebd8b1]/74">Bookings to confirm</p>
        </div>
        <div className="soft-panel p-6">
          <Store className="h-5 w-5 text-[#f6d98d]" />
          <p className="mt-4 font-display text-4xl text-[#fff5df]">{formatCurrency(revenue)}</p>
          <p className="text-sm text-[#ebd8b1]/74">Tracked order value</p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-card p-8">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="eyebrow">Product Manager</p>
              <h2 className="mt-3 font-display text-4xl text-[#fff7ea]">
                Live catalog inventory
              </h2>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 rounded-full border border-white/10 bg-black/[0.15] px-5 py-3 text-sm text-[#fff4df] outline-none placeholder:text-[#c9b996]"
              placeholder="Search products"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {visibleProducts.map((product) => (
              <article key={product.id} className="rounded-[24px] border border-white/10 bg-black/[0.12] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-3xl text-[#fff5e0]">{product.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.3em] text-[#d4af37]">
                      {product.category}
                    </p>
                  </div>
                  <p className="font-display text-2xl text-[#f8dc93]">{formatCurrency(product.price)}</p>
                </div>
                <p className="mt-4 text-sm leading-7 text-[#ead7af]/78">{product.description}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#f4e3c0]">
                  <span className="label-chip">{product.badge}</span>
                  <span className="label-chip">{product.highlight}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="glass-card p-8">
          <p className="eyebrow">Add Product</p>
          <h2 className="mt-3 font-display text-4xl text-[#fff7ea]">Create a new menu card</h2>
          <form className="mt-6 grid gap-4" onSubmit={addProduct}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="form-field">
                <span>Category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value as ProductCategory)}>
                  <option value="restaurant">Restaurant</option>
                  <option value="sweets">Sweets</option>
                </select>
              </label>
              <label className="form-field">
                <span>Price</span>
                <input value={price} onChange={(event) => setPrice(event.target.value)} type="number" min="1" placeholder="240" />
              </label>
            </div>
            <label className="form-field">
              <span>Name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Product name" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="form-field">
                <span>Badge</span>
                <input value={badge} onChange={(event) => setBadge(event.target.value)} placeholder="Festive Bestseller" />
              </label>
              <label className="form-field">
                <span>Vibe</span>
                <input value={vibe} onChange={(event) => setVibe(event.target.value)} placeholder="Premium gifting moment" />
              </label>
            </div>
            <label className="form-field">
              <span>Highlight</span>
              <input value={highlight} onChange={(event) => setHighlight(event.target.value)} placeholder="Soft bite with festive shine" />
            </label>
            <label className="form-field">
              <span>Description</span>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} placeholder="Short selling description" />
            </label>
            <button className="gold-button justify-center" type="submit">
              <Plus className="h-4 w-4" />
              Save product
            </button>
          </form>
        </section>
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section className="glass-card p-8">
          <p className="eyebrow">Orders</p>
          <h2 className="mt-3 font-display text-4xl text-[#fff7ea]">Incoming web orders</h2>
          <div className="mt-6 grid gap-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-[24px] border border-white/10 bg-black/[0.12] p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="font-display text-3xl text-[#fff5df]">{order.id}</p>
                    <p className="text-sm text-[#ead7af]/72">{order.guest} | {order.phone}</p>
                    <p className="mt-2 text-sm text-[#ead7af]/72">{order.mode} | {order.channel} | {order.createdAt}</p>
                  </div>
                  <select
                    className="rounded-full border border-white/10 bg-black/[0.15] px-4 py-2 text-sm text-[#fff2d8]"
                    value={order.status}
                    onChange={(event) => updateOrderStatus(order.id, event.target.value as OrderStatus)}
                  >
                    <option>New</option>
                    <option>Preparing</option>
                    <option>Packed</option>
                    <option>Completed</option>
                  </select>
                </div>
                <div className="mt-4 rounded-[20px] border border-white/10 bg-white/[0.04] p-4 text-sm text-[#f2dfb7]/78">
                  {order.items.map((item) => `${item.name} x${item.quantity}`).join(", ")}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-sm text-[#ead7af]/72">{order.note || "No note"}</p>
                  <p className="font-display text-3xl text-[#f8dc93]">{formatCurrency(order.total)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="glass-card p-8">
          <p className="eyebrow">Bookings</p>
          <h2 className="mt-3 font-display text-4xl text-[#fff7ea]">Dining reservations</h2>
          <div className="mt-6 grid gap-4">
            {bookings.map((booking) => (
              <article key={booking.id} className="rounded-[24px] border border-white/10 bg-black/[0.12] p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="font-display text-3xl text-[#fff5df]">{booking.guest}</p>
                    <p className="text-sm text-[#ead7af]/72">{booking.guests} guests | {booking.date} | {booking.time}</p>
                    <p className="mt-2 text-sm text-[#ead7af]/72">{booking.phone} | {booking.occasion}</p>
                  </div>
                  <select
                    className="rounded-full border border-white/10 bg-black/[0.15] px-4 py-2 text-sm text-[#fff2d8]"
                    value={booking.status}
                    onChange={(event) => updateBookingStatus(booking.id, event.target.value as BookingStatus)}
                  >
                    <option>Pending</option>
                    <option>Confirmed</option>
                  </select>
                </div>
                <div className="mt-4 rounded-[20px] border border-white/10 bg-white/[0.04] p-4 text-sm text-[#f2dfb7]/78">
                  {booking.note || "No special request"}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {savedMessage ? (
        <div className="fixed bottom-6 right-6 rounded-full border border-[#d4af37]/20 bg-[#1c120b] px-5 py-3 text-sm text-[#fff1ce] shadow-[0_16px_45px_rgba(0,0,0,0.35)]">
          {savedMessage}
        </div>
      ) : null}
    </div>
  );
}
