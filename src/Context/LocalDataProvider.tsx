"use client";

import { SingleCartItem } from "@/Types/cartPageTypes";
import { SingleLocalCartItem } from "@/Types/localCartTypes";
import { ShopSettings } from "@/Types/public-types";
import { UserHeaderResponse } from "@/Types/userTypes";
import { SingleWishlistItem } from "@/Types/wishlistTypes";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";
import { readCookie } from "@/services/readCookie";
import {
  getBrandsListApi,
  getCategoryListApi,
  getFabricListApi,
  getOccasionListApi,
  SingleBrand,
  SingleCategory,
} from "@/services/bannerBrandCategoryServices";
import { getCartApi } from "@/services/cartServices";
import { getUserHeaderDetailsApi } from "@/services/userServices";
import { getWishlistApi } from "@/services/wishlistServices";
import { useQuery } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { v4 as uuidv4 } from "uuid";
import Cookies from "js-cookie";
import { getBannersApi, SingleBanner } from "@/services/bannerServices";
import { getNavbarOffersApi } from "@/services/offerServices";
import { LayoutData, UserScopedData } from "@/services/serverQueries";
import { NavbarOffer } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";

export const LocalDataContext = createContext<any>(null);

const LocalDataProvider = ({
  children,
  shopSettings,
  layoutData,
  userData,
}: {
  children: any;
  shopSettings: ShopSettings;
  /** Banners, categories, brands, navbar offers and the occasion and fabric filters, already
   * fetched on the server. Seeded into the queries below so the browser makes no
   * request for them on first paint. */
  layoutData?: LayoutData;
  /** The signed-in visitor's own header summary, wishlist and cart, read on the
   * server with their cookie. `undefined` for a guest, and also when the token
   * was rejected — the queries stay armed so the browser retries and the axios
   * interceptor can sign them out. */
  userData?: UserScopedData;
}) => {
  useEffect(() => {
    if (typeof window !== "undefined") {
      const currentSessionId = Cookies.get("sessionId");
      if (!currentSessionId) {
        Cookies.set("sessionId", uuidv4());
      }
    }
  }, []);

  const contextValue = useLocalDataContext(shopSettings, layoutData, userData);
  return (
    <LocalDataContext.Provider value={contextValue}>
      {children}
    </LocalDataContext.Provider>
  );
};

export default LocalDataProvider;

const useLocalDataContext = (
  shopSettings: ShopSettings,
  layoutData?: LayoutData,
  userData?: UserScopedData,
) => {
  const accessToken = readCookie();
  const [isClientReady, setIsClientReady] = useState(false);
  const [shouldFetchTaxonomyFilters, setShouldFetchTaxonomyFilters] = useState(false);
  const [localCartItems, setLocalCartItems] = useState<SingleLocalCartItem[]>();
  const [localCheckoutItems, setLocalCheckoutItems] = useState<any>();
  const [refreshCounter, setRefreshCounter] = useState<number>(0);
  const [refreshCheckoutCounter, setRefreshCheckoutCounter] =
    useState<number>(0);
  const [userHeaderDetails, setUserHeaderDetails] = useState<
    UserHeaderResponse | undefined
  >(userData?.userHeader);
  const [wishlist, setWishlist] = useState<SingleWishlistItem[] | undefined>(
    userData?.wishlist,
  );
  const [isWishlistLoading, setIsWishlistLoading] =
    useState<boolean>(!userData);
  const [cartItems, setCartItems] = useState<SingleCartItem[] | undefined>(
    userData?.cartItems,
  );
  const [isCartLoading, setIsCartLoading] = useState<boolean>(!userData);

  const updateLocalCartRefreshCounter = useCallback(() => {
    setRefreshCounter((prev) => prev + 1);
  }, []);

  // Inline the update logic here so handleAddToLocalCart has no deps on other callbacks
  const handleAddToLocalCart = useCallback(
    (productData: SingleLocalCartItem) => {
      const loc = localStorage.getItem("cartItems");
      const existingItems: SingleLocalCartItem[] | null = loc
        ? JSON.parse(loc)
        : null;
      if (existingItems) {
        const existingIndex = existingItems.findIndex(
          (item) => item.id === productData.id,
        );
        if (existingIndex !== -1) {
          existingItems[existingIndex].quantity = productData.quantity;
          localStorage.setItem("cartItems", JSON.stringify(existingItems));
        } else {
          localStorage.setItem(
            "cartItems",
            JSON.stringify([...existingItems, productData]),
          );
        }
      } else {
        localStorage.setItem("cartItems", JSON.stringify([productData]));
      }
      setRefreshCounter((prev) => prev + 1);

      // Every guest add-to-cart on the site funnels through here, so one
      // announcement covers all of them.
      notifyCartItemAdded({
        name: productData?.name,
        imageUrl: productData?.mainImageUrl,
        price: productData?.discountPrice,
        quantity: productData?.quantity,
      });
    },
    [],
  );

  const handleDeleteItemFromLocalCart = useCallback((id: string) => {
    const loc = localStorage.getItem("cartItems");
    const existingItems: SingleLocalCartItem[] = loc ? JSON.parse(loc) : [];
    const remaining = existingItems.filter((single) => single.id !== id);
    localStorage.setItem("cartItems", JSON.stringify(remaining));
    setRefreshCounter((prev) => prev + 1);
  }, []);

  const handleUpdateSingleCartItem = useCallback(
    (id: string | number, quantity: number) => {
      const loc = localStorage.getItem("cartItems");
      const existingItems: SingleLocalCartItem[] = loc ? JSON.parse(loc) : [];
      const index = existingItems.findIndex((item) => item.id === id);
      if (index !== -1) {
        existingItems[index].quantity = quantity;
        localStorage.setItem("cartItems", JSON.stringify(existingItems));
        setRefreshCounter((prev) => prev + 1);
      } else {
        console.error(`Item with id ${id} not found in cart.`);
      }
    },
    [],
  );

  const handleAddToLocalCheckout = useCallback((data: any) => {
    if (data.length) {
      localStorage.setItem("checkoutItems", JSON.stringify(data));
      setRefreshCheckoutCounter((prev) => prev + 1);
    }
  }, []);

  const handleClearLocalCart = useCallback(() => {
    localStorage.removeItem("cartItems");
    setRefreshCounter((prev) => prev + 1);
  }, []);

  const handleClearLocalCheckout = useCallback(() => {
    localStorage.removeItem("checkoutItems");
    setRefreshCheckoutCounter((prev) => prev + 1);
  }, []);

  const prefetchTaxonomyFilters = useCallback(() => {
    setShouldFetchTaxonomyFilters(true);
  }, []);

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  // Memoize API factory calls so they're not recreated on every render
  const bannersApiConfig = useMemo(() => getBannersApi(), []);
  const { data: banners, isLoading: isBannersLoading } = useQuery({
    queryKey: bannersApiConfig.getKey(),
    queryFn: bannersApiConfig.api,
    enabled: isClientReady && !layoutData,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 5,
    initialData: layoutData
      ? { message: "", status: true, results: layoutData.banners }
      : undefined,
  });

  const userHeaderApiConfig = useMemo(() => getUserHeaderDetailsApi(), []);
  const { data } = useQuery({
    queryKey: userHeaderApiConfig.getKey(),
    queryFn: userHeaderApiConfig.api,
    enabled: !!accessToken,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 10,
    initialData: userData?.userHeader,
    onSuccess(data) {
      setUserHeaderDetails(data);
    },
  });

  const wishlistApiConfig = useMemo(() => getWishlistApi(), []);
  const { isLoading, refetch: refetchWishlist } = useQuery({
    queryKey: wishlistApiConfig.getKey(),
    queryFn: wishlistApiConfig.api,
    enabled: !!accessToken,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 10,
    initialData: userData
      ? { message: "", status: true, results: userData.wishlist }
      : undefined,
    onSuccess(data) {
      setWishlist(data.results);
      setIsWishlistLoading(false);
    },
  });

  const cartApiConfig = useMemo(() => getCartApi(), []);
  const { data: cart, refetch: refetchCart } = useQuery({
    queryKey: cartApiConfig.getKey(),
    queryFn: cartApiConfig.api,
    enabled: !!accessToken,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 10,
    initialData: userData
      ? { message: "", status: true, results: userData.cartItems }
      : undefined,
    onSuccess(data) {
      setCartItems(data.results);
      setIsCartLoading(false);
    },
  });

  const categoriesApiConfig = useMemo(() => getCategoryListApi(), []);
  const { data: categories, isLoading: isCategoriesLoading } = useQuery({
    queryKey: categoriesApiConfig.getKey(),
    queryFn: categoriesApiConfig.api,
    enabled: isClientReady && !layoutData,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 60,
    initialData: layoutData
      ? { message: "", status: true, results: layoutData.categories as any }
      : undefined,
  });

  const brandsApiConfig = useMemo(() => getBrandsListApi(), []);
  const { data: brands, isLoading: isBrandsLoading } = useQuery({
    queryKey: brandsApiConfig.getKey(),
    queryFn: brandsApiConfig.api,
    enabled: isClientReady && !layoutData,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 60,
    initialData: layoutData
      ? { message: "", status: true, results: layoutData.brands }
      : undefined,
  });

  const navbarOffersApiConfig = useMemo(() => getNavbarOffersApi(), []);
  const { data: navbarOffers, isLoading: isNavbarOffersLoading } = useQuery({
    queryKey: navbarOffersApiConfig.getKey(),
    queryFn: navbarOffersApiConfig.api,
    enabled: isClientReady && !layoutData,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 10,
    initialData: layoutData
      ? { success: true, message: "", results: layoutData.navbarOffers }
      : undefined,
  });

  const occasionsApiConfig = useMemo(() => getOccasionListApi(), []);
  const { data: occasions, isLoading: isOccasionsLoading } = useQuery({
    queryKey: occasionsApiConfig.getKey(),
    queryFn: occasionsApiConfig.api,
    enabled: isClientReady && shouldFetchTaxonomyFilters && !layoutData,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 60,
    initialData: layoutData
      ? { message: "", status: true, results: layoutData.occasions as any }
      : undefined,
  });

  const fabricApiConfig = useMemo(() => getFabricListApi(), []);
  const { data: fabric, isLoading: isFabricLoading } = useQuery({
    queryKey: fabricApiConfig.getKey(),
    queryFn: fabricApiConfig.api,
    enabled: isClientReady && shouldFetchTaxonomyFilters && !layoutData,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 60,
    initialData: layoutData
      ? { message: "", status: true, results: layoutData.fabrics as any }
      : undefined,
  });

  useEffect(() => {
    const loc = localStorage.getItem("cartItems");
    loc && setLocalCartItems(JSON.parse(loc));
  }, [refreshCounter]);

  useEffect(() => {
    const loc = localStorage.getItem("checkoutItems");
    loc && setLocalCheckoutItems(JSON.parse(loc));
  }, [refreshCheckoutCounter]);

  // Memoize the context value so consumers only re-render when their data changes
  return useMemo(
    () => ({
      userHeaderDetails,
      isWishlistLoading,
      wishlist,
      isCartLoading,
      cartItems,
      localCartItems,
      localCheckoutItems,
      handleAddToLocalCart,
      handleUpdateSingleCartItem,
      handleDeleteItemFromLocalCart,
      handleAddToLocalCheckout,
      handleClearLocalCart,
      handleClearLocalCheckout,
      refetchCart,
      updateLocalCartRefreshCounter,
      categories: categories?.results,
      isCategoriesLoading,
      brands: brands?.results,
      isBrandsLoading,
      occasions: occasions?.results,
      isOccasionsLoading,
      fabrics: fabric?.results,
      isFabricsLoading: isFabricLoading,
      banners: banners?.results,
      isBannersLoading,
      navbarOffers: navbarOffers?.results,
      isNavbarOffersLoading,
      prefetchTaxonomyFilters,
      setUserHeaderDetails,
      shopSettings,
    }),
    [
      layoutData,
      userData,
      userHeaderDetails,
      isWishlistLoading,
      wishlist,
      isCartLoading,
      cartItems,
      localCartItems,
      localCheckoutItems,
      handleAddToLocalCart,
      handleUpdateSingleCartItem,
      handleDeleteItemFromLocalCart,
      handleAddToLocalCheckout,
      handleClearLocalCart,
      handleClearLocalCheckout,
      refetchCart,
      updateLocalCartRefreshCounter,
      categories,
      isCategoriesLoading,
      brands,
      isBrandsLoading,
      occasions,
      isOccasionsLoading,
      fabric,
      isFabricLoading,
      banners,
      isBannersLoading,
      navbarOffers,
      isNavbarOffersLoading,
      prefetchTaxonomyFilters,
      setUserHeaderDetails,
      shopSettings,
    ],
  );
};

export interface ContextDataType {
  userHeaderDetails: UserHeaderResponse;
  isWishlistLoading: boolean;
  wishlist: SingleWishlistItem[];
  isCartLoading: boolean;
  cartItems: SingleCartItem[];
  localCartItems: SingleLocalCartItem[];
  localCheckoutItems: any;
  handleAddToLocalCart: (product: SingleLocalCartItem) => void;
  handleUpdateSingleCartItem: (id: number | string, quantity: number) => void;
  handleDeleteItemFromLocalCart: (id: string | number) => void;
  handleAddToLocalCheckout: (data: any) => void;
  handleClearLocalCart: () => void;
  handleClearLocalCheckout: () => void;
  refetchCart: () => void;
  updateLocalCartRefreshCounter: () => void;
  categories: SingleCategory[];
  brands: SingleBrand[];
  isCategoriesLoading: boolean;
  isBrandsLoading: boolean;
  occasions: SingleBrand[];
  isOccasionsLoading: boolean;
  fabrics: SingleBrand[];
  isFabricsLoading: boolean;
  shopSettings: ShopSettings;
  banners: SingleBanner[];
  isBannersLoading: boolean;
  navbarOffers: NavbarOffer[];
  isNavbarOffersLoading: boolean;
  prefetchTaxonomyFilters: () => void;
  setUserHeaderDetails: (data: UserHeaderResponse) => void;
}
