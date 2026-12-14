import {
  IS_PRODUCTION,
  NEXT_PUBLIC_META_TEST_EVENT_CODE,
} from "@/environment/environment";
import { trackMetaEvent } from "@/utils/metaPixel";
import { findBdDistrictInText } from "@/utils/bdGeo";
import {
  cleanEmail,
  getRememberedEmailHash,
  getRememberedIdentity,
  rememberEmail,
  rememberIdentity,
} from "@/utils/metaEmail";
import {
  collectMetaParams,
  getMetaIdentity,
} from "@/Components/utils/metaIdentity";

const modifiedEventNames = (eventName: string) => {
  const mapping: { [key: string]: string } = {
    add_to_cart: "AddToCart",
    purchase: "Purchase",
    view_content: "ViewContent",
    initiate_checkout: "InitiateCheckout",
    add_payment_info: "AddPaymentInfo",
    add_to_wishlist: "AddToWishlist",
    search: "Search",
    lead: "Lead",
    complete_registration: "CompleteRegistration",
    page_view: "PageView",
    view_cart: "ViewCart",
  };

  return mapping[eventName] || eventName;
};

export const gtmDataLayerDataPass = async (props: { [key: string]: any }) => {
  if (!IS_PRODUCTION) return;

  // `items` must be a list. A caller that passed a single item object used to
  // throw on `.map` below and drop the whole event — Meta, GA4 and CAPI alike.
  if (props?.items && !Array.isArray(props.items)) {
    props = { ...props, items: [props.items] };
  }

  const browserInfo = getBrowserInfo();
  const username = splitName(props?.user_name);
  // Only used for the dataLayer copy and the geo lookup now — Meta's own IP
  // comes from the request itself, server-side.
  const ip_address = await getIPAddress();
  //  const ip_address = await getIPAddress();

  const modifiedEvent = modifiedEventNames(props.event);

  /**
   * Meta needs `event_source_url` on every server event for attribution and
   * delivery optimisation, and no call site passes one — so it is filled in
   * here rather than in each of them. `props.url` still wins when a caller has
   * a more accurate URL than the address bar.
   */
  const eventSourceUrl = props.url || window.location.href;

  /**
   * Ensures fbp/fbc/visitor id exist before the event goes out. Without them
   * Meta falls back to IP and user agent, and reports one IP as many users.
   */
  await collectMetaParams();
  const identity = getMetaIdentity();

  const userInfo = await getUserInfo(ip_address);

  /**
   * City / region / postcode for Meta. The customer's own address (a purchase
   * carries the delivery district, division and zip) is never mixed with the
   * IP guess — a Sylhet order with Dhaka's IP postcode would contradict itself.
   * Whatever is still missing is completed server-side in /api/meta/track,
   * from the district or a server-side IP lookup.
   */
  // Checkout only asks for a free-text address, so the district usually has
  // to be read out of it ("Mirpur 10, Dhaka" → Dhaka, 1216).
  const fromAddress = props.user_district
    ? undefined
    : findBdDistrictInText(props.user_address);
  const district = props.user_district || fromAddress?.district.district;
  const location = district
    ? {
        ct: district,
        st: props.user_division,
        zp: props.user_zip || fromAddress?.postcode,
      }
    : {
        ct: userInfo?.city,
        st: userInfo?.region,
        zp: props.user_zip || userInfo?.postal,
      };
  const asList = (value: unknown) => (value ? [value] : "");

  // An email given now is remembered (hashed) for later events; an event
  // without one reuses it. The server passes an already-hashed value through.
  const email = cleanEmail(props.user_email);
  if (email) rememberEmail(email);
  const emailForMeta = email || getRememberedEmailHash();

  // Same for phone and name: kept when given, reused when a later event (a
  // product view, say) arrives without them.
  if (props.user_phone_number || username.firstName) {
    rememberIdentity({
      phone: props.user_phone_number,
      firstName: username.firstName,
      lastName: username.lastName,
    });
  }
  const remembered = getRememberedIdentity();
  const phoneForMeta = props.user_phone_number || remembered.ph;
  const firstNameForMeta = username.firstName || remembered.fn;
  const lastNameForMeta = username.lastName || remembered.ln;

  const eventId =
    modifiedEvent === "Purchase"
      ? `${modifiedEvent}_${props.order_id}`
      : `${modifiedEvent}_${Date.now()}`;

  const contents =
    props?.items?.map((item: any) => ({
      id: item.item_id,
      quantity: item.item_quantity ?? item.quantity ?? 1,
      item_price: item.price,
    })) || [];

  const contentIds = props?.items?.map((item: any) => item.item_id) || [];
  // const contentNames = props?.items?.map((item: any) => item.name) || [];

  /**
   * 1️⃣ Send Browser Event (Meta Pixel)
   *
   * Shares `eventId` with the server event below — that pairing is what makes
   * Meta count one event instead of two. The pixel arrives with GTM, so this
   * may be queued until the visitor interacts; see `trackMetaEvent`.
   */
  trackMetaEvent(
    modifiedEvent,
    {
      currency: "BDT",
      value: props.value,
      content_type: "product",
      content_ids: contentIds,
      contents: contents,
      order_id: props.order_id,
    },
    eventId,
  );

  /**
   * 2️⃣ Send Server Event (Meta CAPI)
   */
  fetch("/api/meta/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },

    body: JSON.stringify({
      data: [
        {
          event_name: modifiedEvent,
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,

          action_source: "website",

          event_source_url: eventSourceUrl,
          referrer_url: document.referrer || "",

          user_data: {
            em: asList(emailForMeta),
            ph: asList(phoneForMeta),
            fn: asList(firstNameForMeta),
            ln: asList(lastNameForMeta),
            ct: asList(location.ct),
            zp: asList(location.zp),
            country: ["bd"],
            st: asList(location.st),

            external_id: props.user_id ? [props.user_id] : [identity.visitorId],
            client_user_agent: navigator.userAgent,
            client_ip_address: identity.clientIp,

            fbc: identity.fbc,
            fbp: identity.fbp,
          },

          custom_data: {
            currency: "BDT",
            value: props.value,

            content_type: "product",
            content_ids: contentIds,
            contents: contents,

            order_id: props.order_id,
          },

          opt_out: false,
          data_processing_options: [],
          data_processing_options_country: 0,
          data_processing_options_state: 0,
        },
      ],

      test_event_code: NEXT_PUBLIC_META_TEST_EVENT_CODE,
    }),
  })
    .then((res) => res.json())
    .then((res) => console.log("Meta CAPI Response:", res))
    .catch((err) => console.log(err));

  if (modifiedEvent === "Purchase") {
    fetch("/api/meta/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },

      body: JSON.stringify({
        data: [
          {
            event_name: "Purchase_Server",
            event_time: Math.floor(Date.now() / 1000),
            event_id: eventId,

            action_source: "website",

            event_source_url: eventSourceUrl,
            referrer_url: document.referrer || "",

            user_data: {
              // Never an invented address: "<firstname>@gmail.com" was sent
              // here before, which matches strangers or no one.
              em: asList(emailForMeta),
              ph: asList(phoneForMeta),
              fn: asList(firstNameForMeta),
              ln: asList(lastNameForMeta),
              ct: asList(location.ct),
              st: asList(location.st),
              zp: asList(location.zp),
              country: ["bd"],

              external_id: props.user_id
                ? [props.user_id]
                : [identity.visitorId],
              client_user_agent: navigator.userAgent,
              client_ip_address: identity.clientIp,

              fbc: identity.fbc,
              fbp: identity.fbp,
            },

            custom_data: {
              currency: "BDT",
              value: props.value,

              content_type: "Product",
              content_ids: contentIds,
              contents: contents,

              order_id: props.order_id,

              /* content_name: contentNames,
              fbc: Cookies.get("_fbc") ?? "",
              fbp: Cookies.get("_fbp") ?? "",
              first_party_collection: true,
              external_id: props.user_id
                ? [props.user_id]
                : sessionId
                  ? [sessionId]
                  : "",

              client_ip_address: ip_address ?? "",
              client_user_agent: navigator.userAgent, */
            },

            opt_out: false,
            data_processing_options: [],
            data_processing_options_country: 0,
            data_processing_options_state: 0,
          },
        ],

        test_event_code: NEXT_PUBLIC_META_TEST_EVENT_CODE,
      }),
    })
      .then((res) => res.json())
      .then((res) => console.log("Meta CAPI Response:", res))
      .catch((err) => console.log(err));
  }

  // GA4 reads its ecommerce fields from an `ecommerce` object, not from the
  // top-level `items` the call sites build — which is why the Best sellers
  // report had no item names. Google's recommended pattern: clear the previous
  // event's object first, so one event's items never leak into the next.
  const ecommerce = buildGa4Ecommerce(props);
  if (ecommerce) window.dataLayer?.push({ ecommerce: null });

  // The full street address is only for reading the district above; it stays
  // out of the dataLayer, where any GTM tag could forward it.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { user_address, ...dataLayerProps } = props;

  return window.dataLayer?.push({
    currency: "BDT",
    event: props.event,
    event_id: eventId,
    external_id: props.user_id ? props.user_id : identity.visitorId,
    url: eventSourceUrl,
    user_browser_name: browserInfo?.name,
    user_browser_version: browserInfo?.version,
    user_device_type: browserInfo?.deviceType,
    user_ip_address: ip_address ?? "",
    user_country: "BD",
    user_country_name: "Bangladesh",
    user_first_name: username.firstName ?? "",
    user_last_name: username.lastName ?? "",
    ...dataLayerProps,
    ...(ecommerce ? { ecommerce } : {}),
  });
};

type WishlistProduct = {
  id?: string;
  name?: string;
  price?: number;
  brand?: string;
  slug?: string;
  category?: string;
};

type WishlistUser = {
  _id?: string;
  name?: string;
  mobileNumber?: string;
  email?: string;
  zipCode?: string;
  district?: string;
};

/**
 * AddToWishlist, sent as a Pixel + Conversions API pair through
 * `gtmDataLayerDataPass` (shared `eventID`, so Meta dedupes the two).
 *
 * Call it only once the product is actually saved. Before this existed, the
 * only AddToWishlist events came from a browser-only GTM/Events Manager click
 * rule — pixel with no server twin, which is what dragged Meta's event coverage
 * for this event down to ~38%.
 */
export const trackAddToWishlist = (
  product: WishlistProduct,
  user?: WishlistUser | null,
) =>
  gtmDataLayerDataPass({
    event: "add_to_wishlist",
    value: product.price,
    user_log_in_status: user?.name ? "logged in" : "not logged in",
    user_id: user?._id ?? "",
    user_name: user?.name ?? "",
    user_phone_number: user?.mobileNumber ?? "",
    user_email: user?.email ?? "",
    user_zip: user?.zipCode ?? "",
    user_district: user?.district ?? "",
    items: [
      {
        item_id: product.id,
        item_name: product.name,
        price: product.price,
        item_brand: product.brand,
        slug: product.slug,
        item_category: product.category,
        sku: product.id?.replace(/^[A-Z]+-/, ""),
      },
    ],
  });

/**
 * The GA4 `ecommerce` object for an event that carries products.
 *
 * Call sites name quantity `item_quantity` on some events and leave it off on
 * others; GA4 only counts `quantity`, so it is normalised here (one, when a
 * product view has none). Prices arrive as numbers or numeric strings.
 */
function buildGa4Ecommerce(props: { [key: string]: any }) {
  if (!Array.isArray(props?.items) || !props.items.length) return null;

  const toNumber = (value: unknown) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  };

  const items = props.items.map((item: any, index: number) => ({
    item_id: item?.item_id,
    item_name: item?.item_name,
    item_brand: item?.item_brand,
    item_category: item?.item_category,
    item_variant: item?.item_variant,
    price: toNumber(item?.price),
    quantity: toNumber(item?.quantity ?? item?.item_quantity) ?? 1,
    index,
  }));

  return {
    currency: "BDT",
    value: toNumber(props.value),
    // GA4 deduplicates purchases on this; the call sites name it `order_id`.
    ...(props.order_id ? { transaction_id: props.order_id } : {}),
    items,
  };
}

/** How long a looked-up IP (and the geo derived from it) stays usable. A phone
 * changing tower or network invalidates both, so this is deliberately short. */
const IP_CACHE_TTL_MS = 30 * 60 * 1000;

const readCache = (key: string) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!entry?.at || Date.now() - entry.at > IP_CACHE_TTL_MS) return null;
    return entry.value;
  } catch {
    return null;
  }
};

const writeCache = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify({ at: Date.now(), value }));
  } catch {
    // Storage full or blocked — the lookup just repeats next time.
  }
};

export async function getIPAddress() {
  const cached = readCache("ip_address");
  if (cached) return cached;

  try {
    const response = await fetch("https://api.ipify.org?format=json");
    const data = await response.json();
    writeCache("ip_address", data?.ip);
    return data.ip;
  } catch (error) {
    console.error("Error fetching IP address:", error);
    return null;
  }
}
export async function getUserInfo(ip_address: string) {
  try {
    const cached = readCache("user_info");

    // ✅ Use cache while it is still fresh
    if (cached) {
      return cached;
    }

    // ✅ Fetch full user info
    const response = await fetch(`https://ipapi.co/${ip_address}/json/`);
    const data = await response.json();

    const userInfo = {
      ip: data.ip,
      city: data.city,
      region: data.region,
      country: data.country_code,
      country_name: data.country_name,
      postal: data.postal,
      timezone: data.timezone,
    };

    writeCache("user_info", userInfo);

    return userInfo;
  } catch (error) {
    console.error("Error fetching user info:", error);
    return null;
  }
}

function getBrowserInfo() {
  const userAgent = navigator.userAgent;

  let browserName;
  let browserVersion;
  let deviceType;

  if (userAgent.indexOf("Firefox") > -1) {
    browserName = "Mozilla Firefox";
    //@ts-ignore
    browserVersion = userAgent?.match(/Firefox\/([0-9.]+)/)[1];
  } else if (userAgent.indexOf("Chrome") > -1) {
    browserName = "Google Chrome";
    //@ts-ignore
    browserVersion = userAgent?.match(/Chrome\/([0-9.]+)/)[1];
  } else if (userAgent.indexOf("Safari") > -1) {
    browserName = "Safari";
    //@ts-ignore
    browserVersion = userAgent?.match(/Version\/([0-9.]+)/)[1];
  } else if (
    userAgent.indexOf("MSIE") > -1 ||
    userAgent.indexOf("Trident/") > -1
  ) {
    browserName = "Internet Explorer";
    //@ts-ignore
    browserVersion = userAgent?.match(/(?:MSIE |rv:)(\d+(\.\d+)?)/)[1];
  } else {
    browserName = "Unknown";
    browserVersion = "Unknown";
  }

  if (/Mobile/.test(userAgent)) {
    deviceType = "Mobile";
  } else if (/Tablet/.test(userAgent)) {
    deviceType = "Tablet";
  } else {
    deviceType = "Desktop";
  }

  return {
    name: browserName,
    version: browserVersion,
    deviceType: deviceType,
  };
}

function splitName(name: string) {
  const nameParts = name?.trim()?.split(/\s+/);
  let firstName: any = "";
  let lastName: any = "";

  if (nameParts?.length === 1) {
    // One-word name: send it as the surname too, so Meta still gets a
    // last name to match on.
    firstName = nameParts[0];
    lastName = nameParts[0];
  } else {
    lastName = nameParts?.pop();
    firstName = nameParts?.join(" ");
  }

  return {
    firstName: firstName,
    lastName: lastName,
  };
}
