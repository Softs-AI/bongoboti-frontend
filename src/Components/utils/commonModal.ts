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

// Reusable button styles
const confirmBtnClass =
  "bg-blue-600 text-white font-semibold px-4 py-2 rounded hover:bg-blue-700 focus:ring-2 focus:ring-blue-400";
const cancelBtnClass =
  "bg-gray-300 text-gray-800 font-semibold px-4 py-2 rounded hover:bg-gray-400";
const deleteBtnClass =
  "bg-red-600 text-white font-semibold px-4 py-2 rounded hover:bg-red-700 focus:ring-2 focus:ring-red-400";
const denyBtnClass =
  "bg-green-600 text-white font-semibold px-4 py-2 rounded hover:bg-green-700 focus:ring-2 focus:ring-green-400";

// 1. Delete Modal
export const deleteModal = async (type: string, handleDelete: () => void) => {
  const Swal = await getSwal();
  Swal.fire({
    title: `Are you sure you want to delete item from ${type}?`,
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    customClass: {
      confirmButton: deleteBtnClass,
      cancelButton: cancelBtnClass,
      actions: "flex gap-3 justify-center", // Add gap between buttons
    },
    buttonsStyling: false,
  }).then((result) => {
    if (result.isConfirmed) {
      handleDelete();
    }
  });
};

// 2. Not Logged In Modal
export const notLoggedInModal = async (goToLogin: () => void) => {
  const Swal = await getSwal();
  Swal.fire({
    title: "Sorry, you are not logged in",
    text: "Do you want to log in?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Log in",
    cancelButtonText: "Cancel",
    customClass: {
      confirmButton: confirmBtnClass,
      cancelButton: cancelBtnClass,
      actions: "flex gap-3 justify-center",
    },
    buttonsStyling: false,
  }).then((result) => {
    if (result.isConfirmed) {
      goToLogin();
    }
  });
};

// 3. Minimum Quantity Modal
export const minimumQuantityModal = async () => {
  const Swal = await getSwal();
  Swal.fire({
    icon: "error",
    title: "Minimum quantity should be one",
    confirmButtonText: "OK",
    customClass: {
      confirmButton: confirmBtnClass,
    },
    buttonsStyling: false,
  });
};

// 4. Maximum Quantity Modal
export const maximumQuantityModal = async () => {
  const Swal = await getSwal();
  Swal.fire({
    icon: "error",
    title: "You cannot add more than five pcs at a time!",
    confirmButtonText: "OK",
    customClass: {
      confirmButton: confirmBtnClass,
    },
    buttonsStyling: false,
  });
};

// 5. Added to Cart Modal
export const addedOnCartModal = async (
  buyMoreClick: () => void,
  goToCartClick: () => void,
) => {
  const Swal = await getSwal();
  Swal.fire({
    title: "Product added to cart successfully",
    showDenyButton: true,
    showCancelButton: true,
    confirmButtonText: "Buy More",
    denyButtonText: "Go To Cart",
    cancelButtonText: "Cancel",
    icon: "success",
    customClass: {
      confirmButton: confirmBtnClass,
      denyButton: denyBtnClass,
      cancelButton: cancelBtnClass,
      actions: "flex gap-3 justify-center", // gap between all buttons
    },
    buttonsStyling: false,
  }).then((result) => {
    if (result.isConfirmed) {
      buyMoreClick();
    } else if (result.isDenied) {
      goToCartClick();
    }
  });
};
