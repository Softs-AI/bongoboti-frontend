export type SuggestionTermType = "brand" | "category" | "attribute" | "popular";

export interface SuggestionTerm {
  type: SuggestionTermType;
  label: string;
  /** Destination for the row — a listing page, or a prefilled search. */
  url: string;
}

export interface SuggestionProduct {
  _id: string;
  slug: string;
  name: string;
  brand: string;
  mainImageUrl: string;
  price: number;
  discountPrice: number;
  isAvailable: boolean;
  /** Ordered ahead of stock; ships when it arrives. */
  isPreOrder?: boolean;
}

export interface SearchSuggestionsResponse {
  status: boolean;
  message: string;
  result: {
    query: string;
    terms: SuggestionTerm[];
    products: SuggestionProduct[];
    /** Only populated for the empty-input state. */
    trending: SuggestionTerm[];
  };
}
