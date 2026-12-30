import type { Category, Collection, CollectionId, Colour, Product } from "./types";

/* Cloth colours, shared so one name always means one swatch. */
const C = {
  camel: { name: "Camel", hex: "#AC9177" },
  sand: { name: "Sand", hex: "#D3C4B6" },
  stone: { name: "Stone", hex: "#CBC7BF" },
  oat: { name: "Oat", hex: "#C0A899" },
  ivory: { name: "Ivory", hex: "#F4F1DE" },
  navy: { name: "Deep navy", hex: "#0D1B2A" },
  slate: { name: "Slate", hex: "#415A77" },
  sage: { name: "Sage", hex: "#778D7A" },
  cobalt: { name: "Cobalt", hex: "#142F7A" },
  ink: { name: "Ink", hex: "#2F2A45" },
  black: { name: "Black", hex: "#17130F" },
  smoke: { name: "Smoke", hex: "#8B8F90" },
  cocoa: { name: "Cocoa", hex: "#6B4C44" },
  eucalyptus: { name: "Eucalyptus", hex: "#739C9E" },
} satisfies Record<string, Colour>;

const LETTERS = ["XS", "S", "M", "L", "XL"];
const NUMBERS = ["46", "48", "50", "52", "54"];

const WOOL_CARE = "Brush after wear and rest on a shaped hanger. Dry clean once a season at most.";
const KNIT_CARE = "Hand wash cool with wool soap. Press in a towel and dry flat.";
const WASH_CARE = "Wash cool and inside out. Iron while slightly damp.";

export const products: Product[] = [
  {
    id: "aldwyn-belted-coat",
    name: "Aldwyn Belted Coat",
    category: "Outerwear",
    department: "Women",
    collections: ["new-arrivals", "outerwear-edit"],
    price: 68500,
    colours: [C.camel, C.navy, C.sage],
    sizes: LETTERS,
    soldOut: ["XS"],
    images: ["aldwyn-1", "aldwyn-2", "aldwyn-3"],
    summary: "A long wrap of brushed wool, drawn in at the waist and cut to swing below the knee.",
    description:
      "The coat the rest of the wardrobe is built around. Brushed wool with a little cashmere, a deep collar that stands up against wind, and a belt you tie rather than buckle.",
    fabric: "90% wool, 10% cashmere. Lined in cupro.",
    details: ["Deep notch collar", "Self-tie belt", "Two side pockets", "Falls below the knee"],
    care: WOOL_CARE,
  },
  {
    id: "marlow-trench",
    name: "Marlow Trench",
    category: "Outerwear",
    department: "Women",
    collections: ["new-arrivals", "outerwear-edit", "modern-classics"],
    price: 54000,
    colours: [C.sand, C.navy, C.slate],
    sizes: LETTERS,
    images: ["marlow-1", "marlow-2", "marlow-3"],
    summary: "Double-breasted, high at the collar, and soft enough to sit down in.",
    description:
      "A trench with the stiffness taken out. The cotton is woven tight to turn a shower but washed until it drapes, so the collar stands when you want it and folds when you do not.",
    fabric: "100% cotton gabardine. Half lined in viscose.",
    details: ["Double-breasted front", "High storm collar", "Belted waist", "Buttoned cuffs"],
    care: "Dry clean. Re-proof once a year if worn in rain.",
  },
  {
    id: "corin-dress",
    name: "Corin Dress",
    category: "Dresses",
    department: "Women",
    collections: ["new-arrivals", "essential"],
    price: 32500,
    colours: [C.navy, C.sage],
    sizes: LETTERS,
    images: ["corin-1", "corin-2", "corin-3"],
    summary: "A clean navy dress that takes you from a morning meeting to a late table.",
    description:
      "Cut in one quiet line from shoulder to hem, with shaping hidden in the seams. Deep navy gives it the ease of black with more warmth against skin.",
    fabric: "96% viscose crepe, 4% elastane.",
    details: ["Shaped through the seams", "Concealed zip", "Fully lined", "Hem can be let down 3 cm"],
    care: "Dry clean, or hand wash cool and dry flat.",
  },
  {
    id: "solent-suit",
    name: "Solent Suit",
    category: "Tailoring",
    department: "Men",
    collections: ["new-arrivals", "modern-classics"],
    price: 84000,
    colours: [C.ivory, C.sand],
    sizes: NUMBERS,
    soldOut: ["54"],
    images: ["solent-1", "solent-2", "solent-3"],
    summary: "A white suit without the ceremony: soft shoulder, easy trouser, no padding.",
    description:
      "Tailoring for warm evenings. The jacket is half canvassed and barely lined, the trouser sits easy through the thigh, and both are happy to be worn apart.",
    fabric: "70% wool, 30% linen. Quarter lined.",
    details: ["Two-button jacket", "Soft natural shoulder", "Straight trouser", "Sold as a two-piece"],
    care: WOOL_CARE,
  },
  {
    id: "isola-coat",
    name: "Isola Coat",
    category: "Outerwear",
    department: "Women",
    collections: ["new-arrivals", "outerwear-edit"],
    price: 62000,
    colours: [C.cobalt, C.navy, C.camel],
    sizes: LETTERS,
    images: ["isola-1", "isola-2", "isola-3"],
    summary: "Cobalt wool, cut straight. The one bright thing on a grey street.",
    description:
      "A straight coat in a blue we dyed until it held its depth in winter light. Plain in every other respect, so the colour does the talking.",
    fabric: "100% wool melton. Lined in cupro.",
    details: ["Straight cut", "Fold-over collar", "Two side pockets", "Knee length"],
    care: WOOL_CARE,
  },
  {
    id: "maren-satin-dress",
    name: "Maren Satin Dress",
    category: "Dresses",
    department: "Women",
    collections: ["new-arrivals"],
    price: 38500,
    colours: [C.eucalyptus, C.navy, C.ivory],
    sizes: LETTERS,
    images: ["maren-1", "maren-2"],
    summary: "Fluid satin with full sleeves, gathered once at the waist and left alone.",
    description:
      "A midi dress with enough cloth in the sleeve to move when you do. The satin has a matt back, so it feels like cotton and catches light like silk.",
    fabric: "100% viscose satin.",
    details: ["Full gathered sleeves", "Midi length", "Shaped waist", "Concealed zip"],
    care: WASH_CARE,
  },
  {
    id: "ferrand-sweater",
    name: "Ferrand Sweater",
    category: "Knitwear",
    department: "Women",
    collections: ["essential"],
    price: 24500,
    colours: [C.ivory, C.sage, C.navy],
    sizes: LETTERS,
    images: ["ferrand-1", "ferrand-2"],
    summary: "Heavy ivory wool, knitted with room to breathe.",
    description:
      "A proper winter knit in undyed wool. It is dense enough to wear without a coat in autumn and roomy enough to layer over a shirt in January.",
    fabric: "100% undyed wool.",
    details: ["Relaxed through the body", "Ribbed cuffs and hem", "Fully fashioned shoulders"],
    care: KNIT_CARE,
  },
  {
    id: "wren-roll-neck",
    name: "Wren Roll Neck",
    category: "Knitwear",
    department: "Women",
    collections: ["essential"],
    price: 19500,
    colours: [C.cocoa, C.ivory, C.navy, C.slate],
    sizes: LETTERS,
    images: ["wren-1", "wren-2"],
    summary: "A close, warm roll neck that disappears neatly under tailoring.",
    description:
      "The layer that makes everything else work. Knitted close to the body with a neck that folds once and stays folded.",
    fabric: "100% merino wool.",
    details: ["Close fit", "Folded roll neck", "Ribbed cuffs", "Sits at the hip"],
    care: KNIT_CARE,
  },
  {
    id: "hale-shirt",
    name: "Hale Shirt",
    category: "Shirts",
    department: "Women",
    collections: ["essential"],
    price: 14500,
    colours: [C.ivory, C.slate],
    sizes: LETTERS,
    images: ["hale-1", "hale-2"],
    summary: "Crisp cotton with a generous cut and a collar that holds when it is turned up.",
    description:
      "Borrowed from menswear, then re-cut through the shoulder. Wear it tucked and belted, or loose over a roll neck.",
    fabric: "100% cotton poplin.",
    details: ["Generous fit", "Structured collar", "Double-button cuffs", "Curved hem"],
    care: WASH_CARE,
  },
  {
    id: "orme-trouser",
    name: "Orme Trouser",
    category: "Tailoring",
    department: "Women",
    collections: ["essential", "modern-classics"],
    price: 21500,
    colours: [C.sand, C.navy, C.sage],
    sizes: LETTERS,
    soldOut: ["XL"],
    images: ["orme-1", "orme-2"],
    summary: "High at the waist, straight to the floor, with loops wide enough for a real belt.",
    description:
      "A trouser that makes a white shirt look considered. The rise is high, the leg is straight, and the seat has spare cloth so it can be altered.",
    fabric: "98% wool, 2% elastane.",
    details: ["High rise", "Straight leg", "Belt loops", "Belt not included"],
    care: WOOL_CARE,
  },
  {
    id: "tilde-knit",
    name: "Tilde Oversized Knit",
    category: "Knitwear",
    department: "Women",
    collections: ["essential"],
    price: 22000,
    colours: [C.oat, C.ivory, C.slate],
    sizes: ["S", "M", "L"],
    images: ["tilde-1", "tilde-2"],
    summary: "Oat-coloured, oversized, and the first thing you will want on a Sunday.",
    description:
      "A big, light knit with a dropped shoulder. Brushed on the outside so it traps warmth without weight.",
    fabric: "70% alpaca, 30% wool.",
    details: ["Oversized fit", "Dropped shoulder", "Brushed finish"],
    care: KNIT_CARE,
  },
  {
    id: "cole-turtleneck",
    name: "Cole Turtleneck",
    category: "Knitwear",
    department: "Women",
    collections: ["essential", "modern-classics"],
    price: 20500,
    colours: [C.ivory, C.camel, C.navy],
    sizes: LETTERS,
    images: ["cole-1", "cole-2"],
    summary: "A cream turtleneck with weight to it. Black trousers are all it asks for.",
    description:
      "Midweight wool with a neck that stands a little away from the skin. It holds its shape at the elbow after a long day at a desk.",
    fabric: "100% lambswool.",
    details: ["Regular fit", "Standing neck", "Ribbed hem"],
    care: KNIT_CARE,
  },
  {
    id: "rowe-suit",
    name: "Rowe Suit",
    category: "Tailoring",
    department: "Men",
    collections: ["modern-classics"],
    price: 92000,
    colours: [C.navy, C.slate],
    sizes: NUMBERS,
    images: ["rowe-1", "rowe-2"],
    summary: "A deep navy suit with a firm shoulder, for the days that matter.",
    description:
      "Full canvas, a clean chest and a lapel in proportion. It is the suit we would choose if we could keep only one.",
    fabric: "100% worsted wool. Fully lined in cupro.",
    details: ["Full canvas jacket", "Notch lapel", "Flat-front trouser", "Sold as a two-piece"],
    care: WOOL_CARE,
  },
  {
    id: "alder-blazer",
    name: "Alder Blazer",
    category: "Tailoring",
    department: "Men",
    collections: ["modern-classics"],
    price: 48000,
    colours: [C.ink, C.navy, C.sage],
    sizes: NUMBERS,
    soldOut: ["46"],
    images: ["alder-1", "alder-2"],
    summary: "Ink blue, single-breasted, made to be worn with trousers that do not match.",
    description:
      "A blazer with the manners of a suit jacket and the ease of a cardigan. Unstructured through the body, with patch pockets you can use.",
    fabric: "100% wool hopsack. Half lined.",
    details: ["Single-breasted", "Unstructured body", "Patch pockets"],
    care: WOOL_CARE,
  },
  {
    id: "harcourt-trench",
    name: "Harcourt Trench",
    category: "Outerwear",
    department: "Women",
    collections: ["outerwear-edit", "modern-classics"],
    price: 58500,
    colours: [C.stone, C.sage, C.navy],
    sizes: LETTERS,
    images: ["harcourt-1", "harcourt-2"],
    summary: "The full-length trench. Belted, double-breasted, and properly long.",
    description:
      "Longer than a trench has any right to be, and better for it. Pull the belt tight over a dress or leave it open over denim.",
    fabric: "65% cotton, 35% wool. Lined in cupro.",
    details: ["Full length", "Double-breasted front", "Belted waist", "High collar"],
    care: "Dry clean. Re-proof once a year if worn in rain.",
  },
  {
    id: "thorne-coat",
    name: "Thorne Coat",
    category: "Outerwear",
    department: "Women",
    collections: ["outerwear-edit", "modern-classics"],
    price: 64000,
    colours: [C.black, C.navy, C.camel],
    sizes: LETTERS,
    images: ["thorne-1", "thorne-2"],
    summary: "Black wool with a clean front, best over something pale.",
    description:
      "A dark coat with nothing to distract from the line. The front closes flat, the shoulder sits square, and the lining is smooth over heavy knitwear.",
    fabric: "100% wool. Lined in cupro.",
    details: ["Clean closing front", "Square shoulder", "Two side pockets"],
    care: WOOL_CARE,
  },
  {
    id: "ashdown-coat",
    name: "Ashdown Coat",
    category: "Outerwear",
    department: "Women",
    collections: ["outerwear-edit"],
    price: 59500,
    colours: [C.smoke, C.navy, C.sage],
    sizes: LETTERS,
    images: ["ashdown-1", "ashdown-2"],
    summary: "Soft grey and long in the skirt, for wearing open over a dress.",
    description:
      "Light for its length. The Ashdown is made to be left open, with a front that hangs straight and a vent deep enough for a full stride.",
    fabric: "80% wool, 20% silk.",
    details: ["Long skirt with back vent", "Soft lapel", "Two side pockets"],
    care: WOOL_CARE,
  },
  {
    id: "vesper-dress",
    name: "Vesper Dress",
    category: "Dresses",
    department: "Women",
    collections: ["modern-classics"],
    price: 36000,
    colours: [C.ivory, C.navy],
    sizes: LETTERS,
    images: ["vesper-1", "vesper-2"],
    summary: "Cream, high at the neck and long in the sleeve. It needs only earrings.",
    description:
      "Covered up and completely sure of itself. A high neckline and long sleeves over a slim line, lined so that it never clings.",
    fabric: "94% viscose, 6% elastane. Fully lined.",
    details: ["High neckline", "Long sleeves", "Slim line", "Concealed zip"],
    care: "Dry clean, or hand wash cool and dry flat.",
  },
];

export const collections: Collection[] = [
  {
    id: "new-arrivals",
    name: "New Arrivals",
    intro: "Just in for winter: long coats, a white suit and satin for the evenings between.",
  },
  {
    id: "essential",
    name: "Essential Collection",
    intro: "Knitwear, shirting and trousers you will wear twice a week and still want on the third day.",
  },
  {
    id: "modern-classics",
    name: "Modern Classics",
    intro: "Tailoring with the stiffness taken out. Cut close to the shoulder, easy everywhere else.",
  },
  {
    id: "outerwear-edit",
    name: "Outerwear Edit",
    intro: "Wool, cashmere and tightly woven cotton, cut long. Start here and build the rest around it.",
  },
];

export const categories: Category[] = ["Outerwear", "Tailoring", "Knitwear", "Shirts", "Dresses"];

const byId = new Map(products.map((p) => [p.id, p]));

export const getProduct = (id: string) => byId.get(id);
export const getCollection = (id: CollectionId | null) => collections.find((c) => c.id === id);
export const inCollection = (id: CollectionId) => products.filter((p) => p.collections.includes(id));

export const featured = [
  "vesper-dress", "thorne-coat", "hale-shirt", "rowe-suit",
  "maren-satin-dress", "cole-turtleneck", "ashdown-coat", "orme-trouser",
].flatMap((id) => getProduct(id) ?? []);

/** Pieces from other categories first, so suggestions complete an outfit. */
export const relatedTo = (product: Product) =>
  products
    .filter((p) => p.id !== product.id)
    .map((p) => ({
      p,
      score:
        (p.category !== product.category ? 2 : 0) +
        (p.department === product.department ? 3 : 0) +
        (p.collections.some((c) => product.collections.includes(c)) ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ p }) => p);
