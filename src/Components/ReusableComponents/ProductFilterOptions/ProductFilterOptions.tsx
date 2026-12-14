import {
  Option,
  fabricsList,
  occasionsList,
} from "@/Components/utils/filterOptionData";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { SingleBrand } from "@/services/bannerBrandCategoryServices";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useMemo, useState } from "react";
import CustomDropdown from "../CustomDropdown/CustomDropdown";

interface Props {
  pageType: string;
  brandName?: string;
  categoryName?: string;
}

const ProductFilterOptions = ({ pageType, brandName, categoryName }: Props) => {
  const { brands, categories }: ContextDataType = useContext(LocalDataContext);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [brandsList, setBrandsList] = useState<Option[]>();
  const [categoriesList, setCategoriesList] = useState<Option[]>();

  const brand =
    pageType === "brand" ? brandName : searchParams.get("brand") || "";
  const productType = searchParams.get("productType") || "";
  const category =
    pageType === "category" ? categoryName : searchParams.get("category") || "";
  const occasion = searchParams.get("occasion") || "";
  const fabric = searchParams.get("fabric") || "";

  useEffect(() => {
    if (brands) {
      const brandsData = brands.map((single: SingleBrand) => {
        return {
          value: single.slug,
          label: single.name,
        };
      });
      setBrandsList(brandsData);
    }
  }, [brands]);
  useEffect(() => {
    if (categories) {
      const brandsData = categories.map((single: SingleBrand) => {
        return {
          value: single.slug,
          label: single.name,
        };
      });
      setCategoriesList(brandsData);
    }
  }, [categories]);

  const allType = useMemo(
    () => ({
      value: "",
      label: "All",
      image: " ",
    }),
    [],
  );

  const brandsOptions = useMemo(
    () => (brandsList?.length ? [allType, ...brandsList] : []),
    [brandsList, allType],
  );
  const categoriesOptions = useMemo(
    () => (categoriesList?.length ? [allType, ...categoriesList] : []),
    [categoriesList, allType],
  );

  const mainCategoryOptions: Option[] = useMemo(
    () => [
      { value: "", label: "All types" },
    ],
    [],
  );

  const getLabel = (value: string, opts: Option[]) =>
    opts.find((o) => o.value === value)?.label || value;

  type FilterKey =
    | "brand"
    | "productType"
    | "category"
    | "occasion"
    | "fabric";

  const handleFilterChange = (key: FilterKey, value: string) => {
    const next = {
      brand,
      productType,
      category,
      occasion,
      fabric,
      [key]: value,
    } as Record<FilterKey, string>;

    // Lock filters when browsing a dedicated brand/category page
    if (pageType === "brand") next.brand = brandName || "";
    if (pageType === "category") next.category = categoryName || "";

    const params = new URLSearchParams();
    if (next.brand) params.set("brand", next.brand);
    if (next.productType) params.set("productType", next.productType);
    if (next.category) params.set("category", next.category);
    if (next.occasion) params.set("occasion", next.occasion);
    if (next.fabric) params.set("fabric", next.fabric);

    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const clearAll = () => {
    if (pageType === "brand" && brandName) {
      router.push(`/brand/${brandName}`);
      return;
    }
    if (pageType === "category" && categoryName) {
      router.push(`/category/${categoryName}`);
      return;
    }
    router.push(`/products`);
  };

  const hasAnyFilters = Boolean(
    (pageType !== "brand" && brand) ||
      (pageType !== "category" && category) ||
      productType ||
      occasion ||
      fabric,
  );

  return (
    <div className="w-full">
      <div className="rounded-xl border border-[#8a153836] bg-white p-3 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end md:justify-between">
          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
            {/* Product types are not defined for the saree shop yet: show the
                dropdown only once there is more than "All types" to pick. */}
            {mainCategoryOptions.length > 1 ? (
              <div className="w-full md:w-[170px]">
                <p className="mb-1 text-xs font-semibold text-gray-700">
                  Main category
                </p>
                <CustomDropdown
                  options={mainCategoryOptions}
                  selectedValue={productType || ""}
                  onSelect={(value) => handleFilterChange("productType", value)}
                  width="100%"
                  placeholder="Select"
                />
              </div>
            ) : null}

            <div className="w-full md:w-[190px]">
              <p className="mb-1 text-xs font-semibold text-gray-700">Brand</p>
              <CustomDropdown
                options={brandsOptions}
                selectedValue={brand || ""}
                onSelect={(value) => handleFilterChange("brand", value)}
                width="100%"
                placeholder="Select"
              />
            </div>

            <div className="w-full md:w-[190px]">
              <p className="mb-1 text-xs font-semibold text-gray-700">
                Category
              </p>
              <CustomDropdown
                options={categoriesOptions}
                selectedValue={category || ""}
                onSelect={(value) => handleFilterChange("category", value)}
                width="100%"
                placeholder="Select"
              />
            </div>

            <div className="w-full md:w-[170px]">
              <p className="mb-1 text-xs font-semibold text-gray-700">
                Occasion
              </p>
              <CustomDropdown
                options={occasionsList}
                selectedValue={occasion || ""}
                onSelect={(value) => handleFilterChange("occasion", value)}
                width="100%"
                placeholder="Select"
              />
            </div>

            <div className="w-full md:w-[210px]">
              <p className="mb-1 text-xs font-semibold text-gray-700">
                Fabric
              </p>
              <CustomDropdown
                options={fabricsList}
                selectedValue={fabric || ""}
                onSelect={(value) => handleFilterChange("fabric", value)}
                width="100%"
                placeholder="Select"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 md:justify-end">
            <button
              type="button"
              onClick={clearAll}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 md:w-auto"
            >
              Clear all
            </button>
          </div>
        </div>

        {hasAnyFilters && (
          <div className="mt-3 flex flex-wrap gap-2">
            {pageType !== "brand" && brand ? (
              <button
                type="button"
                onClick={() => handleFilterChange("brand", "")}
                className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Brand: {getLabel(brand, brandsOptions)}
                <span className="text-gray-500">×</span>
              </button>
            ) : null}
            {productType ? (
              <button
                type="button"
                onClick={() => handleFilterChange("productType", "")}
                className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Type: {getLabel(productType, mainCategoryOptions)}
                <span className="text-gray-500">×</span>
              </button>
            ) : null}
            {pageType !== "category" && category ? (
              <button
                type="button"
                onClick={() => handleFilterChange("category", "")}
                className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Category: {getLabel(category, categoriesOptions)}
                <span className="text-gray-500">×</span>
              </button>
            ) : null}
            {occasion ? (
              <button
                type="button"
                onClick={() => handleFilterChange("occasion", "")}
                className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Occasion: {occasion}
                <span className="text-gray-500">×</span>
              </button>
            ) : null}
            {fabric ? (
              <button
                type="button"
                onClick={() => handleFilterChange("fabric", "")}
                className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Fabric: {fabric}
                <span className="text-gray-500">×</span>
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductFilterOptions;
