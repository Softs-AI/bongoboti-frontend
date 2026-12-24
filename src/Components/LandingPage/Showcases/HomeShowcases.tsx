import { ROUTES } from "@/Routes";
import BridalEdit from "./BridalEdit";
import FabricSwatches, { FabricSwatch } from "./FabricSwatches";
import { getList, getSarees } from "./getSarees";
import OccasionPicker, { OccasionChoice } from "./OccasionPicker";
import OrderJourney from "./OrderJourney";

/** The occasion that has a section of its own. */
const BRIDAL = "wedding";

/** Its photo stands beside the steps after ordering. */
const JOURNEY_SAREE = "olive-gold-kanjivaram-saree-with-purple-border";

/** The sarees whose photos show a fabric best. A fabric without one of these
 * uses its first saree. */
const FABRIC_SAREES = [
  "yellow-holud-banarasi-saree",
  "blue-check-handloom-cotton-saree",
  "peach-gold-katan-saree-with-red-border",
  "red-sheer-muslin-saree",
  "rust-orange-half-silk-saree-with-golden-anchal",
  "white-black-star-georgette-saree",
  "cream-leaf-print-linen-saree",
  "mustard-khadi-cotton-saree-with-red-border",
  "mint-zari-tissue-saree",
  "pink-yellow-tie-dye-chiffon-saree",
];

/** The backend's attributes: "occasion", "fabric" and others, with their values. */
interface Attribute {
  slug: string;
  values: { _id: string; name: string; brief?: string; count: number }[];
}

/**
 * The homepage's showcases below "Top Selling". Everything in them comes from
 * the admin's products, occasions and fabrics.
 */
const HomeShowcases = async () => {
  const attributes = await getList<Attribute>("/attributes");
  const valuesOf = (slug: string) =>
    (attributes.find((a) => a.slug === slug)?.values ?? []).filter(
      (value) => value.count > 0,
    );
  const occasions = valuesOf("occasion");
  const fabrics = valuesOf("fabric");
  const [forOccasions, forFabrics] = await Promise.all([
    Promise.all(occasions.map((o) => getSarees("occasion", o.name))),
    Promise.all(fabrics.map((f) => getSarees("fabric", f.name))),
  ]);

  const bridalIndex = occasions.findIndex(
    (o) => o.name.trim().toLowerCase() === BRIDAL,
  );

  // Four sarees each, not yet shown for another occasion where possible.
  const shown = new Set<string>();
  const choices: OccasionChoice[] = [];
  occasions.forEach((occasion, index) => {
    const all = forOccasions[index];
    if (index === bridalIndex || all.length < 4) return;
    const sarees = [
      ...all.filter((s) => !shown.has(s.slug)),
      ...all.filter((s) => shown.has(s.slug)),
    ].slice(0, 4);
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
      forFabrics[index].find((s) => FABRIC_SAREES.includes(s.slug)) ??
      forFabrics[index][0];
    if (!saree) return;
    swatches.push({
      _id: fabric._id,
      name: fabric.name.trim(),
      brief: fabric.brief,
      photo: saree.mainImageUrl,
    });
  });

  return (
    <>
      <BridalEdit
        sarees={forOccasions[bridalIndex] ?? []}
        text={occasions[bridalIndex]?.brief}
        href={ROUTES.PRODUCTS.OCCASION(
          encodeURIComponent(occasions[bridalIndex]?.name ?? ""),
        )}
      />
      <OccasionPicker occasions={choices} />
      <FabricSwatches fabrics={swatches} />
      <OrderJourney
        photo={
          (
            forOccasions.flat().find((s) => s.slug === JOURNEY_SAREE) ??
            forOccasions.flat()[0]
          )?.mainImageUrl
        }
      />
    </>
  );
};

export default HomeShowcases;
