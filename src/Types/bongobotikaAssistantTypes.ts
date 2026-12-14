import type { SingleProductOfList } from "@/Types/productTypes";

/** A product card the Bongobotika assistant shows under its reply. */
export type AssistantProduct = Pick<
  SingleProductOfList,
  | "_id"
  | "id"
  | "slug"
  | "name"
  | "price"
  | "discountPrice"
  | "mainImageUrl"
  | "brand"
  | "productCategory"
  | "isAvailable"
  | "variants"
>;
