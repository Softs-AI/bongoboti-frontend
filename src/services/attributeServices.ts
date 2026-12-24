import { BASE_URL } from "@/environment/environment";
import axios from "axios";

/** Everything the shop knows about attributes comes from the admin's list. */
export interface StoreValue {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  brief?: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  /** Products that have this value. */
  count: number;
}

export interface StoreAttribute {
  _id: string;
  name: string;
  slug: string;
  showInFilters: boolean;
  showInMenu: boolean;
  showOnHome: boolean;
  values: StoreValue[];
}

/** A product's chosen values, as the product APIs describe them. */
export interface ProductAttribute {
  name: string;
  slug: string;
  values: { _id: string; name: string; slug: string }[];
}

/** "Red, Blue" for one attribute of a product. */
export const valueText = (attribute: ProductAttribute) =>
  attribute.values.map((value) => value.name).join(", ");

export const valuePath = (attribute: string, value: string) =>
  `/shop/${attribute}/${value}`;

/** Attributes under one of the admin's switches, keeping only used values. */
export const attributesFor = (
  attributes: StoreAttribute[] | undefined,
  flag: "showInFilters" | "showInMenu" | "showOnHome",
) =>
  (attributes ?? [])
    .filter((attribute) => attribute[flag])
    .map((a) => ({ ...a, values: a.values.filter((v) => v.count > 0) }))
    .filter((attribute) => attribute.values.length);

export const getAttributeListApi = () => ({
  api() {
    return axios
      .get<{ results: StoreAttribute[] }>(`${BASE_URL}/attributes`)
      .then(({ data }) => data);
  },
  getKey() {
    return ["getAttributeListApi"];
  },
});
