import { displayFont } from "@/utils/displayFont";
import type { SweetAlertOptions } from "sweetalert2";

// SweetAlert2 (~45 KB JS + ~30 KB CSS) is loaded on demand — only the first time
// a modal is actually opened — instead of eagerly on every page that renders a
// product card. This keeps it out of the initial (e.g. homepage) bundle, cutting
// first-load JS/CSS and script-evaluation time. The module + its stylesheet are
// fetched once and cached for subsequent calls.
type SwalType = (typeof import("sweetalert2"))["default"];

let swalPromise: Promise<SwalType> | null = null;
const getSwal = (): Promise<SwalType> => {
  if (!swalPromise) {
    swalPromise = Promise.all([
      import("sweetalert2"),
      import("sweetalert2/dist/sweetalert2.min.css"),
    ]).then(([mod]) => mod.default);
  }
  return swalPromise;
};

/* Drawn like the header's icons: burgundy line, one gold thread (`.zari`). */
const icon = (paths: string) =>
  `<svg viewBox="0 0 48 48" width="72" height="72" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const bag = '<path class="body" d="M11 18h26l2.5 25h-31Z"/>';
const zari = '<path class="zari" pathLength="1" d="M9.2 36.5h29.6"/>';
const handle = '<path d="M17.5 23v-8a6.5 6.5 0 0 1 13 0v8"/>';

const ICONS = {
  remove: icon(`${bag}${handle}${zari}<path d="M20 29.5h8"/>`),
  added: icon(`${bag}${handle}${zari}<path d="m19.5 29 3.2 3 5.8-6"/>`),
  quantity: icon(
    '<path class="body" d="M8 16 24 8l16 8-16 8Z"/><path d="m8 24 16 8 16-8"/><path class="zari" pathLength="1" d="m8 32 16 8 16-8"/>',
  ),
  account: icon(
    '<circle class="body" cx="24" cy="15" r="7.5"/><path class="body" d="M9 41c.6-9 6.5-14 15-14s14.4 5 15 14Z"/><path class="zari" pathLength="1" d="M18 28.5c1.3 5.5 6 10 13.5 12.3"/>',
  ),
};

/** The one look every dialog on the site shares (`.shop-dialog` in globals.css). */
const openDialog = async (
  iconName: keyof typeof ICONS,
  options: SweetAlertOptions,
) => {
  const Swal = await getSwal();
  return Swal.fire({
    icon: "info",
    iconHtml: ICONS[iconName],
    width: 420,
    buttonsStyling: false,
    reverseButtons: true,
    showClass: {
      popup: "shop-dialog--in",
      backdrop: "shop-dialog-backdrop--in",
      icon: "",
    },
    hideClass: {
      popup: "shop-dialog--out",
      backdrop: "shop-dialog-backdrop--out",
      icon: "",
    },
    ...options,
    customClass: {
      container: "shop-dialog-backdrop",
      popup: "shop-dialog",
      icon: "shop-dialog__icon",
      title: `shop-dialog__title ${displayFont.className}`,
      htmlContainer: "shop-dialog__text",
      actions: "shop-dialog__actions",
      confirmButton: "shop-dialog__button shop-dialog__button--main",
      denyButton: "shop-dialog__button shop-dialog__button--main",
      cancelButton: "shop-dialog__button",
    },
  } as SweetAlertOptions);
};

// 1. Delete Modal
export const deleteModal = async (
  type: string,
  handleDelete: () => void,
  /** Everything goes, not one item. */
  all = false,
) => {
  const from = type.toLowerCase();
  const result = await openDialog("remove", {
    title: all ? `Empty your ${from}?` : `Remove this from your ${from}?`,
    text: all
      ? `Every item in your ${from} will be removed.`
      : "You can add it again any time from the shop.",
    showCancelButton: true,
    focusCancel: true,
    confirmButtonText: all ? `Empty ${from}` : "Remove",
    cancelButtonText: "Keep it",
  });
  if (result.isConfirmed) handleDelete();
};

// 2. Not Logged In Modal
export const notLoggedInModal = async (goToLogin: () => void) => {
  const result = await openDialog("account", {
    title: "Log in to continue",
    text: "You need an account for this. It only takes a moment.",
    showCancelButton: true,
    confirmButtonText: "Log in",
    cancelButtonText: "Not now",
  });
  if (result.isConfirmed) goToLogin();
};

// 3. Minimum Quantity Modal
export const minimumQuantityModal = async () => {
  await openDialog("quantity", {
    title: "One is the minimum",
    text: "The quantity can't go below 1.",
    confirmButtonText: "OK",
  });
};

// 4. Maximum Quantity Modal
export const maximumQuantityModal = async () => {
  await openDialog("quantity", {
    title: "Five is the maximum",
    text: "You can order up to 5 pieces of a product at a time.",
    confirmButtonText: "OK",
  });
};

// 5. Added to Cart Modal
export const addedOnCartModal = async (
  buyMoreClick: () => void,
  goToCartClick: () => void,
) => {
  const result = await openDialog("added", {
    title: "Added to your cart",
    showDenyButton: true,
    showCloseButton: true,
    confirmButtonText: "Keep shopping",
    denyButtonText: "Go to cart",
    reverseButtons: false,
  });
  if (result.isConfirmed) buyMoreClick();
  else if (result.isDenied) goToCartClick();
};
