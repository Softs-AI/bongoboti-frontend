import { SERVER_BASE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { withTimeout } from "@/services/serverFetch";
import BridalEdit from "./BridalEdit";
import FabricSwatches, { FabricSwatch } from "./FabricSwatches";
import OccasionPicker, { OccasionChoice } from "./OccasionPicker";
import OrderJourney from "./OrderJourney";
import { ShowcaseSaree } from "./shared";

/** The occasion that has a section of its own. */
const BRIDAL = "wedding";

/** Leads "For the bride" while it is among the wedding sarees. */
const BRIDAL_LEAD = "peach-gold-katan-saree-with-red-border";

/** Photos that show a fabric best, and where in them the cloth is. A fabric
 * without one of these uses its first saree. */
const CLOSE_UPS: Record<string, string> = {
  "yellow-holud-banarasi-saree": "66% 88%",
  "blue-check-handloom-cotton-saree": "78% 58%",
  "peach-gold-katan-saree-with-red-border": "54% 98%",
  "red-sheer-muslin-saree": "40% 100%",
  "rust-orange-half-silk-saree-with-golden-anchal": "52% 60%",
  "white-black-star-georgette-saree": "42% 88%",
  "cream-leaf-print-linen-saree": "66% 100%",
  "mustard-khadi-cotton-saree-with-red-border": "42% 84%",
  "mint-zari-tissue-saree": "62% 74%",
  "pink-yellow-tie-dye-chiffon-saree": "72% 84%",
};

/** An empty list on any failure: its section then does not show. */
async function getList<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}${path}`,
      withTimeout({ next: { revalidate: 300 } }),
    );
    if (!res.ok) return [];
    return (await res.json())?.results ?? [];
  } catch {
    return [];
  }
}

async function getSarees(
  filter: "occasion" | "fabric",
  name: string,
): Promise<ShowcaseSaree[]> {
  const list = await getList<ShowcaseSaree>(
    `/products/get-all?${filter}=${encodeURIComponent(name)}&size=12&page=1`,
  );
  return list
    .filter((p) => p?.slug && p.mainImageUrl)
    .map(({ _id, slug, name, mainImageUrl, price, discountPrice }) => ({
      _id,
      slug,
      name,
      mainImageUrl,
      price,
      discountPrice,
    }));
}

/**
 * The homepage's showcases below "Top Selling". Everything in them comes from
 * the admin's products, occasions and fabrics.
 */
const HomeShowcases = async () => {
  const [occasions, fabrics] = await Promise.all([
    getList<SingleCategory & { brief?: string }>("/occasions/get-all"),
    getList<SingleCategory & { brief?: string }>("/fabrics/get-all"),
  ]);
  const [forOccasions, forFabrics] = await Promise.all([
    Promise.all(occasions.map((o) => getSarees("occasion", o.name))),
    Promise.all(fabrics.map((f) => getSarees("fabric", f.name))),
  ]);

  const bridalIndex = occasions.findIndex(
    (o) => o.name.trim().toLowerCase() === BRIDAL,
  );
  const bridal = [...(forOccasions[bridalIndex] ?? [])].sort(
    (a, b) => Number(b.slug === BRIDAL_LEAD) - Number(a.slug === BRIDAL_LEAD),
  );

  // Three sarees each, not yet shown for another occasion where possible.
  const shown = new Set<string>();
  const choices: OccasionChoice[] = [];
  occasions.forEach((occasion, index) => {
    const all = forOccasions[index];
    if (index === bridalIndex || all.length < 3) return;
    const sarees = [
      ...all.filter((s) => !shown.has(s.slug)),
      ...all.filter((s) => shown.has(s.slug)),
    ].slice(0, 3);
    sarees.forEach((s) => shown.add(s.slug));
    choices.push({
      _id: occasion._id,
      name: occasion.name.trim(),
      brief: occasion.brief,
      sarees,
    });
  });

  const swatches: FabricSwatch[] = [];
  fabrics.forEach((fabric, index) => {
    const saree =
      forFabrics[index].find((s) => CLOSE_UPS[s.slug]) ?? forFabrics[index][0];
    if (!saree) return;
    swatches.push({
      _id: fabric._id,
      name: fabric.name.trim(),
      brief: fabric.brief,
      photo: saree.mainImageUrl,
      focus: CLOSE_UPS[saree.slug],
    });
  });

  return (
    <>
      <BridalEdit
        sarees={bridal}
        text={occasions[bridalIndex]?.brief}
        href={ROUTES.PRODUCTS.OCCASION(
          encodeURIComponent(occasions[bridalIndex]?.name ?? ""),
        )}
      />
      <OccasionPicker occasions={choices} />
      <FabricSwatches fabrics={swatches} />
      <OrderJourney />
    </>
  );
};

export default HomeShowcases;
