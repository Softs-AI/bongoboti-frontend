/**
 * Bangladesh district → division and head-post-office postcode.
 *
 * Meta's Purchase match quality flags city, region and postcode whenever any of
 * them is missing. Checkout always records a district, and a district fixes its
 * division and a representative postcode — so these three can be completed for
 * every order without asking the customer for anything more. The postcode is
 * the district headquarters' (Sadar / GPO) one: accurate for the town, and the
 * best single value for the district when the customer typed none.
 */

type DistrictGeo = { district: string; division: string; postcode: string };

const DISTRICTS: DistrictGeo[] = [
  // Dhaka
  { district: "Dhaka", division: "Dhaka", postcode: "1000" },
  { district: "Faridpur", division: "Dhaka", postcode: "7800" },
  { district: "Gazipur", division: "Dhaka", postcode: "1700" },
  { district: "Gopalganj", division: "Dhaka", postcode: "8100" },
  { district: "Kishoreganj", division: "Dhaka", postcode: "2300" },
  { district: "Madaripur", division: "Dhaka", postcode: "7900" },
  { district: "Manikganj", division: "Dhaka", postcode: "1800" },
  { district: "Munshiganj", division: "Dhaka", postcode: "1500" },
  { district: "Narayanganj", division: "Dhaka", postcode: "1400" },
  { district: "Narsingdi", division: "Dhaka", postcode: "1600" },
  { district: "Rajbari", division: "Dhaka", postcode: "7700" },
  { district: "Shariatpur", division: "Dhaka", postcode: "8000" },
  { district: "Tangail", division: "Dhaka", postcode: "1900" },
  // Chittagong
  { district: "Chittagong", division: "Chittagong", postcode: "4000" },
  { district: "Bandarban", division: "Chittagong", postcode: "4600" },
  { district: "Brahmanbaria", division: "Chittagong", postcode: "3400" },
  { district: "Chandpur", division: "Chittagong", postcode: "3600" },
  { district: "Comilla", division: "Chittagong", postcode: "3500" },
  { district: "Cox's Bazar", division: "Chittagong", postcode: "4700" },
  { district: "Feni", division: "Chittagong", postcode: "3900" },
  { district: "Khagrachari", division: "Chittagong", postcode: "4400" },
  { district: "Lakshmipur", division: "Chittagong", postcode: "3700" },
  { district: "Noakhali", division: "Chittagong", postcode: "3800" },
  { district: "Rangamati", division: "Chittagong", postcode: "4500" },
  // Khulna
  { district: "Bagerhat", division: "Khulna", postcode: "9300" },
  { district: "Chuadanga", division: "Khulna", postcode: "7200" },
  { district: "Jessore", division: "Khulna", postcode: "7400" },
  { district: "Jhenaidah", division: "Khulna", postcode: "7300" },
  { district: "Khulna", division: "Khulna", postcode: "9000" },
  { district: "Kushtia", division: "Khulna", postcode: "7000" },
  { district: "Magura", division: "Khulna", postcode: "7600" },
  { district: "Meherpur", division: "Khulna", postcode: "7100" },
  { district: "Narail", division: "Khulna", postcode: "7500" },
  { district: "Satkhira", division: "Khulna", postcode: "9400" },
  // Rajshahi
  { district: "Bogura", division: "Rajshahi", postcode: "5800" },
  { district: "Chapainawabganj", division: "Rajshahi", postcode: "6300" },
  { district: "Joypurhat", division: "Rajshahi", postcode: "5900" },
  { district: "Naogaon", division: "Rajshahi", postcode: "6500" },
  { district: "Natore", division: "Rajshahi", postcode: "6400" },
  { district: "Pabna", division: "Rajshahi", postcode: "6600" },
  { district: "Rajshahi", division: "Rajshahi", postcode: "6000" },
  { district: "Sirajganj", division: "Rajshahi", postcode: "6700" },
  // Barisal
  { district: "Barisal", division: "Barisal", postcode: "8200" },
  { district: "Barguna", division: "Barisal", postcode: "8700" },
  { district: "Bhola", division: "Barisal", postcode: "8300" },
  { district: "Jhalokathi", division: "Barisal", postcode: "8400" },
  { district: "Patuakhali", division: "Barisal", postcode: "8600" },
  { district: "Pirojpur", division: "Barisal", postcode: "8500" },
  // Sylhet
  { district: "Habiganj", division: "Sylhet", postcode: "3300" },
  { district: "Moulvibazar", division: "Sylhet", postcode: "3200" },
  { district: "Sunamganj", division: "Sylhet", postcode: "3000" },
  { district: "Sylhet", division: "Sylhet", postcode: "3100" },
  // Rangpur
  { district: "Dinajpur", division: "Rangpur", postcode: "5200" },
  { district: "Gaibandha", division: "Rangpur", postcode: "5700" },
  { district: "Kurigram", division: "Rangpur", postcode: "5600" },
  { district: "Lalmonirhat", division: "Rangpur", postcode: "5500" },
  { district: "Nilphamari", division: "Rangpur", postcode: "5300" },
  { district: "Panchagarh", division: "Rangpur", postcode: "5000" },
  { district: "Rangpur", division: "Rangpur", postcode: "5400" },
  { district: "Thakurgaon", division: "Rangpur", postcode: "5100" },
  // Mymensingh
  { district: "Jamalpur", division: "Mymensingh", postcode: "2000" },
  { district: "Mymensingh", division: "Mymensingh", postcode: "2200" },
  { district: "Netrokona", division: "Mymensingh", postcode: "2400" },
  { district: "Sherpur", division: "Mymensingh", postcode: "2100" },
];

/** Other spellings of a district — the site's own lists, the new official
 * names, and what IP geolocation services answer with. Keys are `key()`-ed. */
const SPELLINGS: Record<string, string> = {
  chattogram: "Chittagong",
  cumilla: "Comilla",
  jashore: "Jessore",
  bogra: "Bogura",
  barishal: "Barisal",
  jhalakati: "Jhalokathi",
  jhalokati: "Jhalokathi",
  chapainababganj: "Chapainawabganj",
  chapai: "Chapainawabganj",
  maulvibazar: "Moulvibazar",
  moulvibazaar: "Moulvibazar",
  netrakona: "Netrokona",
  khagrachhari: "Khagrachari",
  laxmipur: "Lakshmipur",
  narshingdi: "Narsingdi",
  ctg: "Chittagong",
};

/** Areas, thanas and satellite towns. IP lookups and typed addresses often
 * name these instead of the district. ("Nawabganj" is deliberately absent:
 * it is both a Dhaka upazila and short for Chapainawabganj.) */
const AREAS: Record<string, string> = {
  savar: "Dhaka",
  ashulia: "Dhaka",
  keraniganj: "Dhaka",
  dohar: "Dhaka",
  mirpur: "Dhaka",
  pallabi: "Dhaka",
  kafrul: "Dhaka",
  uttara: "Dhaka",
  dhanmondi: "Dhaka",
  gulshan: "Dhaka",
  banani: "Dhaka",
  baridhara: "Dhaka",
  bashundhara: "Dhaka",
  badda: "Dhaka",
  rampura: "Dhaka",
  khilgaon: "Dhaka",
  basabo: "Dhaka",
  malibagh: "Dhaka",
  mugda: "Dhaka",
  motijheel: "Dhaka",
  paltan: "Dhaka",
  shantinagar: "Dhaka",
  jatrabari: "Dhaka",
  demra: "Dhaka",
  mohammadpur: "Dhaka",
  shyamoli: "Dhaka",
  adabor: "Dhaka",
  tejgaon: "Dhaka",
  farmgate: "Dhaka",
  mohakhali: "Dhaka",
  khilkhet: "Dhaka",
  lalbagh: "Dhaka",
  azimpur: "Dhaka",
  hazaribagh: "Dhaka",
  kamrangirchar: "Dhaka",
  wari: "Dhaka",
  sutrapur: "Dhaka",
  shahbag: "Dhaka",
  tongi: "Gazipur",
  fatullah: "Narayanganj",
  siddhirganj: "Narayanganj",
  rupganj: "Narayanganj",
  agrabad: "Chittagong",
  halishahar: "Chittagong",
  pahartali: "Chittagong",
  hathazari: "Chittagong",
};

/** District and area names as customers type them in Bangla. Normalised to
 * NFC at lookup, so either encoding of য়/ড়/ঢ় matches. */
const BANGLA_DISTRICTS: Record<string, string> = {
  ঢাকা: "Dhaka",
  ফরিদপুর: "Faridpur",
  গাজীপুর: "Gazipur",
  গাজিপুর: "Gazipur",
  গোপালগঞ্জ: "Gopalganj",
  কিশোরগঞ্জ: "Kishoreganj",
  মাদারীপুর: "Madaripur",
  মাদারিপুর: "Madaripur",
  মানিকগঞ্জ: "Manikganj",
  মুন্সীগঞ্জ: "Munshiganj",
  মুন্সিগঞ্জ: "Munshiganj",
  নারায়ণগঞ্জ: "Narayanganj",
  নারায়নগঞ্জ: "Narayanganj",
  নরসিংদী: "Narsingdi",
  রাজবাড়ী: "Rajbari",
  শরীয়তপুর: "Shariatpur",
  টাঙ্গাইল: "Tangail",
  চট্টগ্রাম: "Chittagong",
  বান্দরবান: "Bandarban",
  ব্রাহ্মণবাড়িয়া: "Brahmanbaria",
  চাঁদপুর: "Chandpur",
  কুমিল্লা: "Comilla",
  কক্সবাজার: "Cox's Bazar",
  ফেনী: "Feni",
  খাগড়াছড়ি: "Khagrachari",
  লক্ষ্মীপুর: "Lakshmipur",
  নোয়াখালী: "Noakhali",
  রাঙ্গামাটি: "Rangamati",
  রাঙামাটি: "Rangamati",
  বাগেরহাট: "Bagerhat",
  চুয়াডাঙ্গা: "Chuadanga",
  যশোর: "Jessore",
  ঝিনাইদহ: "Jhenaidah",
  খুলনা: "Khulna",
  কুষ্টিয়া: "Kushtia",
  মাগুরা: "Magura",
  মেহেরপুর: "Meherpur",
  নড়াইল: "Narail",
  সাতক্ষীরা: "Satkhira",
  বগুড়া: "Bogura",
  চাঁপাইনবাবগঞ্জ: "Chapainawabganj",
  জয়পুরহাট: "Joypurhat",
  নওগাঁ: "Naogaon",
  নাটোর: "Natore",
  পাবনা: "Pabna",
  রাজশাহী: "Rajshahi",
  সিরাজগঞ্জ: "Sirajganj",
  বরিশাল: "Barisal",
  বরগুনা: "Barguna",
  ভোলা: "Bhola",
  ঝালকাঠি: "Jhalokathi",
  পটুয়াখালী: "Patuakhali",
  পিরোজপুর: "Pirojpur",
  হবিগঞ্জ: "Habiganj",
  মৌলভীবাজার: "Moulvibazar",
  সুনামগঞ্জ: "Sunamganj",
  সিলেট: "Sylhet",
  দিনাজপুর: "Dinajpur",
  গাইবান্ধা: "Gaibandha",
  কুড়িগ্রাম: "Kurigram",
  লালমনিরহাট: "Lalmonirhat",
  নীলফামারী: "Nilphamari",
  পঞ্চগড়: "Panchagarh",
  রংপুর: "Rangpur",
  ঠাকুরগাঁও: "Thakurgaon",
  জামালপুর: "Jamalpur",
  ময়মনসিংহ: "Mymensingh",
  নেত্রকোণা: "Netrokona",
  নেত্রকোনা: "Netrokona",
  শেরপুর: "Sherpur",
};

const BANGLA_AREAS: Record<string, string> = {
  মিরপুর: "Dhaka",
  উত্তরা: "Dhaka",
  ধানমন্ডি: "Dhaka",
  গুলশান: "Dhaka",
  বনানী: "Dhaka",
  বাড্ডা: "Dhaka",
  রামপুরা: "Dhaka",
  খিলগাঁও: "Dhaka",
  মতিঝিল: "Dhaka",
  যাত্রাবাড়ী: "Dhaka",
  মোহাম্মদপুর: "Dhaka",
  সাভার: "Dhaka",
  আশুলিয়া: "Dhaka",
  কেরানীগঞ্জ: "Dhaka",
  টঙ্গী: "Gazipur",
};

const key = (value: string) =>
  value
    .toLowerCase()
    .replace(/\b(district|division|zila|sadar|city|city corporation)\b/g, "")
    .replace(/[\s.,'’"\-_/()]+/g, "");

const BY_KEY = new Map<string, DistrictGeo>(
  DISTRICTS.map((entry) => [key(entry.district), entry]),
);

/** The district a free-text place name refers to, or nothing. */
export const findBdDistrict = (
  place: string | undefined | null,
): DistrictGeo | undefined => {
  if (!place) return undefined;
  const k = key(place);
  if (!k) return undefined;
  const direct = BY_KEY.get(k);
  if (direct) return direct;
  const bangla = place.trim().normalize("NFC");
  const alias =
    SPELLINGS[k] ??
    AREAS[k] ??
    BANGLA_DISTRICTS[bangla] ??
    BANGLA_AREAS[bangla];
  return alias ? BY_KEY.get(key(alias)) : undefined;
};

type Needle = { text: string; district: string; isArea: boolean };

/** Every name to look for in an address, built once. */
const NEEDLES: Needle[] = (() => {
  const needles: Needle[] = [];
  const add = (
    names: Record<string, string>,
    isArea: boolean,
    normalize = (v: string) => v,
  ) => {
    for (const [name, district] of Object.entries(names)) {
      needles.push({ text: normalize(name), district, isArea });
    }
  };

  for (const entry of DISTRICTS) {
    // "cox's bazar" is typed both as "coxs bazar" and "coxsbazar".
    const spaced = entry.district.toLowerCase().replace(/['’]/g, "");
    needles.push({ text: spaced, district: entry.district, isArea: false });
    const squashed = key(entry.district);
    if (squashed !== spaced) {
      needles.push({ text: squashed, district: entry.district, isArea: false });
    }
  }
  add(SPELLINGS, false);
  add(AREAS, true);
  add(BANGLA_DISTRICTS, false, (v) => v.normalize("NFC"));
  add(BANGLA_AREAS, true, (v) => v.normalize("NFC"));
  return needles;
})();

const BANGLA_DIGITS = /[০-৯]/g;
const toAsciiDigits = (value: string) =>
  value.replace(BANGLA_DIGITS, (d) => String(d.charCodeAt(0) - 0x09e6));

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The district a free-text delivery address is in, and its postcode when one
 * is written right after the district ("Mirpur 10, Dhaka").
 *
 * Checkout only asks for an address, so this is the only location most orders
 * carry. Bangladeshi addresses run from house to district, so when several
 * names appear ("Sherpur, Bogura") the last district named wins; area names
 * (Mirpur, Uttara, Tongi…) are used only when no district is named at all.
 */
export const findBdDistrictInText = (
  text: string | undefined | null,
): { district: DistrictGeo; postcode?: string } | undefined => {
  if (!text) return undefined;
  const normalized = toAsciiDigits(text.normalize("NFC"))
    .toLowerCase()
    .replace(/['’`]/g, "");

  let best: { needle: Needle; index: number; end: number } | undefined;

  for (const needle of NEEDLES) {
    const isLatin = /^[a-z0-9 ]+$/.test(needle.text);
    let index = -1;
    let end = -1;

    if (isLatin) {
      const re = new RegExp(
        `(^|[^a-z])${escapeRegExp(needle.text)}(?=[^a-z]|$)`,
        "g",
      );
      let match: RegExpExecArray | null;
      while ((match = re.exec(normalized))) {
        index = match.index + match[1].length;
        end = index + needle.text.length;
      }
    } else {
      index = normalized.lastIndexOf(needle.text);
      end = index + needle.text.length;
    }
    if (index < 0) continue;

    const better =
      !best ||
      (best.needle.isArea && !needle.isArea) ||
      (best.needle.isArea === needle.isArea && index > best.index);
    if (better) best = { needle, index, end };
  }

  if (!best) return undefined;
  const district = BY_KEY.get(key(best.needle.district));
  if (!district) return undefined;

  // "Dhaka", "Dhaka 1216", "ঢাকা ১২১৬" — a 4-digit code right after the
  // district. A number anywhere else could be a house or road number.
  const postcode = /^[\s,\-–:]*([1-9]\d{3})(?!\d)/.exec(
    normalized.slice(best.end),
  )?.[1];

  return { district, postcode: best.needle.isArea ? undefined : postcode };
};
