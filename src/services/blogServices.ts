import { BASE_URL } from "@/environment/environment";
import axios from "axios";
import { cache } from "react";

/* Blog API types and server-side fetchers. */

export interface AuthorDetails {
  _id: string;
  name: string;
  /** Profile URL part: /blogs/author/{slug}. Falls back to the id. */
  slug: string;
  imageUrl: string;
  designation: string;
  bio: string;
  expertise: string[];
  credentials: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedInUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
  websiteUrl: string;
  createdAt?: string;
}

export type Author = AuthorDetails;

export interface BlogDescription {
  content: string;
  image: string;
  imageAlt?: string;
  imageCaption?: string;
  _id: string;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogCategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface BlogRelatedProduct {
  _id: string;
  id: string;
  name: string;
  slug: string;
  mainImageUrl: string;
  mainImageAlt?: string;
  price: number;
  discountPrice: number;
  brand?: string;
  size?: string;
  isAvailable?: boolean;
  isPreOrder?: boolean;
  availableQuantity?: number;
  rating?: number;
  reviewCount?: number;
}

export interface SingleBlogDetails {
  _id: string;
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: BlogCategoryRef | null;
  tags: string[];
  created_by?: string;
  brief: string;
  image: string;
  imageAlt?: string;
  authorDetails: AuthorDetails | null;
  reviewedBy?: AuthorDetails | null;
  descriptions: BlogDescription[];
  faqs?: BlogFaq[];
  keyTakeaways?: string[];
  relatedProducts?: BlogRelatedProduct[];
  publishedAt: string;
  contentUpdatedAt: string;
  createdAt: string;
  updatedAt: string;
  readingTime: number;
  wordCount: number;
  views?: number;
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
}

export interface BlogsResponse {
  message: string;
  results: SingleBlogDetails[];
  count: number;
  page: number;
  totalPages: number;
  status: boolean;
}

export interface SingleBlogDetailsResponse {
  message: string;
  result: SingleBlogDetails;
  relatedBlogs: SingleBlogDetails[];
  redirectSlug?: string | null;
  status: boolean;
}

export interface GetBlogsOfAuthorResponse {
  message: string;
  author: Author;
  results: SingleBlogDetails[];
  status: boolean;
  totalCount: number;
  reviewedCount: number;
  totalViews: number;
  page: number;
  totalPages: number;
}

export interface SingleBlogCategory {
  _id: string;
  name: string;
  slug: string;
  count: number;
  brief?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface BlogTag {
  name: string;
  count: number;
}

/* ------------------------------------------------------ server fetchers */

const fetchJson = async <T>(path: string, revalidate = 600): Promise<T | null> => {
  try {
    const res = await fetch(`${BASE_URL}${path}`, { next: { revalidate } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Blog API ${res.status} for ${path}`);
    return (await res.json()) as T;
  } catch (error) {
    // A list that fails to load renders empty; a single post throws (5xx page).
    if (path.startsWith("/blogs/single/")) throw error;
    console.error(error);
    return null;
  }
};

export const getBlogList = (params: {
  page?: string | number;
  size?: number;
  category?: string;
  tag?: string;
  q?: string;
  featured?: boolean;
}) => {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.size) query.set("size", String(params.size));
  if (params.category) query.set("category", params.category);
  if (params.tag) query.set("tag", params.tag);
  if (params.q) query.set("q", params.q);
  if (params.featured) query.set("featured", "true");
  return fetchJson<BlogsResponse>(`/blogs/get-all?${query}`, 600);
};

export const getBlogPost = cache((slug: string) =>
  fetchJson<SingleBlogDetailsResponse>(
    `/blogs/single/${encodeURIComponent(slug)}`,
    600,
  ),
);

export const getBlogAuthor = cache((slug: string, page = 1) =>
  fetchJson<GetBlogsOfAuthorResponse>(
    `/blogs/get-blogs-by-author/${encodeURIComponent(slug)}?page=${page}&size=12`,
    600,
  ),
);

export const getBlogCategories = cache(async () => {
  const data = await fetchJson<{ results: SingleBlogCategory[] }>(
    `/blogs/get-blog-categories`,
    3600,
  );
  return data?.results ?? [];
});

export const getBlogTags = cache(async () => {
  const data = await fetchJson<{ results: BlogTag[] }>(`/blogs/tags`, 3600);
  return data?.results ?? [];
});

/* ------------------------------------------------- client-side (legacy) */

export const getBlogsApi = () => ({
  api() {
    return axios.get<BlogsResponse>(`${BASE_URL}/blogs/get-all`).then(({ data }) => data);
  },
  getKey() {
    return ["getBlogsApi"];
  },
});

export const getSingleBlogDetailsApi = (id: string) => ({
  api() {
    return axios.get<any>(`${BASE_URL}/blogs/single/${id}`).then(({ data }) => data);
  },
  getKey() {
    return [`getSingleBlogDetailsApi`, id];
  },
});
