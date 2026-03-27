export type ProductCategory = "restaurant" | "sweets";
export type ServiceMode = "pickup" | "delivery";
export type OrderStatus = "New" | "Preparing" | "Packed" | "Completed";
export type BookingStatus = "Pending" | "Confirmed";

export interface Experience {
  id: ProductCategory;
  eyebrow: string;
  title: string;
  description: string;
  palette: string;
  highlights: string[];
  signatureLine: string;
}

export interface Product {
  id: string;
  category: ProductCategory;
  name: string;
  price: number;
  description: string;
  badge: string;
  highlight: string;
  vibe: string;
  gradient: string;
  image?: string;
  imagePosition?: string;
}

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  rating: string;
}

export interface GalleryMoment {
  title: string;
  description: string;
  size: "tall" | "wide" | "standard";
  image?: string;
  gradient: string;
  eyebrow?: string;
  stat?: string;
  tags?: string[];
}

export interface StoredOrder {
  id: string;
  guest: string;
  phone: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  mode: ServiceMode;
  note: string;
  channel: "Website" | "WhatsApp";
  createdAt: string;
  status: OrderStatus;
}

export interface Booking {
  id: string;
  guest: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  occasion: string;
  note: string;
  createdAt: string;
  status: BookingStatus;
}

export const heritageYear = 1967;

export const contactInfo = {
  address:
    "Halwai Bazar, Dargah Sangh IV Nagar, Sheoganj, Rajasthan 307027, India",
  mapQuery:
    "Jagdish Sweets & Cold Drinks, Halwai Bazar, Dargah Sangh IV Nagar, Sheoganj, Rajasthan 307027",
  primaryPhoneDisplay: "+91 2976 271011",
  primaryPhoneHref: "tel:+912976271011",
  secondaryPhoneDisplay: "+91 2976 271022",
  secondaryPhoneHref: "tel:+912976271022",
  whatsappDisplay: "+91 2976 271011",
  whatsappNumber: "912976271011",
  openingHours: "Daily, 7:00 AM to 10:00 PM",
  mapsEmbed:
    "https://www.google.com/maps?q=Jagdish%20Sweets%20%26%20Cold%20Drinks%2C%20Halwai%20Bazar%2C%20Dargah%20Sangh%20IV%20Nagar%2C%20Sheoganj%2C%20Rajasthan%20307027&z=15&output=embed",
};

export const navLinks = [
  { label: "Experience", href: "#experience" },
  { label: "Menu", href: "#menu" },
  { label: "Gallery", href: "#gallery" },
  { label: "Story", href: "#story" },
  { label: "Reviews", href: "#reviews" },
  { label: "Book", href: "#book" },
];

export const heroStats = [
  { label: "Years of trust", value: "59+" },
  { label: "Dual food worlds", value: "2" },
  { label: "Fresh service rhythm", value: "Daily" },
];

export const experiences: Experience[] = [
  {
    id: "restaurant",
    eyebrow: "Restaurant Experience",
    title: "Authentic flavors. Comfort dining.",
    description:
      "A warm Sheoganj ritual built around generous Indian meals, crowd-favorite snacks, and service that feels local, lively, and familiar.",
    palette:
      "from-[#1b120d] via-[#2f1e15] to-[#5f3416] text-[#fff5e1] border-white/10",
    highlights: [
      "Golden-light dining mood for families and travelers",
      "Signature comfort plates led by Dahi Vada, thalis, and hot snacks",
      "Fast table service with affordable, value-packed meals",
    ],
    signatureLine:
      "Designed like an evening restaurant scene: deep walnut, brass glow, and the theatre of fresh food arriving hot.",
  },
  {
    id: "sweets",
    eyebrow: "Sweet Experience",
    title: "Handcrafted sweets made with tradition.",
    description:
      "Indulgent mithai, festive gifting, bakery staples, and chilled beverages crafted to feel celebratory whether it is a quick craving or a family occasion.",
    palette:
      "from-[#fff5df] via-[#f4e2ba] to-[#d8a647] text-[#2a190c] border-[#d4af37]/30",
    highlights: [
      "Kaju Katli and festive mithai framed like jewel-box desserts",
      "Gift-ready boxes, bakery add-ons, and sweet pairings for celebrations",
      "Creamy lassi and cold drinks layered into the craving journey",
    ],
    signatureLine:
      "Styled like a premium mithai counter: cream stone, saffron light, glossy textures, and celebratory detail.",
  },
];

export const products: Product[] = [
  {
    id: "dahi-vada",
    category: "restaurant",
    name: "Dahi Vada Signature Bowl",
    price: 140,
    description:
      "Soft lentil dumplings with chilled dahi, sweet-spicy chutneys, and roasted masala.",
    badge: "House Favorite",
    highlight: "Cooling, tangy, and deeply nostalgic",
    vibe: "Street-style comfort with premium plating",
    gradient: "from-[#6b3819] via-[#bb6f2a] to-[#f0c36f]",
    image: "/images/chaat-theatre.jpg",
    imagePosition: "object-center",
  },
  {
    id: "sheoganj-thali",
    category: "restaurant",
    name: "Sheoganj Heritage Thali",
    price: 280,
    description:
      "Rotis, sabzi, dal, rice, papad, pickle, and mithai in a value-packed family plate.",
    badge: "Family Dining",
    highlight: "Balanced meal for lunch and dinner",
    vibe: "Warm brass thali service",
    gradient: "from-[#5d2d12] via-[#91511f] to-[#d89b45]",
    image: "/images/thali.jpg",
    imagePosition: "object-center",
  },
  {
    id: "kachori-platter",
    category: "restaurant",
    name: "Kachori & Chaat Platter",
    price: 120,
    description:
      "Crisp kachori, chutney duo, sev garnish, and tea-time add-ons for sharing.",
    badge: "Tea Time",
    highlight: "Crunchy, quick, and crowd-friendly",
    vibe: "Halwai counter energy",
    gradient: "from-[#42210e] via-[#7d441e] to-[#cf8134]",
    image: "/images/chaat-theatre.jpg",
    imagePosition: "object-center",
  },
  {
    id: "paneer-meal",
    category: "restaurant",
    name: "Paneer Royal Meal",
    price: 260,
    description:
      "Paneer gravy, tandoori breads, jeera rice, salad, and dessert pairing.",
    badge: "Best Value",
    highlight: "Rich North Indian comfort",
    vibe: "Family dinner classic",
    gradient: "from-[#32180c] via-[#6e3419] to-[#bb6b2c]",
    image: "/images/paneer-meal.jpg",
    imagePosition: "object-center",
  },
  {
    id: "masala-poha",
    category: "restaurant",
    name: "Morning Snack Plate",
    price: 90,
    description:
      "Poha, mini kachori, chutneys, and chai-ready accompaniments for daily regulars.",
    badge: "Daily Regular",
    highlight: "Fast breakfast rhythm",
    vibe: "Morning bazaar favorite",
    gradient: "from-[#5f3719] via-[#a26c33] to-[#e3bf7b]",
    image: "/images/jagdish-photo-2.jpg",
    imagePosition: "object-center",
  },
  {
    id: "saffron-lassi",
    category: "restaurant",
    name: "Saffron Lassi",
    price: 95,
    description:
      "Thick, creamy lassi finished with kesar notes and pista crunch.",
    badge: "Cold Drink Star",
    highlight: "Cooling and celebratory",
    vibe: "Summer indulgence",
    gradient: "from-[#5f2a17] via-[#b35c20] to-[#ffd27a]",
    image: "/images/lassi-pause.jpg",
    imagePosition: "object-center",
  },
  {
    id: "kaju-katli",
    category: "sweets",
    name: "Kaju Katli Reserve",
    price: 720,
    description:
      "Smooth cashew mithai with silver leaf finish, packed for gifting or instant indulgence.",
    badge: "Festive Bestseller",
    highlight: "Refined sweetness and soft bite",
    vibe: "Jewellery-box mithai moment",
    gradient: "from-[#f5e2a4] via-[#d9b24f] to-[#9e6d12]",
    image: "/images/kaju-katli.png",
    imagePosition: "object-center",
  },
  {
    id: "dry-fruit-box",
    category: "sweets",
    name: "Festive Dry Fruit Box",
    price: 980,
    description:
      "Premium assorted mithai with dry fruit-rich pieces for gifting and special gatherings.",
    badge: "Gift Ready",
    highlight: "Celebration packaging included",
    vibe: "Luxury festive assortment",
    gradient: "from-[#f6ead1] via-[#ddba75] to-[#af7a1a]",
    image: "/images/festival-gifting.jpg",
    imagePosition: "object-center",
  },
  {
    id: "malai-ghewar",
    category: "sweets",
    name: "Malai Ghewar",
    price: 360,
    description:
      "Seasonal ghewar layered with malai, saffron, and crunch for festive cravings.",
    badge: "Seasonal Treat",
    highlight: "Rich texture with celebratory finish",
    vibe: "Monsoon and festival essential",
    gradient: "from-[#fff0d2] via-[#f0ca72] to-[#d08d27]",
    image: "/images/festival-gifting.jpg",
    imagePosition: "object-center",
  },
  {
    id: "kesar-peda",
    category: "sweets",
    name: "Kesari Peda Box",
    price: 340,
    description:
      "Dense milk peda with saffron perfume and a soft festive finish.",
    badge: "Traditional Mithai",
    highlight: "Made for puja and gifting",
    vibe: "Classic halwai craftsmanship",
    gradient: "from-[#fff3df] via-[#e4be6b] to-[#b97b17]",
    image: "/images/jagdish-photo-3.jpg",
    imagePosition: "object-center",
  },
  {
    id: "rasmalai-cup",
    category: "sweets",
    name: "Rasmalai Dessert Cup",
    price: 180,
    description:
      "Soft rasmalai served chilled with pista crumble and kesar milk.",
    badge: "Dessert Counter",
    highlight: "Creamy sweet-course finish",
    vibe: "Cold indulgence",
    gradient: "from-[#fff6ea] via-[#f0d392] to-[#d9a548]",
    image: "/images/lassi-pause.jpg",
    imagePosition: "object-center",
  },
  {
    id: "bakery-rusk",
    category: "sweets",
    name: "Bakery Toast & Rusk",
    price: 110,
    description:
      "Fresh bakery shelves for chai pairing, travel snacks, and daily household stock-up.",
    badge: "Bakery Shelf",
    highlight: "Crisp, buttery, and affordable",
    vibe: "Everyday legacy bakery",
    gradient: "from-[#f5efe4] via-[#c89b57] to-[#92611b]",
    image: "/images/jagdish-photo-4.jpg",
    imagePosition: "object-center",
  },
];

export const galleryMoments: GalleryMoment[] = [
  {
    title: "Golden arrival",
    description: "First impression at the Jagdish frontage, rooted in trust and daily rhythm.",
    size: "tall",
    image: "/images/jagdish-storefront.jpg",
    gradient: "from-black/70 via-black/20 to-transparent",
    eyebrow: "Since 1967",
    stat: "Legacy Landmark",
    tags: ["Sheoganj", "Trusted", "Daily Ritual"],
  },
  {
    title: "Mithai macro",
    description: "Kaju Katli framed like premium confectionery, with festive gleam and soft bite.",
    size: "standard",
    image: "/images/kaju-katli.png",
    gradient: "from-[#1f140d]/80 via-[#664216]/25 to-transparent",
    eyebrow: "Sweet Focus",
    stat: "Signature Mithai",
    tags: ["Gifting", "Silver Leaf", "Festive"],
  },
  {
    title: "Family tables",
    description: "An authentic Jagdish floor moment capturing the daily warmth and rhythm of the space.",
    size: "wide",
    image: "/images/family-tables.jpg",
    gradient: "from-[#5c3318] via-[#8d4d1e] to-[#d59a4a]",
    eyebrow: "Restaurant Mood",
    stat: "Authentic House View",
    tags: ["Sheoganj", "Daily Crowd", "Warm Service"],
  },
  {
    title: "Counter rhythm",
    description: "A real business photo that brings in the texture of service, movement, and shopfront energy.",
    size: "standard",
    image: "/images/chaat-theatre.jpg",
    gradient: "from-[#3e1d10] via-[#8a4319] to-[#d97f31]",
    eyebrow: "Street Energy",
    stat: "Authentic Jagdish",
    tags: ["Counter", "Service", "Bazaar"],
  },
  {
    title: "Sweet selection",
    description: "A genuine listing image used to ground the gallery in the actual business and product world.",
    size: "tall",
    image: "/images/festival-gifting.jpg",
    gradient: "from-[#fdf1dc] via-[#f3d28d] to-[#cf9735]",
    eyebrow: "Celebration Edit",
    stat: "Real Product Mood",
    tags: ["Mithai", "Counter", "Selection"],
  },
  {
    title: "Daily refreshment",
    description: "An authentic visual touch that makes the page feel closer to the real Jagdish experience.",
    size: "standard",
    image: "/images/lassi-pause.jpg",
    gradient: "from-[#fff0d9] via-[#f3cf80] to-[#d4952b]",
    eyebrow: "Cold Drink Star",
    stat: "Real Listing Photo",
    tags: ["Daily", "Refresh", "Trusted"],
  },
];

export const testimonials: Testimonial[] = [
  {
    name: "Ritika Jain",
    role: "Family visitor",
    quote: "Good food and service. The place still feels rooted in old-school warmth.",
    rating: "Food 5/5",
  },
  {
    name: "Harish Solanki",
    role: "Frequent local guest",
    quote: "Comfort place. Easy for meals, snacks, sweets, and quick family stops.",
    rating: "Value 5/5",
  },
  {
    name: "Pooja Rathore",
    role: "Festive buyer",
    quote: "Food 5 star, service 5 star, and genuine value for money during festive shopping.",
    rating: "Service 5/5",
  },
];

export const sampleOrders: StoredOrder[] = [
  {
    id: "ORD-24031",
    guest: "Mahesh Sharma",
    phone: "+91 98XXXXXX21",
    items: [
      { id: "dahi-vada", name: "Dahi Vada Signature Bowl", price: 140, quantity: 2 },
      { id: "saffron-lassi", name: "Saffron Lassi", price: 95, quantity: 2 },
    ],
    total: 470,
    mode: "pickup",
    note: "Ready by 7:15 PM",
    channel: "Website",
    createdAt: "27 Mar, 6:20 PM",
    status: "Preparing",
  },
  {
    id: "ORD-24030",
    guest: "Neha Kothari",
    phone: "+91 98XXXXXX45",
    items: [
      { id: "kaju-katli", name: "Kaju Katli Reserve", price: 720, quantity: 1 },
      { id: "dry-fruit-box", name: "Festive Dry Fruit Box", price: 980, quantity: 1 },
    ],
    total: 1700,
    mode: "delivery",
    note: "Gift wrap for evening visit",
    channel: "WhatsApp",
    createdAt: "27 Mar, 4:05 PM",
    status: "Packed",
  },
];

export const sampleBookings: Booking[] = [
  {
    id: "BK-1186",
    guest: "Sonal Mehta",
    phone: "+91 99XXXXXX90",
    guests: 6,
    date: "2026-03-28",
    time: "20:00",
    occasion: "Family Dinner",
    note: "Need space for elders",
    createdAt: "27 Mar, 1:15 PM",
    status: "Confirmed",
  },
  {
    id: "BK-1185",
    guest: "Deepak Joshi",
    phone: "+91 98XXXXXX65",
    guests: 4,
    date: "2026-03-29",
    time: "19:30",
    occasion: "Travel Stopover",
    note: "Arriving from highway",
    createdAt: "27 Mar, 11:45 AM",
    status: "Pending",
  },
];
