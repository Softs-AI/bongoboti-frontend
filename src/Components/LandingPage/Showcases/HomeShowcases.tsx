import { SERVER_BASE_URL } from "@/environment/environment";
import {
  attributesFor,
  StoreAttribute,
  valuePath,
} from "@/services/attributeServices";
import { withTimeout } from "@/services/serverFetch";
import BridalEdit from "./BridalEdit";
import FabricSwatches, { FabricSwatch } from "./FabricSwatches";
import OccasionPicker, { OccasionChoice } from "./OccasionPicker";
import OrderJourney from "./OrderJourney";
import { ShowcaseSaree } from "./shared";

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
  attribute: string,
  value: string,
): Promise<ShowcaseSaree[]> {
  const list = await getList<ShowcaseSaree>(
    `/products/get-all?${encodeURIComponent(attribute)}=${encodeURIComponent(value)}&size=12&page=1`,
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

const withSarees = (attribute: StoreAttribute) =>
  Promise.all(
    attribute.values.map(async (value) => ({
      value,
      sarees: await getSarees(attribute.slug, value.slug),
    })),
  );

type Loaded = Awaited<ReturnType<typeof withSarees>>;

/** Three sarees each, not yet shown for another value where possible. */
const pickerChoices = (loaded: Loaded): OccasionChoice[] => {
  const shown = new Set<string>();
  const choices: OccasionChoice[] = [];
  loaded.forEach(({ value, sarees: all }) => {
    if (all.length < 3) return;
    const sarees = [
      ...all.filter((s) => !shown.has(s.slug)),
      ...all.filter((s) => shown.has(s.slug)),
    ].slice(0, 3);
    sarees.forEach((s) => shown.add(s.slug));
    choices.push({
      _id: value._id,
      name: value.name,
      brief: value.brief,
      href: "",
      sarees,
    });
  });
  return choices;
};

/**
 * The homepage's showcases below "Top Selling", built from the attributes the
 * admin shows on the home page, in the admin's order. The first one's first
 * value gets the large feature and the rest of its values the picker; the
 * second is shown as close-ups; any further one gets a picker of its own.
 */
const HomeShowcases = async () => {
  const attributes = attributesFor(
    await getList<StoreAttribute>("/attributes"),
    "showOnHome",
  );
  const loaded = await Promise.all(attributes.map(withSarees));

  return (
    <>
      {attributes.map((attribute, index) => {
        const label = attribute.name.toLowerCase();
        const picker = (values: Loaded) => (
          <OccasionPicker
            title={`Shop by ${label}`}
            occasions={pickerChoices(values).map((choice) => ({
              ...choice,
              href: valuePath(
                attribute.slug,
                values.find((v) => v.value._id === choice._id)!.value.slug,
              ),
            }))}
          />
        );

        if (index === 1) {
          return (
            <FabricSwatches
              key={attribute._id}
              title={`Shop by ${label}`}
              fabrics={loaded[index].flatMap(({ value, sarees }) =>
                sarees.length
                  ? {
                      _id: value._id,
                      name: value.name,
                      brief: value.brief,
                      href: valuePath(attribute.slug, value.slug),
                      photo: value.imageUrl || sarees[0].mainImageUrl,
                    }
                  : [],
              )}
            />
          );
        }
        if (index > 1) {
          return <div key={attribute._id}>{picker(loaded[index])}</div>;
        }

        const [first, ...rest] = loaded[index];
        const featured = first && first.sarees.length >= 3 ? first : undefined;
        return (
          <div key={attribute._id}>
            {featured ? (
              <BridalEdit
                title={featured.value.name}
                sarees={featured.sarees}
                text={featured.value.brief}
                href={valuePath(attribute.slug, featured.value.slug)}
              />
            ) : null}
            {picker(featured ? rest : loaded[index])}
          </div>
        );
      })}
      <OrderJourney />
    </>
  );
};

export default HomeShowcases;
