import {
  attributesFor,
  StoreAttribute,
  valuePath,
} from "@/services/attributeServices";
import { Fragment } from "react";
import BridalEdit from "./BridalEdit";
import FabricSwatches from "./FabricSwatches";
import { getList, getSarees } from "./getSarees";
import OccasionPicker, { OccasionChoice } from "./OccasionPicker";
import OrderJourney from "./OrderJourney";

/** Titles for the attributes known today; any other is "Shop by <name>". */
const TITLES: Record<string, string> = {
  occasion: "What is the occasion?",
  fabric: "Know your fabric",
};
const titleOf = ({ slug, name }: StoreAttribute) =>
  TITLES[slug] ?? `Shop by ${name.toLowerCase()}`;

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

const withSarees = (attribute: StoreAttribute) =>
  Promise.all(
    attribute.values.map(async (value) => ({
      value,
      href: valuePath(attribute.slug, value.slug),
      sarees: await getSarees(attribute.slug, value.slug),
    })),
  );

type Loaded = Awaited<ReturnType<typeof withSarees>>;

/** Four sarees each, not yet shown for another value where possible. */
const pickerChoices = (loaded: Loaded): OccasionChoice[] => {
  const shown = new Set<string>();
  const choices: OccasionChoice[] = [];
  loaded.forEach(({ value, href, sarees: all }) => {
    if (all.length < 4) return;
    const sarees = [
      ...all.filter((s) => !shown.has(s.slug)),
      ...all.filter((s) => shown.has(s.slug)),
    ].slice(0, 4);
    sarees.forEach((s) => shown.add(s.slug));
    choices.push({
      _id: value._id,
      name: value.name.trim(),
      brief: value.brief,
      href,
      sarees,
    });
  });
  return choices;
};

/**
 * The homepage's showcases below "Top Selling", built from the attributes the
 * admin shows on the home page, in the admin's order. Fabrics are a wall of
 * photos; every other attribute gets a picker, and wedding sarees a row of
 * their own before it.
 */
const HomeShowcases = async () => {
  const attributes = attributesFor(
    await getList<StoreAttribute>("/attributes"),
    "showOnHome",
  );
  const loaded = await Promise.all(attributes.map(withSarees));
  const all = loaded.flat().flatMap(({ sarees }) => sarees);

  return (
    <>
      {attributes.map((attribute, index) => {
        const values = loaded[index];
        const title = titleOf(attribute);

        if (attribute.slug === "fabric") {
          return (
            <FabricSwatches
              key={attribute._id}
              title={title}
              fabrics={values.flatMap(({ value, href, sarees }) => {
                const saree =
                  sarees.find((s) => FABRIC_SAREES.includes(s.slug)) ??
                  sarees[0];
                const photo = value.imageUrl || saree?.mainImageUrl;
                return photo
                  ? {
                      _id: value._id,
                      name: value.name.trim(),
                      brief: value.brief,
                      href,
                      photo,
                    }
                  : [];
              })}
            />
          );
        }

        const bridal = values.find(
          ({ value, sarees }) => value.slug === BRIDAL && sarees.length >= 4,
        );
        return (
          <Fragment key={attribute._id}>
            {bridal ? (
              <BridalEdit
                title="For the bride"
                linkLabel="See wedding sarees"
                sarees={bridal.sarees}
                text={bridal.value.brief}
                href={bridal.href}
              />
            ) : null}
            <OccasionPicker
              title={title}
              occasions={pickerChoices(values.filter((v) => v !== bridal))}
            />
          </Fragment>
        );
      })}
      <OrderJourney
        photo={
          (all.find((s) => s.slug === JOURNEY_SAREE) ?? all[0])?.mainImageUrl
        }
      />
    </>
  );
};

export default HomeShowcases;
