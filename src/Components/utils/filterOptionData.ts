export interface Option {
  value: string;
  label: string;
  image?: string;
}

/**
 * Occasions for the products-page filter. The values are the occasion names the
 * seed script creates; the product query parameter is `occasion`.
 */
export const occasionsList: Option[] = [
  { value: "", label: "All" },
  { value: "Wedding", label: "Wedding" },
  { value: "Eid", label: "Eid" },
  { value: "Puja", label: "Puja" },
  { value: "Party", label: "Party" },
  { value: "Daily Wear", label: "Daily Wear" },
];

/** Fabrics for the filter; the query parameter is `fabric`. */
export const fabricsList: Option[] = [
  { value: "", label: "All" },
  { value: "Silk", label: "Silk" },
  { value: "Cotton", label: "Cotton" },
  { value: "Katan", label: "Katan" },
  { value: "Muslin", label: "Muslin" },
  { value: "Georgette", label: "Georgette" },
];
