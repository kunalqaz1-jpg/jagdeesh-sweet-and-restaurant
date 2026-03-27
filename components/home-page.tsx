"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Menu,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  X,
} from "lucide-react";
import { startTransition, useEffect, useState, useSyncExternalStore } from "react";
import {
  contactInfo,
  experiences,
  galleryMoments,
  heroStats,
  heritageYear,
  navLinks,
  testimonials,
  type Booking,
  type Product,
  type ProductCategory,
  type ServiceMode,
  type StoredOrder,
} from "@/data/site-data";
import {
  persistBookings,
  persistOrders,
  readStoredBookings,
  readStoredOrders,
  readStoredProducts,
  subscribeStorage,
} from "@/lib/site-storage";

type CartLine = {
  productId: string;
  quantity: number;
};

const reveal = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: "easeOut" },
} as const;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildWhatsAppLink(
  name: string,
  phone: string,
  mode: ServiceMode,
  note: string,
  items: Array<{ name: string; quantity: number; lineTotal: number }>,
  total: number,
) {
  const message = [
    "Namaste Jagdish Sweets & Cold Drinks,",
    "",
    `Name: ${name || "Guest"}`,
    `Phone: ${phone || "Not shared"}`,
    `Order mode: ${mode === "pickup" ? "Pickup" : "Delivery"}`,
    "",
    "Order details:",
    ...items.map((item) => `- ${item.name} x${item.quantity} (${formatCurrency(item.lineTotal)})`),
    "",
    `Total: ${formatCurrency(total)}`,
    `Note: ${note || "Please confirm availability and timing."}`,
  ].join("\n");

  return `https://wa.me/${contactInfo.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function createRecordId(prefix: string) {
  return `${prefix}-${Date.now().toString().slice(-5)}`;
}

function createTimestampLabel() {
  return new Date().toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function HomePage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeExperience, setActiveExperience] =
    useState<ProductCategory>("restaurant");
  const [activeCollection, setActiveCollection] =
    useState<ProductCategory>("restaurant");
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orderName, setOrderName] = useState("");
  const [orderPhone, setOrderPhone] = useState("");
  const [orderMode, setOrderMode] = useState<ServiceMode>("pickup");
  const [orderNote, setOrderNote] = useState("");
  const [bookingName, setBookingName] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingGuests, setBookingGuests] = useState("4");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("20:00");
  const [bookingOccasion, setBookingOccasion] = useState("Family Dinner");
  const [bookingNote, setBookingNote] = useState("");
  const [activeReview, setActiveReview] = useState(0);
  const [successMessage, setSuccessMessage] = useState("");
  const menuProducts = useSyncExternalStore(
    subscribeStorage,
    readStoredProducts,
    readStoredProducts,
  );
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 450], [0, 80]);
  const heroScale = useTransform(scrollY, [0, 450], [1, 1.06]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveReview((current) => (current + 1) % testimonials.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!successMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => setSuccessMessage(""), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [successMessage]);

  const activeShowcase =
    experiences.find((experience) => experience.id === activeExperience) ??
    experiences[0];
  const filteredProducts = menuProducts.filter(
    (product) => product.category === activeCollection,
  );
  const cartItems = cart
    .map((line) => {
      const product = menuProducts.find((item) => item.id === line.productId);

      if (!product) {
        return null;
      }

      return {
        ...product,
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
      };
    })
    .filter(Boolean) as Array<Product & { quantity: number; lineTotal: number }>;
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + item.lineTotal, 0);
  const whatsappOrderLink = buildWhatsAppLink(
    orderName,
    orderPhone,
    orderMode,
    orderNote,
    cartItems,
    cartTotal,
  );

  function addToCart(product: Product) {
    startTransition(() => {
      setCart((current) => {
        const existing = current.find((item) => item.productId === product.id);
        if (existing) {
          return current.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          );
        }
        return [...current, { productId: product.id, quantity: 1 }];
      });
      setCartOpen(true);
      setSuccessMessage(`${product.name} added to your order.`);
    });
  }

  function updateQuantity(productId: string, direction: "increment" | "decrement") {
    setCart((current) =>
      current
        .map((item) => {
          if (item.productId !== productId) {
            return item;
          }
          return {
            ...item,
            quantity:
              direction === "increment"
                ? item.quantity + 1
                : Math.max(0, item.quantity - 1),
          };
        })
        .filter((item) => item.quantity > 0),
    );
  }

  function submitOrder() {
    if (!cartItems.length) {
      setSuccessMessage("Add items first so the order can be created.");
      return;
    }

    if (!orderName.trim() || !orderPhone.trim()) {
      setSuccessMessage("Please share your name and phone for confirmation.");
      return;
    }

    const order: StoredOrder = {
      id: createRecordId("ORD"),
      guest: orderName.trim(),
      phone: orderPhone.trim(),
      items: cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      total: cartTotal,
      mode: orderMode,
      note: orderNote.trim(),
      channel: "Website",
      createdAt: createTimestampLabel(),
      status: "New",
    };

    persistOrders([order, ...readStoredOrders()]);
    setCart([]);
    setOrderNote("");
    setSuccessMessage("Website order saved. WhatsApp can continue the confirmation instantly.");
  }

  function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!bookingName.trim() || !bookingPhone.trim() || !bookingDate) {
      setSuccessMessage("Please complete the booking details first.");
      return;
    }

    const booking: Booking = {
      id: createRecordId("BK"),
      guest: bookingName.trim(),
      phone: bookingPhone.trim(),
      guests: Number(bookingGuests),
      date: bookingDate,
      time: bookingTime,
      occasion: bookingOccasion,
      note: bookingNote.trim(),
      createdAt: createTimestampLabel(),
      status: "Pending",
    };

    persistBookings([booking, ...readStoredBookings()]);
    setBookingName("");
    setBookingPhone("");
    setBookingGuests("4");
    setBookingDate("");
    setBookingTime("20:00");
    setBookingOccasion("Family Dinner");
    setBookingNote("");
    setSuccessMessage("Table request captured for admin follow-up.");
  }

  return (
    <div className="relative overflow-hidden pb-24 text-[#fff5e1]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute left-[-8rem] top-[-6rem] h-72 w-72 rounded-full bg-[#d4af37]/20 blur-3xl"
          animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.08, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-0 right-[-4rem] h-96 w-96 rounded-full bg-[#8f4415]/30 blur-3xl"
          animate={{ opacity: [0.4, 0.65, 0.4], scale: [1, 1.12, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#120d0a]/80 backdrop-blur-xl">
        <div className="section-shell flex items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#25170f] text-[#d4af37]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-2xl font-semibold tracking-wide text-[#fff7ea]">
                Jagdish Sweets & Cold Drinks
              </p>
              <p className="text-xs uppercase tracking-[0.35em] text-[#d8bc71]">
                Since {heritageYear} | Sheoganj
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-sm text-[#f9ecd2]/80 lg:flex">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="transition hover:text-[#fff6e2]">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/admin" className="ghost-button">
              Admin Panel
            </Link>
            <button className="gold-button" onClick={() => setCartOpen(true)}>
              <ShoppingBag className="h-4 w-4" />
              My Order
              {cartCount ? (
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#2a1609] px-2 text-xs text-[#f9df94]">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </div>

          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] lg:hidden"
            onClick={() => setMobileNavOpen((current) => !current)}
            aria-label="Toggle navigation"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileNavOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-white/10 lg:hidden"
            >
              <div className="section-shell grid gap-3 py-4 text-sm text-[#fff0d7]">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-3"
                    onClick={() => setMobileNavOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
                <Link href="/admin" className="ghost-button justify-center">
                  Admin Panel
                </Link>
                <button className="gold-button justify-center" onClick={() => setCartOpen(true)}>
                  <ShoppingBag className="h-4 w-4" />
                  My Order
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main>
        <section className="section-shell relative pt-10 sm:pt-14">
          <div className="grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr]">
            <motion.div {...reveal}>
              <div className="label-chip mb-6">
                <Star className="h-4 w-4" />
                Restaurant, Mithai, Bakery & Cold Drinks
              </div>
              <h1 className="max-w-3xl font-display text-5xl leading-none tracking-tight text-[#fff7eb] sm:text-6xl lg:text-7xl">
                Where Tradition Meets Taste & Sweet Indulgence Since {heritageYear}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#f2e2c3]/82 sm:text-xl">
                From authentic dining to handcrafted mithai, experience Sheoganj&apos;s most loved
                food destination through one cinematic premium interface.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a href="#book" className="gold-button">
                  <CalendarDays className="h-4 w-4" />
                  Book a Table
                </a>
                <button className="ghost-button" onClick={() => setCartOpen(true)}>
                  <ShoppingBag className="h-4 w-4" />
                  Order Sweets Online
                </button>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {heroStats.map((stat) => (
                  <div key={stat.label} className="soft-panel p-5">
                    <p className="font-display text-4xl text-[#f8dd8f]">{stat.value}</p>
                    <p className="mt-2 text-sm text-[#efddba]/72">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3 text-sm text-[#f5e8cc]/78">
                <span className="label-chip">
                  <PhoneCall className="h-4 w-4" />
                  Click to call
                </span>
                <span className="label-chip">
                  <MessageCircle className="h-4 w-4" />
                  Quick WhatsApp orders
                </span>
                <span className="label-chip">
                  <ShieldCheck className="h-4 w-4" />
                  Heritage brand since 1967
                </span>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                  {
                    src: "/images/jagdish-photo-1.jpg",
                    label: "Authentic Jagdish",
                    title: "House view",
                  },
                  {
                    src: "/images/jagdish-photo-2.jpg",
                    label: "Counter Energy",
                    title: "Daily rhythm",
                  },
                  {
                    src: "/images/jagdish-photo-4.jpg",
                    label: "Real Listing Photo",
                    title: "Service mood",
                  },
                ].map((moment) => (
                  <motion.div
                    key={moment.title}
                    whileHover={{ y: -4 }}
                    className="group relative h-40 overflow-hidden rounded-[24px] border border-white/10"
                  >
                    <Image
                      src={moment.src}
                      alt={moment.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 20vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,6,4,0.1),rgba(10,6,4,0.82))]" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="text-[10px] uppercase tracking-[0.34em] text-[#f2d382]">
                        {moment.label}
                      </p>
                      <p className="mt-2 font-display text-3xl text-[#fff7ea]">
                        {moment.title}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              style={{ y: heroY, scale: heroScale }}
              {...reveal}
              className="relative min-h-[620px] lg:min-h-[760px]"
            >
              <div className="hero-frame h-[620px] lg:h-[760px]">
                <div className="grid h-full gap-4 lg:grid-cols-[1.02fr_0.98fr]">
                  <div className="relative min-h-[280px] overflow-hidden rounded-[28px] lg:min-h-0">
                    <Image
                      src="/images/jagdish-storefront.jpg"
                      alt="Jagdish storefront"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center"
                      priority
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,7,5,0.1),rgba(10,7,5,0.78))]" />
                    <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-[#f7df9a]">
                      Dining Experience
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="font-display text-3xl text-white">Warm, lively, trusted.</p>
                      <p className="mt-2 max-w-sm text-sm text-[#f4e4c5]/86">
                        A family-friendly restaurant mood with fast service, generous food,
                        and the memory of a long-loved local landmark.
                      </p>
                    </div>
                  </div>

                  <div className="relative min-h-[280px] overflow-hidden rounded-[28px] border border-[#d4af37]/20 bg-[#f4e1b5] lg:min-h-0">
                    <Image
                      src="/images/kaju-katli.png"
                      alt="Kaju katli sweets"
                      fill
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover object-center"
                      priority
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,245,225,0.08),rgba(38,22,9,0.58))]" />
                    <div className="absolute right-4 top-4 rounded-full border border-[#6e4d15]/10 bg-[#fff6e1]/80 px-4 py-2 text-xs uppercase tracking-[0.3em] text-[#5b3510]">
                      Sweet Experience
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="font-display text-3xl text-[#fff7ee]">Rich texture, festive glow.</p>
                      <p className="mt-2 max-w-sm text-sm text-[#f8ecd3]/92">
                        Mithai presented with jewel-box luxury for gifting, cravings, and
                        celebration.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 hidden lg:block">
                  <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                    <div className="glass-card border-[#d4af37]/20 bg-[linear-gradient(135deg,rgba(18,11,8,0.86),rgba(52,29,14,0.68))] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                      <div className="flex items-start justify-between gap-6">
                        <div>
                          <p className="text-xs uppercase tracking-[0.34em] text-[#f2d382]">
                            Cinematic Signature
                          </p>
                          <p className="mt-3 font-display text-4xl text-[#fff5e3]">
                            Family dining on one side, festive indulgence on the other.
                          </p>
                        </div>
                        <div className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs uppercase tracking-[0.28em] text-[#f8df94]">
                          Since 1967
                        </div>
                      </div>
                      <div className="mt-6 grid gap-4 sm:grid-cols-3">
                        <div className="rounded-[24px] border border-white/10 bg-black/[0.18] p-4">
                          <p className="text-xs uppercase tracking-[0.28em] text-[#cfae63]">
                            Restaurant Mood
                          </p>
                          <p className="mt-2 text-sm leading-7 text-[#f4e6c8]/82">
                            Golden interiors, quick service, and hearty comfort plates.
                          </p>
                        </div>
                        <div className="rounded-[24px] border border-white/10 bg-black/[0.18] p-4">
                          <p className="text-xs uppercase tracking-[0.28em] text-[#cfae63]">
                            Mithai Theatre
                          </p>
                          <p className="mt-2 text-sm leading-7 text-[#f4e6c8]/82">
                            Kaju Katli, festive boxes, bakery treats, and chilled lassi.
                          </p>
                        </div>
                        <div className="rounded-[24px] border border-white/10 bg-black/[0.18] p-4">
                          <p className="text-xs uppercase tracking-[0.28em] text-[#cfae63]">
                            Conversion Focus
                          </p>
                          <p className="mt-2 text-sm leading-7 text-[#f4e6c8]/82">
                            Book tables, order online, or shift instantly to WhatsApp.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4">
                      <div className="soft-panel overflow-hidden border-[#d4af37]/15 bg-[linear-gradient(145deg,rgba(255,235,191,0.12),rgba(19,12,8,0.78))] p-5">
                        <p className="text-xs uppercase tracking-[0.3em] text-[#f0d68f]">
                          House Pairing
                        </p>
                        <p className="mt-3 font-display text-3xl text-[#fff5e2]">
                          Dahi Vada, Kesar Lassi, and a box of Kaju Katli.
                        </p>
                        <div className="mt-5 h-px bg-[linear-gradient(90deg,rgba(212,175,55,0.15),rgba(246,216,137,0.9),rgba(212,175,55,0.15))]" />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="soft-panel p-5">
                          <p className="font-display text-4xl text-[#f8df94]">Daily</p>
                          <p className="mt-2 text-sm text-[#ecd9b1]/72">
                            Morning snacks to evening family meals.
                          </p>
                        </div>
                        <div className="soft-panel p-5">
                          <p className="font-display text-4xl text-[#f8df94]">Festive</p>
                          <p className="mt-2 text-sm text-[#ecd9b1]/72">
                            Gift-ready sweets and celebration boxes.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-6 left-5 right-5 z-30 grid gap-4 md:grid-cols-2 lg:hidden">
                <div className="soft-panel px-5 py-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#d5b25e]">Quick conversion</p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-2xl text-[#fff3df]">Book, order, repeat</p>
                      <p className="text-sm text-[#ecd9b1]/72">
                        Table booking, sweets ordering, and WhatsApp in one flow.
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-[#f8d97d]" />
                  </div>
                </div>
                <div className="soft-panel px-5 py-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#d5b25e]">Signature pairing</p>
                  <p className="mt-2 font-display text-2xl text-[#fff3df]">
                    Dahi Vada + Lassi + Kaju Katli
                  </p>
                  <p className="text-sm text-[#ecd9b1]/72">
                    The design sells meals and mithai with equal emotional energy.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <motion.section id="experience" className="section-shell pt-28 sm:pt-32" {...reveal}>
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-5">
              <p className="eyebrow">Dual Experience</p>
              <h2 className="section-title max-w-xl">
                Two equally powerful journeys, blended into one premium brand.
              </h2>
              <p className="section-copy">
                Dining and sweets are treated as two emotional states of the same legacy
                business, not as separate disconnected departments.
              </p>
              <div className="flex flex-wrap gap-3">
                {experiences.map((experience) => (
                  <button
                    key={experience.id}
                    className={activeExperience === experience.id ? "gold-button" : "ghost-button"}
                    onClick={() => setActiveExperience(experience.id)}
                  >
                    {experience.id === "restaurant" ? <Store className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    {experience.id === "restaurant" ? "Restaurant" : "Sweets"}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeShowcase.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className={`relative overflow-hidden rounded-[32px] border p-8 shadow-[0_25px_80px_rgba(0,0,0,0.35)] bg-gradient-to-br ${activeShowcase.palette}`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_35%)]" />
                <div className="relative grid gap-8 md:grid-cols-[0.95fr_1.05fr]">
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] opacity-70">{activeShowcase.eyebrow}</p>
                    <h3 className="mt-4 font-display text-4xl leading-none">{activeShowcase.title}</h3>
                    <p className="mt-4 text-base leading-7 opacity-85">{activeShowcase.description}</p>
                    <div className="mt-6 rounded-[28px] border border-current/15 bg-black/[0.12] p-5">
                      <p className="text-xs uppercase tracking-[0.3em] opacity-70">Signature direction</p>
                      <p className="mt-3 text-sm leading-7 opacity-90">{activeShowcase.signatureLine}</p>
                    </div>
                  </div>
                  <div className="grid gap-4">
                    {activeShowcase.highlights.map((highlight) => (
                      <div key={highlight} className="rounded-[24px] border border-current/15 bg-black/10 p-5">
                        <div className="flex items-start gap-3">
                          <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.15]">
                            <Check className="h-4 w-4" />
                          </div>
                          <p className="text-sm leading-7 opacity-90">{highlight}</p>
                        </div>
                      </div>
                    ))}
                    <div className="rounded-[24px] border border-current/15 bg-black/10 p-5">
                      <p className="text-xs uppercase tracking-[0.3em] opacity-70">Best sellers</p>
                      <p className="mt-3 font-display text-3xl">
                        {activeShowcase.id === "restaurant"
                          ? "Dahi Vada, Thalis, Snacks, Lassi"
                          : "Kaju Katli, Gift Boxes, Rasmalai, Bakery Picks"}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        <motion.section id="menu" className="section-shell pt-24" {...reveal}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Menu & Products</p>
              <h2 className="section-title">Meal-time favorites and mithai-worthy indulgence.</h2>
              <p className="section-copy max-w-2xl">
                Separate product states help users browse hot food and gifting sweets with
                distinct energy while keeping the brand experience unified.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button className={activeCollection === "restaurant" ? "gold-button" : "ghost-button"} onClick={() => setActiveCollection("restaurant")}>
                Restaurant Menu
              </button>
              <button className={activeCollection === "sweets" ? "gold-button" : "ghost-button"} onClick={() => setActiveCollection("sweets")}>
                Sweets Collection
              </button>
              <button className="ghost-button" onClick={() => setCartOpen(true)}>
                <ShoppingBag className="h-4 w-4" />
                {cartCount ? `${cartCount} items` : "Open order"}
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <motion.article key={product.id} whileHover={{ y: -6 }} className="group overflow-hidden rounded-[28px] border border-white/10 bg-[rgba(255,255,255,0.04)] backdrop-blur-md">
                <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${product.gradient}`}>
                  {product.image ? (
                    <>
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className={`object-cover transition duration-700 group-hover:scale-105 ${product.imagePosition ?? "object-center"}`}
                      />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,7,5,0.08),rgba(11,7,5,0.74))]" />
                    </>
                  ) : null}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.25),transparent_45%)]" />
                  <div className="absolute right-6 top-5 rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-[0.3em] text-white/[0.85]">
                    {product.badge}
                  </div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <p className="font-display text-4xl text-white">{product.name}</p>
                    <p className="mt-2 max-w-xs text-sm text-white/[0.82]">{product.vibe}</p>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm uppercase tracking-[0.28em] text-[#d5b25e]">
                        {product.category === "restaurant" ? "Hot Serve" : "Sweet Counter"}
                      </p>
                      <p className="mt-2 text-base leading-7 text-[#f2e2c3]/86">{product.description}</p>
                    </div>
                    <p className="font-display text-3xl text-[#f8df94]">{formatCurrency(product.price)}</p>
                  </div>
                  <div className="mt-5 rounded-[22px] border border-white/10 bg-black/[0.15] px-4 py-3 text-sm text-[#f2dfb7]/76">
                    {product.highlight}
                  </div>
                  <button className="gold-button mt-5 w-full justify-center" onClick={() => addToCart(product)}>
                    <ShoppingBag className="h-4 w-4" />
                    Add to cart
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>

        <motion.section id="gallery" className="section-shell pt-24" {...reveal}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Visual Storytelling</p>
              <h2 className="section-title">A gallery shaped like a food film storyboard.</h2>
            </div>
            <p className="section-copy max-w-xl">
              Real brand imagery is paired with premium color studies so the website feels
              cinematic even before a full custom photoshoot.
            </p>
          </div>

          <div className="mt-10 grid auto-rows-[220px] gap-5 md:grid-cols-2 xl:grid-cols-4">
            {galleryMoments.map((moment) => (
              <motion.div
                key={moment.title}
                whileHover={{ scale: 1.02 }}
                className={`group relative overflow-hidden rounded-[28px] border border-white/10 ${
                  moment.size === "wide" ? "md:col-span-2" : moment.size === "tall" ? "md:row-span-2" : ""
                }`}
              >
                {moment.image ? (
                  <Image
                    src={moment.image}
                    alt={moment.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className={`h-full w-full bg-gradient-to-br ${moment.gradient}`} />
                )}
                <div className={`absolute inset-0 ${moment.image ? `bg-gradient-to-t ${moment.gradient}` : "bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(10,6,4,0.55))]"}`} />
                {!moment.image ? (
                  <>
                    <div className="absolute inset-0">
                      <div className="absolute -right-10 top-[-3.5rem] h-32 w-32 rounded-full bg-white/[0.14] blur-2xl" />
                      <div className="absolute bottom-[-3rem] left-[-1.5rem] h-24 w-24 rounded-full border border-white/15 bg-black/[0.08] shadow-[0_0_50px_rgba(255,214,138,0.18)]" />
                      <div className="absolute left-5 top-5 h-14 w-14 rounded-full border border-white/10 bg-white/[0.06]" />
                      <div className="absolute left-12 top-12 h-px w-24 bg-[linear-gradient(90deg,rgba(255,255,255,0.65),rgba(255,255,255,0))]" />
                      <div className="absolute right-5 top-5 grid h-20 w-20 grid-cols-4 gap-2 opacity-25">
                        {Array.from({ length: 16 }).map((_, index) => (
                          <span key={index} className="rounded-full bg-white/70" />
                        ))}
                      </div>
                    </div>

                    <div className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/[0.15] px-4 py-2 text-[10px] uppercase tracking-[0.34em] text-[#fff3dd]">
                      {moment.eyebrow ?? "Cinematic Layer"}
                    </div>

                    <div className="absolute left-5 top-5 max-w-[70%]">
                      <p className="text-[11px] uppercase tracking-[0.34em] text-white/65">
                        Visual Story Card
                      </p>
                      <p className="mt-3 font-display text-3xl leading-none text-white/90">
                        {moment.stat}
                      </p>
                    </div>

                    {moment.tags?.length ? (
                      <div className="absolute inset-x-5 bottom-24 flex flex-wrap gap-2">
                        {moment.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-white/12 bg-black/[0.18] px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-white/78"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-[10px] uppercase tracking-[0.34em] text-[#fff3dd]">
                    {moment.eyebrow}
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="font-display text-3xl text-[#fff7eb]">{moment.title}</p>
                  <p className="mt-2 max-w-md text-sm leading-7 text-[#f6e9ca]/88">{moment.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section id="story" className="section-shell pt-24" {...reveal}>
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-6">
              <p className="eyebrow">About & Legacy</p>
              <h2 className="section-title">
                A heritage food house trusted by Sheoganj families for generations.
              </h2>
              <p className="section-copy">
                Jagdish is framed as more than a restaurant or a mithai stop. It is a local
                institution where festive shopping, daily snacks, family meals, and hospitality
                meet under one roof.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="soft-panel p-6">
                  <p className="font-display text-5xl text-[#f8dd8f]">{heritageYear}</p>
                  <p className="mt-2 text-sm text-[#ebd8b1]/74">
                    Heritage year carried through the brand story and hero messaging.
                  </p>
                </div>
                <div className="soft-panel p-6">
                  <p className="font-display text-5xl text-[#f8dd8f]">Warm</p>
                  <p className="mt-2 text-sm text-[#ebd8b1]/74">
                    Premium visual language without losing the welcoming, value-focused tone.
                  </p>
                </div>
              </div>
              <blockquote className="rounded-[28px] border border-[#d4af37]/18 bg-[rgba(255,255,255,0.03)] p-6 font-display text-3xl leading-tight text-[#fff3dd]">
                &quot;Built for daily trust, festive joy, and the kind of food memory people pass down.&quot;
              </blockquote>
            </div>

            <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-black/[0.15]">
              <Image
                src="/images/jagdish-storefront.jpg"
                alt="Jagdish restaurant facade"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,9,6,0.1),rgba(14,9,6,0.9))]" />
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <p className="text-xs uppercase tracking-[0.3em] text-[#f6d889]">Community trust</p>
                <p className="mt-3 font-display text-4xl text-[#fff7ea]">
                  Tradition, quality ingredients, and a reputation built over decades.
                </p>
                <p className="mt-4 max-w-lg text-sm leading-7 text-[#f5e7c8]/82">
                  The layout intentionally gives equal weight to the sit-down restaurant and
                  the mithai counter so the business reads as one strong multi-format destination.
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section id="reviews" className="section-shell pt-24" {...reveal}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Testimonials</p>
              <h2 className="section-title">Trust signals with a soft glass finish.</h2>
            </div>
            <div className="flex gap-3">
              {testimonials.map((testimonial, index) => (
                <button
                  key={testimonial.name}
                  aria-label={`Show review ${index + 1}`}
                  className={`h-3 rounded-full transition ${activeReview === index ? "w-12 bg-[#d4af37]" : "w-3 bg-white/25"}`}
                  onClick={() => setActiveReview(index)}
                />
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <AnimatePresence mode="wait">
              <motion.article
                key={testimonials[activeReview]?.name}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -25 }}
                transition={{ duration: 0.45 }}
                className="glass-card p-8 sm:p-10"
              >
                <div className="flex items-center gap-2 text-[#f6d98d]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-6 font-display text-4xl leading-tight text-[#fff6e4]">
                  &quot;{testimonials[activeReview]?.quote}&quot;
                </p>
                <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-6">
                  <div>
                    <p className="text-lg font-semibold text-[#fff3dc]">{testimonials[activeReview]?.name}</p>
                    <p className="text-sm text-[#ead7af]/72">{testimonials[activeReview]?.role}</p>
                  </div>
                  <div className="rounded-full border border-[#d4af37]/18 bg-black/10 px-4 py-2 text-sm text-[#f8dc93]">
                    {testimonials[activeReview]?.rating}
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>

            <div className="grid gap-4">
              {testimonials.map((testimonial, index) => (
                <button
                  key={testimonial.name}
                  className={`rounded-[24px] border p-5 text-left transition ${activeReview === index ? "border-[#d4af37]/30 bg-[#20140d]" : "border-white/10 bg-white/[0.04]"}`}
                  onClick={() => setActiveReview(index)}
                >
                  <p className="font-display text-2xl text-[#fff3e0]">{testimonial.name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.3em] text-[#d8b965]">{testimonial.role}</p>
                  <p className="mt-3 text-sm leading-7 text-[#eddab4]/76">{testimonial.quote}</p>
                </button>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section id="book" className="section-shell pt-24" {...reveal}>
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="hero-frame p-8">
              <p className="eyebrow">High Conversion CTA</p>
              <h2 className="section-title mt-3">
                Turn cravings into reservations, orders, and direct conversations.
              </h2>
              <p className="section-copy mt-4">
                The final section is built as a decision point: call for quick service, send a
                WhatsApp order, or reserve a family table in a few fields.
              </p>
              <div className="mt-8 grid gap-4">
                <a href={contactInfo.primaryPhoneHref} className="gold-button justify-center">
                  <PhoneCall className="h-4 w-4" />
                  Call {contactInfo.primaryPhoneDisplay}
                </a>
                <a href={`https://wa.me/${contactInfo.whatsappNumber}`} className="ghost-button justify-center">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Quick Order
                </a>
                <button className="ghost-button justify-center" onClick={() => setCartOpen(true)}>
                  <ShoppingBag className="h-4 w-4" />
                  Open Website Order Flow
                </button>
              </div>

              <div className="mt-8 rounded-[28px] border border-white/10 bg-black/[0.15] p-6">
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-1 h-5 w-5 text-[#f9d97a]" />
                  <div>
                    <p className="font-display text-3xl text-[#fff3dd]">Opening hours</p>
                    <p className="mt-2 text-base text-[#f1deb7]/82">{contactInfo.openingHours}</p>
                  </div>
                </div>
                <div className="mt-6 flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 text-[#f9d97a]" />
                  <p className="text-sm leading-7 text-[#f1deb7]/82">{contactInfo.address}</p>
                </div>
              </div>
            </div>

            <div className="glass-card overflow-hidden">
              <div className="grid gap-8 p-8 lg:grid-cols-[0.88fr_1.12fr]">
                <div className="space-y-5">
                  <div>
                    <p className="eyebrow">Table Booking</p>
                    <h3 className="mt-3 font-display text-4xl text-[#fff6e7]">Reserve your family table.</h3>
                  </div>
                  <p className="text-sm leading-7 text-[#f1deb7]/78">
                    This booking UI is wired to local admin storage, so reservations submitted
                    here appear inside the dashboard immediately in the same browser.
                  </p>
                  <div className="overflow-hidden rounded-[26px] border border-white/10">
                    <iframe src={contactInfo.mapsEmbed} title="Jagdish map" className="h-[260px] w-full" loading="lazy" />
                  </div>
                </div>

                <form className="grid gap-4" onSubmit={submitBooking}>
                  <label className="form-field">
                    <span>Name</span>
                    <input value={bookingName} onChange={(event) => setBookingName(event.target.value)} placeholder="Your name" />
                  </label>
                  <label className="form-field">
                    <span>Phone</span>
                    <input value={bookingPhone} onChange={(event) => setBookingPhone(event.target.value)} placeholder="+91" />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="form-field">
                      <span>Guests</span>
                      <input value={bookingGuests} onChange={(event) => setBookingGuests(event.target.value)} type="number" min="1" max="20" />
                    </label>
                    <label className="form-field">
                      <span>Occasion</span>
                      <select value={bookingOccasion} onChange={(event) => setBookingOccasion(event.target.value)}>
                        <option>Family Dinner</option>
                        <option>Festive Visit</option>
                        <option>Birthday Meal</option>
                        <option>Travel Stopover</option>
                      </select>
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="form-field">
                      <span>Date</span>
                      <input type="date" value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} />
                    </label>
                    <label className="form-field">
                      <span>Time</span>
                      <input type="time" value={bookingTime} onChange={(event) => setBookingTime(event.target.value)} />
                    </label>
                  </div>
                  <label className="form-field">
                    <span>Special request</span>
                    <textarea value={bookingNote} onChange={(event) => setBookingNote(event.target.value)} placeholder="High-chair, elderly seating, festive table, etc." rows={4} />
                  </label>
                  <button className="gold-button justify-center" type="submit">
                    <CalendarDays className="h-4 w-4" />
                    Request booking
                  </button>
                </form>
              </div>
            </div>
          </div>
        </motion.section>
      </main>

      <footer className="section-shell mt-24 border-t border-white/10 pt-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr_0.8fr_0.6fr]">
          <div>
            <p className="font-display text-3xl text-[#fff7e8]">Jagdish Sweets & Cold Drinks</p>
            <p className="mt-3 max-w-md text-sm leading-7 text-[#e9d5ad]/76">
              Premium warmth, nostalgic trust, and value-driven food storytelling for
              Sheoganj families, festive buyers, and travelers.
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#d4af37]">Visit</p>
            <p className="mt-3 text-sm leading-7 text-[#f2e2c3]/82">{contactInfo.address}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#d4af37]">Contact</p>
            <div className="mt-3 grid gap-2 text-sm text-[#f2e2c3]/82">
              <a href={contactInfo.primaryPhoneHref}>{contactInfo.primaryPhoneDisplay}</a>
              <a href={contactInfo.secondaryPhoneHref}>{contactInfo.secondaryPhoneDisplay}</a>
              <a href={`https://wa.me/${contactInfo.whatsappNumber}`}>WhatsApp quick order</a>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#d4af37]">Hours</p>
            <p className="mt-3 text-sm leading-7 text-[#f2e2c3]/82">{contactInfo.openingHours}</p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {cartOpen ? (
          <motion.aside
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
          >
            <motion.div
              initial={{ x: 420 }}
              animate={{ x: 0 }}
              exit={{ x: 420 }}
              transition={{ type: "spring", stiffness: 240, damping: 28 }}
              className="flex h-full w-full max-w-xl flex-col border-l border-white/10 bg-[#130d09] p-6 shadow-[0_0_80px_rgba(0,0,0,0.45)]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="eyebrow">Online Ordering</p>
                  <h3 className="mt-2 font-display text-4xl text-[#fff6e6]">Your order</h3>
                </div>
                <button className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.05]" onClick={() => setCartOpen(false)} aria-label="Close order drawer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex-1 overflow-y-auto pr-1">
                <div className="grid gap-4">
                  {cartItems.length ? (
                    cartItems.map((item) => (
                      <div key={item.id} className="rounded-[26px] border border-white/10 bg-white/[0.04] p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-display text-2xl text-[#fff4df]">{item.name}</p>
                            <p className="mt-2 text-sm leading-7 text-[#f0ddb6]/76">{item.highlight}</p>
                          </div>
                          <p className="font-display text-2xl text-[#f8dc93]">{formatCurrency(item.lineTotal)}</p>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-black/10 px-4 py-2">
                            <button onClick={() => updateQuantity(item.id, "decrement")} type="button">-</button>
                            <span>{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, "increment")} type="button">+</button>
                          </div>
                          <p className="text-sm text-[#f0ddb6]/76">{formatCurrency(item.price)} each</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-[26px] border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
                      <p className="font-display text-3xl text-[#fff5e1]">Cart is empty</p>
                      <p className="mt-3 text-sm leading-7 text-[#efddb7]/72">
                        Add meals, sweets, or beverages from the menu to start a website order.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-6 grid gap-4">
                  <label className="form-field">
                    <span>Name</span>
                    <input value={orderName} onChange={(event) => setOrderName(event.target.value)} placeholder="Your name" />
                  </label>
                  <label className="form-field">
                    <span>Phone</span>
                    <input value={orderPhone} onChange={(event) => setOrderPhone(event.target.value)} placeholder="+91" />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button className={orderMode === "pickup" ? "gold-button justify-center" : "ghost-button justify-center"} onClick={() => setOrderMode("pickup")} type="button">
                      Pickup
                    </button>
                    <button className={orderMode === "delivery" ? "gold-button justify-center" : "ghost-button justify-center"} onClick={() => setOrderMode("delivery")} type="button">
                      Delivery
                    </button>
                  </div>
                  <label className="form-field">
                    <span>Order note</span>
                    <textarea value={orderNote} onChange={(event) => setOrderNote(event.target.value)} rows={4} placeholder="Packaging, festive box, pickup time, etc." />
                  </label>
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm uppercase tracking-[0.3em] text-[#d4af37]">Total</p>
                  <p className="font-display text-4xl text-[#fff5de]">{formatCurrency(cartTotal)}</p>
                </div>
                <div className="grid gap-3">
                  <button className="gold-button justify-center" onClick={submitOrder} type="button">
                    <ShoppingBag className="h-4 w-4" />
                    Place website order
                  </button>
                  <a
                    href={cartItems.length ? whatsappOrderLink : `https://wa.me/${contactInfo.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ghost-button justify-center"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Continue on WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {successMessage ? (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-full border border-[#d4af37]/20 bg-[#1c120b] px-5 py-3 text-center text-sm text-[#fff1ce] shadow-[0_16px_45px_rgba(0,0,0,0.35)]"
        >
          {successMessage}
        </motion.div>
      ) : null}

      <div className="fixed bottom-4 left-4 right-4 z-40 grid grid-cols-3 gap-3 md:hidden">
        <button className="gold-button justify-center px-3 py-3" onClick={() => setCartOpen(true)}>
          <ShoppingBag className="h-4 w-4" />
          Order
        </button>
        <a href={contactInfo.primaryPhoneHref} className="ghost-button justify-center px-3 py-3">
          <PhoneCall className="h-4 w-4" />
          Call
        </a>
        <a href={`https://wa.me/${contactInfo.whatsappNumber}`} className="ghost-button justify-center px-3 py-3">
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
