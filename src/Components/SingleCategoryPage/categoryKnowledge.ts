// ─── Category Knowledge Base ──────────────────────────────────────────────────
// Each entry is a canonical knowledge block for a saree category (weave or
// fabric). Used by CategorySEOContent.tsx for server-rendered content.
//
// Field names are kept from the original shared type so the page component and
// its callers did not need to change. How they read for sarees:
//   whyKorean          → why this weave / fabric is special
//   routinePlacement   → when and how it is usually worn
//   commonIngredients  → fabric, weave and motif details
//   occasionRecs       → recommendations by occasion

export interface IngredientInfo {
  name: string;
  benefit: string;
}

export interface OccasionRec {
  occasion: string;
  recommendation: string;
}

export interface CategoryKnowledge {
  displayName: string;
  tagline: string;
  emoji: string;
  whatIs: string;
  whyKorean: string;
  routinePlacement: string;
  whoShouldUse: string;
  benefits: string[];
  commonIngredients: IngredientInfo[];
  buyingGuide: string[];
  commonMistakes: string[];
  quickFacts: { label: string; value: string }[];
  occasionRecs: OccasionRec[];
  relatedSlugs: string[];
  faqs: { q: string; a: string }[];
}

// ─── Slug normalizer ──────────────────────────────────────────────────────────

const SLUG_MAP: Record<string, string> = {
  jamdani: "jamdani",
  "jamdani-saree": "jamdani",
  "dhakai-jamdani": "jamdani",
  dhakai: "jamdani",
  "dhakai-saree": "jamdani",
  tangail: "tangail",
  "tangail-saree": "tangail",
  "tangail-tant": "tangail",
  benarasi: "benarasi",
  banarasi: "benarasi",
  "benarasi-saree": "benarasi",
  "banarasi-saree": "benarasi",
  katan: "katan",
  "katan-saree": "katan",
  silk: "silk",
  "silk-saree": "silk",
  cotton: "cotton",
  "cotton-saree": "cotton",
};

export function resolveSlug(slug: string): string {
  const key = slug.toLowerCase().trim();
  return SLUG_MAP[key] ?? "generic";
}

// ─── Shared guidance ──────────────────────────────────────────────────────────

const COLOUR_NOTE =
  "Colours can look slightly different on different screens, so check the product photos and description before ordering.";

const CARE_MISTAKES = [
  "Wringing or scrubbing the saree when washing — gently press instead.",
  "Drying in strong direct sunlight, which can fade colours and weaken threads.",
  "Storing the saree damp or next to perfume and moth balls without a cloth barrier.",
  "Leaving the saree folded along the same lines for years — refold it every few months.",
];

// ─── Knowledge entries ────────────────────────────────────────────────────────

export const CATEGORY_KNOWLEDGE: Record<string, CategoryKnowledge> = {
  // ── Dhakai Jamdani ──────────────────────────────────────────────────────────
  jamdani: {
    displayName: "Dhakai Jamdani Saree",
    tagline: "Fine muslin woven with floating motifs, from the looms around Dhaka.",
    emoji: "🪡",
    whatIs:
      "Dhakai Jamdani is a hand-woven saree made in the Dhaka region of Bangladesh. Its fine, light cotton muslin ground is decorated with motifs woven directly into the cloth with a supplementary weft, so the pattern appears to float on the surface. The craft is inscribed on UNESCO's list of Intangible Cultural Heritage.",
    whyKorean:
      "Every motif is woven by hand, often on a single loom by two weavers working together, which is why a Jamdani can take days or weeks to finish. The result is a saree that is airy, elegant and unmistakably Bengali.",
    routinePlacement:
      "Jamdani is worn for weddings, festivals such as Eid and Pohela Boishakh, family gatherings and elegant evening events. Lighter, plainer Jamdani also works well for office and daytime wear.",
    whoShouldUse:
      "Anyone who values fine handloom craftsmanship and wants a light, graceful saree that is comfortable in Bangladesh's warm climate",
    benefits: [
      "Light, breathable muslin that is comfortable in the heat",
      "Hand-woven motifs that make every piece unique",
      "Elegant drape suitable for festive and formal occasions",
      "Wide range of colours and motif styles, from subtle to bold",
      "A traditional piece that can be passed down and re-worn",
    ],
    commonIngredients: [
      { name: "Cotton muslin", benefit: "Fine, airy base cloth that drapes softly" },
      { name: "Supplementary weft motifs", benefit: "Patterns woven into the fabric rather than printed or embroidered" },
      { name: "Floral and geometric motifs", benefit: "Traditional designs such as panna hazar, butidar and terchha" },
      { name: "Zari or coloured thread work", benefit: "Adds sparkle or contrast to the motifs and border" },
    ],
    buyingGuide: [
      "Look at the back of the saree: in genuine Jamdani the motifs are woven in, not stitched or printed on.",
      "Choose lighter pastel and plain-ground sarees for daytime, and richer colours and denser motifs for weddings and festivals.",
      "Check the product page for fabric, length and whether a blouse piece is included.",
      "Compare the density of motifs — more motifs generally mean more weaving time and a higher price.",
      COLOUR_NOTE,
    ],
    commonMistakes: [
      "Choosing by photo alone without reading the fabric and weave details.",
      ...CARE_MISTAKES,
    ],
    quickFacts: [
      { label: "Origin", value: "Dhaka region, Bangladesh" },
      { label: "Base fabric", value: "Fine cotton muslin (some pieces blend silk or zari)" },
      { label: "Weaving", value: "Hand-woven with supplementary weft motifs" },
      { label: "Heritage", value: "Inscribed on UNESCO's Intangible Cultural Heritage list" },
      { label: "Best for", value: "Weddings, Eid, Pohela Boishakh and elegant daily wear" },
      { label: "Care", value: "Dry-clean or gentle hand wash in cold water; dry in shade" },
    ],
    occasionRecs: [
      { occasion: "Wedding", recommendation: "Pick a richer colour with dense motifs and zari accents." },
      { occasion: "Eid", recommendation: "Choose festive shades such as deep green, maroon or royal blue with a contrasting border." },
      { occasion: "Daily Wear", recommendation: "Lighter, plainer-ground Jamdani in soft colours is easy to wear and carry." },
      { occasion: "Party", recommendation: "A bold-colour Jamdani with a statement border pairs well with a simple blouse." },
    ],
    relatedSlugs: ["tangail", "benarasi", "cotton", "silk"],
    faqs: [
      { q: "What is a Dhakai Jamdani saree?", a: "A Dhakai Jamdani is a hand-woven muslin saree from the Dhaka region with motifs woven directly into the fabric. It is one of Bangladesh's best-known traditional textiles." },
      { q: "How can I tell a genuine Jamdani?", a: "Look at the reverse side. In a genuine Jamdani the motifs are woven in and the back looks neat, without printed or stitched-on patterns. If you want help checking a piece, contact our support team." },
      { q: "How should I care for a Jamdani saree?", a: "Dry-clean or gently hand wash in cold water with a mild detergent, without wringing. Dry in the shade and store folded in a soft cotton or muslin cloth." },
    ],
  },

  // ── Tangail ─────────────────────────────────────────────────────────────────
  tangail: {
    displayName: "Tangail Saree",
    tagline: "Soft handloom cotton and silk with bold borders from Tangail.",
    emoji: "🧵",
    whatIs:
      "Tangail sarees are handloom sarees from the Tangail district of Bangladesh, known for soft cotton and cotton-silk fabrics, vivid colours and decorative borders and woven motifs. They are among the most popular everyday and festive sarees in the country.",
    whyKorean:
      "Tangail weavers are known for colourful, comfortable sarees with bold borders and woven motifs at a more accessible price than many other handloom sarees, which makes them a popular choice for both daily wear and celebrations.",
    routinePlacement:
      "Tangail sarees are worn every day, to the office, to family events, and for festivals such as Puja and Eid. Cotton-silk and silk Tangail pieces are also chosen for smaller weddings and parties.",
    whoShouldUse:
      "Anyone looking for a comfortable, colourful handloom saree for regular wear or for festive occasions on a sensible budget",
    benefits: [
      "Soft, breathable cotton that is comfortable all day",
      "Bright colours and decorative borders and motifs",
      "Easy to drape and carry",
      "Good value compared with heavier handloom sarees",
      "Suitable for both daily wear and festivals",
    ],
    commonIngredients: [
      { name: "Cotton", benefit: "Soft and breathable for Bangladesh's climate" },
      { name: "Cotton-silk blend", benefit: "A slightly richer finish for festive wear" },
      { name: "Woven borders and motifs", benefit: "Decorative detail woven into the cloth" },
      { name: "Block or woven buti", benefit: "Small repeated motifs across the body of the saree" },
    ],
    buyingGuide: [
      "Check whether the saree is pure cotton, cotton-silk or silk on the product page.",
      "Choose cotton Tangail for everyday wear and cotton-silk or silk for festivals.",
      "Look at the border width and motif style to match your occasion.",
      "Confirm length and whether a blouse piece is included.",
      COLOUR_NOTE,
    ],
    commonMistakes: [
      "Washing a bright new saree with other clothes the first time — wash it separately.",
      ...CARE_MISTAKES,
    ],
    quickFacts: [
      { label: "Origin", value: "Tangail district, Bangladesh" },
      { label: "Fabrics", value: "Cotton, cotton-silk and silk" },
      { label: "Weaving", value: "Handloom" },
      { label: "Best for", value: "Daily wear, Puja, Eid and family events" },
      { label: "Care", value: "Gentle hand wash in cold water; dry in shade" },
    ],
    occasionRecs: [
      { occasion: "Daily Wear", recommendation: "Soft cotton Tangail in a muted colour is easy to wear all day." },
      { occasion: "Puja", recommendation: "Traditional colours such as red, white or yellow with a woven border suit the occasion." },
      { occasion: "Eid", recommendation: "Cotton-silk Tangail in festive shades gives a richer look without the weight." },
      { occasion: "Party", recommendation: "Choose a bold border and a contrasting blouse for an evening look." },
    ],
    relatedSlugs: ["jamdani", "cotton", "silk", "benarasi"],
    faqs: [
      { q: "What is a Tangail saree?", a: "A Tangail saree is a handloom saree from the Tangail district of Bangladesh, known for soft fabrics, bright colours and decorative borders." },
      { q: "Is a Tangail saree good for daily wear?", a: "Yes. Cotton Tangail sarees are soft and breathable, which makes them a comfortable choice for regular wear in Bangladesh." },
      { q: "How do I wash a Tangail saree?", a: "Hand wash gently in cold water with a mild detergent, wash bright colours separately the first time and dry in the shade." },
    ],
  },

  // ── Benarasi ────────────────────────────────────────────────────────────────
  benarasi: {
    displayName: "Benarasi Saree",
    tagline: "Rich silk brocade with zari work, woven in the tradition of Varanasi.",
    emoji: "✨",
    whatIs:
      "Benarasi sarees come from the weaving tradition of Varanasi (Benaras) in India. They are known for rich silk fabric woven with gold- or silver-toned zari in brocade patterns, and are among the most popular sarees for weddings across Bangladesh and the subcontinent.",
    whyKorean:
      "The dense zari work, heavier fabric and intricate patterns give a Benarasi saree a grand, ceremonial look that few other sarees match, which is why it is a classic choice for brides and wedding guests.",
    routinePlacement:
      "Benarasi sarees are worn for weddings, engagement and reception events, Puja and other formal celebrations.",
    whoShouldUse:
      "Brides, wedding guests and anyone looking for a rich, traditional saree for an important occasion",
    benefits: [
      "Rich, ceremonial look with zari work",
      "Heavier silk with a graceful, structured drape",
      "Timeless patterns that do not go out of style",
      "A saree that can be re-worn for many occasions",
      "A wide range of bridal and festive colours",
    ],
    commonIngredients: [
      { name: "Silk / katan silk", benefit: "Smooth, lustrous base with a firm drape" },
      { name: "Zari", benefit: "Metallic-toned thread used for brocade patterns and borders" },
      { name: "Brocade patterns", benefit: "Dense floral, paisley and jaal designs woven into the cloth" },
      { name: "Contrasting border and pallu", benefit: "Heavier decoration at the edges and the end piece" },
    ],
    buyingGuide: [
      "Check the fabric on the product page — katan silk, silk blends and georgette versions differ in weight and price.",
      "For weddings, choose deeper colours such as red, maroon, green or royal blue with fuller zari work.",
      "Look at the weight and length details so the saree suits how you plan to drape it.",
      "Ask whether a blouse piece is included.",
      COLOUR_NOTE,
    ],
    commonMistakes: [
      "Folding a zari saree in plastic — use a soft cotton or muslin cloth instead.",
      "Ironing directly on zari — iron on the reverse side at a low heat setting.",
      ...CARE_MISTAKES,
    ],
    quickFacts: [
      { label: "Origin", value: "Varanasi (Benaras), India — tradition" },
      { label: "Fabrics", value: "Silk, katan silk and silk blends" },
      { label: "Decoration", value: "Zari brocade work" },
      { label: "Best for", value: "Weddings, receptions, Puja and formal events" },
      { label: "Care", value: "Dry-clean recommended; store in a soft cloth" },
    ],
    occasionRecs: [
      { occasion: "Wedding", recommendation: "Choose a deep colour with full zari work and a heavy pallu." },
      { occasion: "Puja", recommendation: "Traditional colours with a rich border suit festive worship." },
      { occasion: "Party", recommendation: "A lighter Benarasi georgette or silk blend is easier to carry for an evening." },
      { occasion: "Eid", recommendation: "Select a festive tone with moderate zari for family gatherings." },
    ],
    relatedSlugs: ["silk", "katan", "jamdani", "tangail"],
    faqs: [
      { q: "What is a Benarasi saree?", a: "A Benarasi saree is a silk saree woven in the tradition of Varanasi, decorated with zari brocade patterns. It is a classic wedding and festive saree." },
      { q: "Is a Benarasi saree suitable for a wedding?", a: "Yes. Its rich fabric and zari work make it one of the most popular choices for brides and wedding guests." },
      { q: "How should I store a Benarasi saree?", a: "Fold it in a soft cotton or muslin cloth, keep it away from damp, and refold it along different lines every few months. Dry-cleaning is recommended." },
    ],
  },

  // ── Katan ───────────────────────────────────────────────────────────────────
  katan: {
    displayName: "Katan Saree",
    tagline: "Pure, firm silk with a rich lustre and a lasting drape.",
    emoji: "🎀",
    whatIs:
      "Katan is a type of silk fabric made from twisted silk threads, giving a smooth, lustrous and durable cloth. Katan sarees are often used as the base for Benarasi sarees and other rich silk sarees.",
    whyKorean:
      "Katan has a firm, structured drape and a natural sheen that supports detailed zari and brocade work. It holds its shape well and is valued for its durability.",
    routinePlacement:
      "Katan sarees are chosen for weddings, receptions and formal celebrations, and for cooler months when a heavier saree is comfortable.",
    whoShouldUse:
      "Those who want a rich, long-lasting silk saree for special occasions",
    benefits: [
      "Natural sheen and a rich feel",
      "Firm, graceful drape",
      "Durable when cared for properly",
      "Supports detailed zari and brocade work",
      "Suited to formal and bridal wear",
    ],
    commonIngredients: [
      { name: "Twisted silk yarn", benefit: "Gives katan its strength and smooth finish" },
      { name: "Zari work", benefit: "Common decoration on katan sarees" },
      { name: "Brocade or plain weave", benefit: "Plain katan is simpler, brocade katan is richer" },
    ],
    buyingGuide: [
      "Confirm on the product page that the saree is katan silk, and check for blends.",
      "Pick plain or lightly decorated katan for repeated wear and heavily brocaded katan for weddings.",
      "Katan is warmer than cotton or muslin, so consider the season.",
      "Ask about the blouse piece and length before ordering.",
      COLOUR_NOTE,
    ],
    commonMistakes: [
      "Washing katan at home with harsh detergent — dry-clean or use a mild silk wash.",
      ...CARE_MISTAKES,
    ],
    quickFacts: [
      { label: "Fabric", value: "Twisted silk (katan)" },
      { label: "Feel", value: "Smooth, lustrous and firm" },
      { label: "Best for", value: "Weddings, receptions, formal events" },
      { label: "Care", value: "Dry-clean recommended" },
    ],
    occasionRecs: [
      { occasion: "Wedding", recommendation: "Choose a brocade katan in a deep colour." },
      { occasion: "Party", recommendation: "A plain katan with a subtle border is elegant and easy to wear." },
      { occasion: "Puja", recommendation: "Traditional colours in katan give a rich festive look." },
    ],
    relatedSlugs: ["benarasi", "silk", "jamdani"],
    faqs: [
      { q: "What is a katan saree?", a: "A katan saree is made from twisted silk threads, which gives a smooth, durable and lustrous fabric often used for Benarasi and other rich sarees." },
      { q: "Is katan heavy?", a: "Katan is firmer and heavier than cotton or muslin, but the weight depends on the weave and decoration. The product page lists fabric details." },
      { q: "Can I wash a katan saree at home?", a: "Dry-cleaning is recommended. If you hand wash, use cold water and a mild silk-safe detergent and never wring the fabric." },
    ],
  },

  // ── Silk ────────────────────────────────────────────────────────────────────
  silk: {
    displayName: "Silk Saree",
    tagline: "Smooth, lustrous silk sarees for weddings and celebrations.",
    emoji: "🌸",
    whatIs:
      "A silk saree is woven from silk yarn, giving a smooth, lustrous fabric with a natural sheen. Silk sarees come in many weaves and weights, from light silk blends to heavy brocades.",
    whyKorean:
      "Silk drapes beautifully, takes colour richly and looks elegant in both traditional and modern styles, making it the first choice for many weddings and festive occasions.",
    routinePlacement:
      "Silk sarees are worn for weddings, Eid, Puja, receptions and parties, and are best in cooler weather or air-conditioned venues.",
    whoShouldUse:
      "Anyone looking for a dressy saree for a celebration",
    benefits: [
      "Natural sheen and rich colour",
      "Elegant drape",
      "Suitable for formal and festive occasions",
      "Wide variety of weaves and styles",
    ],
    commonIngredients: [
      { name: "Silk yarn", benefit: "Smooth, lustrous fibre" },
      { name: "Silk blends", benefit: "Lighter weight or more affordable than pure silk" },
      { name: "Zari or embroidery", benefit: "Decoration for festive and bridal pieces" },
    ],
    buyingGuide: [
      "Check whether the saree is pure silk, a blend or art silk on the product page.",
      "Pick heavier silk for weddings and lighter silk for parties and Eid.",
      "Consider the season: silk is warmer than cotton.",
      "Confirm length and blouse piece details.",
      COLOUR_NOTE,
    ],
    commonMistakes: [
      "Using harsh detergent or bleach on silk.",
      ...CARE_MISTAKES,
    ],
    quickFacts: [
      { label: "Fabric", value: "Silk and silk blends" },
      { label: "Best for", value: "Weddings, Eid, Puja, parties" },
      { label: "Care", value: "Dry-clean recommended" },
    ],
    occasionRecs: [
      { occasion: "Wedding", recommendation: "Choose a heavier silk with zari or brocade work." },
      { occasion: "Eid", recommendation: "A festive silk in a bright or jewel tone suits the occasion." },
      { occasion: "Party", recommendation: "A light silk blend is easy to wear for an evening." },
    ],
    relatedSlugs: ["katan", "benarasi", "jamdani", "cotton"],
    faqs: [
      { q: "How can I choose a silk saree?", a: "Start with the occasion, then check the fabric, weight and decoration on the product page. Heavier silks suit weddings, lighter blends suit parties." },
      { q: "Is silk suitable for Bangladesh's weather?", a: "Silk is warmer than cotton, so it is best for cooler months or air-conditioned venues. For hot days, consider cotton or muslin." },
      { q: "How do I care for a silk saree?", a: "Dry-clean, or gently hand wash in cold water with a mild detergent. Dry in the shade and store in a soft cloth." },
    ],
  },

  // ── Cotton ──────────────────────────────────────────────────────────────────
  cotton: {
    displayName: "Cotton Saree",
    tagline: "Soft, breathable cotton sarees for every day.",
    emoji: "🌿",
    whatIs:
      "A cotton saree is woven from cotton yarn, giving a soft, breathable fabric that is comfortable in warm and humid weather. Handloom cotton sarees such as Tangail and Jamdani are popular across Bangladesh.",
    whyKorean:
      "Cotton is light, absorbent and easy to care for, which makes it the most practical saree fabric for Bangladesh's climate.",
    routinePlacement:
      "Cotton sarees are worn every day, to the office, to classes and to family events, and are also popular for Pohela Boishakh and summer celebrations.",
    whoShouldUse:
      "Anyone who wants an easy, comfortable saree for regular wear",
    benefits: [
      "Breathable and comfortable in the heat",
      "Easy to drape and carry",
      "Simple to wash and maintain",
      "Available in many colours and woven styles",
    ],
    commonIngredients: [
      { name: "Cotton yarn", benefit: "Soft, absorbent and breathable" },
      { name: "Handloom weaving", benefit: "Gives texture and individual character" },
      { name: "Woven or printed borders", benefit: "Decoration for daily and festive wear" },
    ],
    buyingGuide: [
      "Choose handloom cotton for a softer feel and a more traditional look.",
      "Check the thread count or fabric weight if the product page lists it.",
      "Wash dark and bright colours separately the first time.",
      "Confirm length and blouse piece details.",
      COLOUR_NOTE,
    ],
    commonMistakes: [
      "Washing a new cotton saree with light-coloured clothes.",
      ...CARE_MISTAKES,
    ],
    quickFacts: [
      { label: "Fabric", value: "Cotton" },
      { label: "Best for", value: "Daily wear, office, summer events" },
      { label: "Care", value: "Gentle hand wash or machine wash on a delicate cycle" },
    ],
    occasionRecs: [
      { occasion: "Daily Wear", recommendation: "Simple handloom cotton in a soft colour is easy and comfortable." },
      { occasion: "Puja", recommendation: "A traditional red-bordered or white cotton saree is a classic choice." },
      { occasion: "Eid", recommendation: "Choose a festive colour with a woven border for a comfortable celebration look." },
    ],
    relatedSlugs: ["tangail", "jamdani", "silk"],
    faqs: [
      { q: "Is a cotton saree good for hot weather?", a: "Yes. Cotton is breathable and absorbent, so it is one of the most comfortable fabrics for Bangladesh's warm, humid weather." },
      { q: "Can a cotton saree be worn to a wedding?", a: "A richly woven or bordered handloom cotton saree can work for smaller or daytime celebrations. For large weddings, many people prefer silk or katan." },
      { q: "How do I wash a cotton saree?", a: "Hand wash or use a gentle cycle in cold water with a mild detergent, wash new colours separately and dry in the shade." },
    ],
  },
};

// ─── Generic fallback for unknown slugs ──────────────────────────────────────

export const GENERIC_KNOWLEDGE: Omit<CategoryKnowledge, "faqs"> = {
  displayName: "Sarees",
  tagline: "Authentic Dhakai, Tangail and Benarasi sarees in Bangladesh.",
  emoji: "🌸",
  whatIs:
    "A saree is a long, unstitched garment draped around the body, and is the traditional dress of Bengali women. Bongoboti offers sarees in silk, cotton, katan, muslin and georgette, in Dhakai Jamdani, Tangail and Benarasi weaves.",
  whyKorean:
    "Each weave has its own character: Jamdani is light and finely woven, Tangail is soft and colourful, and Benarasi is rich with zari. Choosing by weave, fabric and occasion helps you find the right saree.",
  routinePlacement:
    "Sarees are worn for weddings, Eid, Puja, parties and everyday wear. Lighter cotton and muslin suit daily use; silk, katan and Benarasi suit celebrations.",
  whoShouldUse:
    "Anyone shopping for a saree for a wedding, a festival or regular wear",
  benefits: [
    "Authentic Bengali weaves in one place",
    "Fabric, weave and care details on every product page",
    "Options for every occasion and budget",
    "Delivery across Bangladesh",
  ],
  commonIngredients: [
    { name: "Cotton and muslin", benefit: "Light and breathable for daily wear" },
    { name: "Silk and katan", benefit: "Rich and lustrous for celebrations" },
    { name: "Zari work", benefit: "Metallic-toned thread for festive and bridal sarees" },
  ],
  buyingGuide: [
    "Decide the occasion first, then choose the fabric and weave.",
    "Read the fabric, length and blouse piece details on the product page.",
    "Remember that colours can look slightly different on different screens.",
    "Buy from a trusted seller to make sure the saree is authentic.",
  ],
  commonMistakes: CARE_MISTAKES,
  quickFacts: [
    { label: "Weaves", value: "Dhakai Jamdani, Tangail, Benarasi" },
    { label: "Fabrics", value: "Silk, cotton, katan, muslin, georgette" },
    { label: "Delivery", value: "Across Bangladesh, Cash on Delivery available" },
  ],
  occasionRecs: [
    { occasion: "Wedding", recommendation: "Choose silk, katan or Benarasi in rich colours." },
    { occasion: "Eid & Puja", recommendation: "Festive Jamdani or Tangail in traditional or bright colours." },
    { occasion: "Daily Wear", recommendation: "Light cotton or muslin sarees are easy to wear and care for." },
  ],
  relatedSlugs: ["jamdani", "tangail", "benarasi", "katan", "silk", "cotton"],
};

// ─── Main resolver ────────────────────────────────────────────────────────────

export function getCategoryKnowledge(slug: string): CategoryKnowledge | null {
  const canonical = resolveSlug(slug);
  return CATEGORY_KNOWLEDGE[canonical] ?? null;
}
