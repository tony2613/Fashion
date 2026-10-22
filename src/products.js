export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  currency: string;
  category: string;
  season: string;
  colorway: string;
  details: string[];
  sizes: string[];
  inStock: boolean;
  images: string[];
  description: string;
}

export const PRODUCTS = [
  {
    id: "yzy-pods",
    code: "YZY-01-POD",
    name: "YZY PODS",
    price: 20,
    currency: "$",
    category: "FOOTWEAR",
    season: "SZN 10",
    colorway: "BLACK ONYX",
    sizes: ["1 (US 6-8.5)", "2 (US 9-10.5)", "3 (US 11-13)"],
    inStock: true,
    description: "FOLDABLE KNIT SOCK SHOE. MINIMALIST ERGONOMIC POD OUTSOLE SYSTEM. HIGH REBOUND TEXTILE KNIT UPPER.",
    details: [
      "100% ENGINEERED KNIT",
      "DUAL-POD THIN RUBBER TRACTION OUTSOLE",
      "PACKABLE / COLLAPSIBLE DESIGN",
      "UNISEX SIZING",
      "MADE IN ITALY"
    ],
    // High-quality SVG/data visual representations with raw Yeezy brutalist styling
    previewSvgType: "pods"
  },
  {
    id: "yzy-box-tee",
    code: "YZY-02-BOX",
    name: "HEAVY BOX TEE",
    price: 20,
    currency: "$",
    category: "APPAREL",
    season: "SZN 10",
    colorway: "WASHED CONCRETE",
    sizes: ["1 (S/M)", "2 (L/XL)", "3 (XXL)"],
    inStock: true,
    description: "OVERSIZED WIDE BOXY CUT CREWNECK TEE. EXTREME DROP SHOULDER. UNFINISHED RAW HEM DETAILS.",
    details: [
      "320 GSM HEAVYWEIGHT COMBED COTTON",
      "VINTAGE ENZYME PIGMENT WASH",
      "SEAMLESS TUBULAR TORSO CONSTRUCTION",
      "CROPPED BOXY SILHOUETTE"
    ],
    previewSvgType: "tee"
  },
  {
    id: "yzy-hoodie",
    code: "YZY-03-HD",
    name: "DOUBLE LAYERED HOODIE",
    price: 40,
    currency: "$",
    category: "OUTERWEAR",
    season: "SZN 10",
    colorway: "RAW CHARCOAL",
    sizes: ["1 (S/M)", "2 (L/XL)", "3 (XXL)"],
    inStock: true,
    description: "DOUBLE-FACED HEAVYWEIGHT FLEECE HOODIE. NO DRAWSTRINGS. OVERSIZED HOOD PROPORTIONS.",
    details: [
      "2x 450 GSM FRENCH TERRY COTTON",
      "COMPLETELY REVERSIBLE DUAL LAYER",
      "HIDDEN SIDE SLIT SEAM POCKETS",
      "TIGHT WAISTBAND CROPPED FIT"
    ],
    previewSvgType: "hoodie"
  },
  {
    id: "yzy-cargo",
    code: "YZY-04-CRG",
    name: "TACTICAL WIDE TROUSER",
    price: 35,
    currency: "$",
    category: "BOTTOMS",
    season: "SZN 10",
    colorway: "EARTH CLAY",
    sizes: ["1 (30-32)", "2 (33-35)", "3 (36-38)"],
    inStock: true,
    description: "MILITARY-GRADE RIPSTOP FLUID CARGO TROUSERS WITH ADJUSTABLE BUNGEE HEM CINCHES.",
    details: [
      "COTTON RIPSTOP MIL-SPEC WEAVE",
      "CONCEALED MAGNETIC SNAP CLOSURES",
      "EXTENDED ARTICULATED KNEE DARTS",
      "ELASTICIZED DRAWSTRING WAISTBAND"
    ],
    previewSvgType: "cargo"
  },
  {
    id: "yzy-shades",
    code: "YZY-05-SHD",
    name: "MONOLITHIC VISOR SHADE",
    price: 20,
    currency: "$",
    category: "ACCESSORIES",
    season: "SZN 10",
    colorway: "POLARIZED OBSIDIAN",
    sizes: ["ONE SIZE"],
    inStock: true,
    description: "SINGLE-PIECE CURVED SHIELD VISOR. NO NOSE PADS. ERGONOMIC FLEXIBLE TEMPLE WRAP.",
    details: [
      "100% UV400 MIRRORED POLYCARBONATE",
      "FRAMELESS ZERO-JOINT ARCHITECTURE",
      "HYDROPHOBIC OLEOPHOBIC COATING",
      "INCLUDES HARD BRUTALIST CASE"
    ],
    previewSvgType: "shades"
  },
  {
    id: "yzy-slide",
    code: "YZY-06-SLD",
    name: "MONO SLIDE",
    price: 20,
    currency: "$",
    category: "FOOTWEAR",
    season: "SZN 10",
    colorway: "DESERT SAND",
    sizes: ["6", "7", "8", "9", "10", "11", "12", "13"],
    inStock: true,
    description: "INJECTED EVA FOAM UNIBODY ARCH SLIDE. SAWTOOTH AGGRESSIVE SOLE TREAD FOR MAXIMUM TRACTION.",
    details: [
      "ONE-PIECE MOLDED INJECTED EVA",
      "ERGONOMIC FOOTBED ARCH RELIEF",
      "DEEP HORIZONTAL TREAD GROOVES",
      "LIGHTWEIGHT WATER RESISTANT"
    ],
    previewSvgType: "slide"
  }
];
