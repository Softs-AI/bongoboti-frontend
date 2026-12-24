"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { LandingOrderableProduct } from "@/Types/landingPageProductType";
import Image from "next/image";
import toast from "react-hot-toast";
import { FiArrowDown, FiCheck, FiPlus, FiTruck } from "react-icons/fi";
import { useLandingCart } from "./LandingCart";

const money = (value: number) => Math.round(value).toLocaleString("en-US");

interface Props {
  products: LandingOrderableProduct[];
  title: string;
}

/**
 * The page's add-on products as cards. "অর্ডারে যোগ করুন" puts a product in
 * the order form (shared state, see LandingCart); pressing it again takes it
 * out. Only products that can be ordered are passed in.
 */
const AddOnShowcase = ({ products, title }: Props) => {
  const { addOnQty, toggleAddOn } = useLandingCart();
  const addedCount = products.filter((p) => addOnQty[p._id]).length;

  return (
    <section className="px-4 py-14 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold leading-snug text-gray-900 md:text-3xl">
            {title}
          </h2>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-gray-500 md:text-base">
            <FiTruck className="h-4 w-4 text-[var(--lp-accent)]" />
            একই অর্ডারে যোগ করুন — ডেলিভারি চার্জ একবারই
          </p>
        </div>

        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:gap-5 lg:grid-cols-4">
          {products.map((product) => {
            const added = Boolean(addOnQty[product._id]);
            const sale = product.discountPrice || product.price;
            const off =
              product.price > sale
                ? Math.round(((product.price - sale) / product.price) * 100)
                : 0;
            return (
              <li
                key={product._id}
                className={`m-0 flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                  added
                    ? "border-[var(--lp-accent)] ring-2 ring-[color-mix(in_srgb,var(--lp-accent)_25%,transparent)]"
                    : "border-gray-200 hover:-translate-y-0.5 hover:shadow-md"
                }`}
              >
                <div className="relative aspect-square bg-[#faf0f2]">
                  {product.mainImageUrl ? (
                    <Image
                      src={generateProductImage(product.mainImageUrl)}
                      alt={product.name}
                      fill
                      sizes="(min-width: 1024px) 240px, 45vw"
                      className="object-contain p-3"
                    />
                  ) : null}
                  {off ? (
                    <span className="absolute left-2 top-2 rounded-full bg-[#850f2c] px-2 py-0.5 text-[10px] font-bold text-white">
                      -{off}%
                    </span>
                  ) : null}
                  {product.isPreOrder ? (
                    <span className="absolute right-2 top-2 rounded-full bg-fuchsia-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      প্রি-অর্ডার
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-3">
                  <p className="line-clamp-2 min-h-[2.5rem] text-xs font-semibold leading-snug text-gray-900 md:text-sm">
                    {product.name}
                  </p>
                  {product.variantLabel ? (
                    <p className="mt-0.5 text-[11px] text-gray-500">{product.variantLabel}</p>
                  ) : null}
                  <p className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold text-[var(--lp-accent)]">
                      ৳{money(sale)}
                    </span>
                    {off ? (
                      <span className="text-[11px] text-gray-400 line-through">
                        ৳{money(product.price)}
                      </span>
                    ) : null}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      toggleAddOn(product._id);
                      toast.success(
                        added ? "অর্ডার থেকে বাদ দেওয়া হয়েছে" : "অর্ডারে যোগ হয়েছে",
                        { id: `addon-${product._id}` },
                      );
                    }}
                    aria-pressed={added}
                    className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition active:scale-[0.98] md:text-sm ${
                      added
                        ? "bg-[color-mix(in_srgb,var(--lp-accent)_10%,white)] text-[var(--lp-accent)] ring-1 ring-[var(--lp-accent)]"
                        : "bg-[var(--lp-accent)] text-white hover:brightness-110"
                    }`}
                  >
                    {added ? (
                      <>
                        <FiCheck className="h-4 w-4" /> যোগ হয়েছে
                      </>
                    ) : (
                      <>
                        <FiPlus className="h-4 w-4" /> অর্ডারে যোগ করুন
                      </>
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {addedCount ? (
          <div className="mt-6 text-center">
            <a
              href="#order-form"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--lp-accent)] px-6 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-12px_var(--lp-accent)] transition hover:brightness-110"
            >
              {addedCount}টি প্রোডাক্ট যোগ হয়েছে — অর্ডার করুন
              <FiArrowDown className="h-4 w-4" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default AddOnShowcase;
