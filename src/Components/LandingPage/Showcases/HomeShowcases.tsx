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
 * admin shows on the home page, in the admin's order. The first one's first
 * value gets a row of its own and the rest a picker; the second is a wall of
 * photos; any further one gets a picker.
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
        const title = `Shop by ${attribute.name.toLowerCase()}`;

        if (index === 1) {
          return (
            <FabricSwatches
              key={attribute._id}
              title={title}
              fabrics={values.flatMap(({ value, href, sarees }) => {
                const photo = value.imageUrl || sarees[0]?.mainImageUrl;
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

        const featured =
          index === 0 && values[0]?.sarees.length >= 4 ? values[0] : undefined;
        return (
          <Fragment key={attribute._id}>
            {featured ? (
              <BridalEdit
                title={featured.value.name}
                linkLabel={`See ${featured.value.name} sarees`}
                sarees={featured.sarees}
                text={featured.value.brief}
                href={featured.href}
              />
            ) : null}
            <OccasionPicker
              title={title}
              occasions={pickerChoices(values.filter((v) => v !== featured))}
            />
          </Fragment>
        );
      })}
      <OrderJourney photo={all[0]?.mainImageUrl} />
    </>
  );
};

export default HomeShowcases;
