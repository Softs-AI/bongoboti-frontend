"use client";
import SearchSuggestions, {
  SuggestionRow,
} from "@/Components/Shared/SearchSuggestions/SearchSuggestions";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { UserHeaderResponse } from "@/Types/userTypes";
import { getSearchSuggestionsApi } from "@/services/productsServices";
import {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from "@/Components/utils/recentSearches";
import { useQuery } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { redirect, usePathname, useRouter } from "next/navigation";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineHeart, AiOutlineShoppingCart } from "react-icons/ai";
import { BsSearch } from "react-icons/bs";
import { CgProfile } from "react-icons/cg";
import { FaUserCircle } from "react-icons/fa";
import {
  HiOutlineChartBar,
  HiOutlineClipboardList,
  HiOutlineLogout,
  HiOutlineUser,
} from "react-icons/hi";
import { IoMenu } from "react-icons/io5";
import logo from "../../../dummyImages/logo.png";
import BottomBarForMobile from "./BottomBarForMobile";
import Sidebar from "./Sidebar";

const Navbar = ({ accessToken }: { accessToken?: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { localCartItems, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const [showBrandsModal, setShowBrandsModal] = React.useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [showSearchResultModal, setShowSearchResultModal] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  /** Position in the flattened suggestion list; -1 means nothing highlighted. */
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [openFilterSlider, setOpenFilterSlider] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const isActive = (path: string) => pathname === path;

  useEffect(() => {
    const trimmedQuery = searchQuery.trim();

    if (!trimmedQuery) {
      setDebouncedSearchQuery("");
      return;
    }

    // 180ms rather than the old 500ms: this now hits the lightweight
    // suggestions endpoint instead of the unbounded product search.
    const timeoutId = setTimeout(() => {
      setDebouncedSearchQuery(trimmedQuery);
    }, 180);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Recent searches live on the device, so they can only be read after mount.
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (!showSearchResultModal) return;

      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSearchResultModal(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [showSearchResultModal]);

  const { api: suggestionsApi, getKey: suggestionsKey } =
    getSearchSuggestionsApi(debouncedSearchQuery);

  const { data: suggestions, isFetching: isSuggestionsLoading } = useQuery(
    suggestionsKey(),
    suggestionsApi,
    {
      refetchOnWindowFocus: false,
      // Runs for the empty query too, which is what powers the trending list.
      enabled: showSearchResultModal,
      keepPreviousData: true,
      staleTime: 1000 * 60 * 5,
    },
  );

  const trimmedQuery = searchQuery.trim();

  /**
   * One flat, ordered list of everything in the dropdown.
   *
   * Rendering and arrow-key navigation both read from this, so a highlighted
   * index can never point at a different row than the one on screen.
   */
  const suggestionRows: SuggestionRow[] = useMemo(() => {
    const rows: SuggestionRow[] = [];
    const result = suggestions?.result;

    if (!trimmedQuery) {
      recentSearches.forEach((label) =>
        rows.push({
          key: `recent-${label}`,
          kind: "recent",
          label,
          url: ROUTES.SEARCH(encodeURIComponent(label)),
        }),
      );
      (result?.trending ?? []).forEach((term) =>
        rows.push({
          key: `trending-${term.label}`,
          kind: "term",
          label: term.label,
          url: term.url,
          term,
        }),
      );
      return rows;
    }

    (result?.terms ?? []).forEach((term) =>
      rows.push({
        key: `term-${term.type}-${term.label}`,
        kind: "term",
        label: term.label,
        url: term.url,
        term,
      }),
    );
    (result?.products ?? []).forEach((product) =>
      rows.push({
        key: `product-${product._id}`,
        kind: "product",
        label: product.name,
        url: ROUTES.PRODUCTS.VIEW(product.slug),
        product,
      }),
    );

    if (rows.length) {
      rows.push({
        key: "all-results",
        kind: "all",
        label: trimmedQuery,
        url: ROUTES.SEARCH(encodeURIComponent(trimmedQuery)),
      });
    }

    return rows;
  }, [suggestions, trimmedQuery, recentSearches]);

  // A changing result set invalidates whatever was highlighted.
  useEffect(() => {
    setActiveIndex(-1);
  }, [suggestionRows.length, trimmedQuery]);

  const closeSuggestions = () => {
    setShowSearchResultModal(false);
    setActiveIndex(-1);
  };

  /** Dismisses the panel and the on-screen keyboard along with it. */
  const handleCloseSuggestions = () => {
    closeSuggestions();
    searchInputRef.current?.blur();
  };

  /** Runs a full search for `term` and navigates to the results page. */
  const runSearch = (term: string) => {
    const value = term.trim();
    if (!value) return;
    addRecentSearch(value);
    setRecentSearches(getRecentSearches());
    closeSuggestions();
    searchInputRef.current?.blur();
    router.push(ROUTES.SEARCH(encodeURIComponent(value)));
  };

  const handleSelectRow = (row: SuggestionRow) => {
    // Recents and the "see all" row are searches; the rest are destinations.
    if (row.kind === "recent" || row.kind === "all") {
      runSearch(row.label);
      return;
    }

    if (row.term?.type === "popular") {
      runSearch(row.label);
      return;
    }

    addRecentSearch(trimmedQuery || row.label);
    setRecentSearches(getRecentSearches());
    closeSuggestions();
    searchInputRef.current?.blur();
    router.push(row.url);
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Escape") {
      closeSuggestions();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const row = suggestionRows[activeIndex];
      if (row) {
        handleSelectRow(row);
      } else {
        runSearch(searchQuery);
      }
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    if (!suggestionRows.length) return;

    event.preventDefault();
    setShowSearchResultModal(true);
    // Wraps at both ends so the list can be cycled without bottoming out.
    setActiveIndex((prev) => {
      const total = suggestionRows.length;
      if (event.key === "ArrowDown") return prev + 1 >= total ? 0 : prev + 1;
      return prev - 1 < 0 ? total - 1 : prev - 1;
    });
  };

  const handleRemoveRecent = (label: string) => {
    removeRecentSearch(label);
    setRecentSearches(getRecentSearches());
  };

  const handleClearRecents = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  return (
    <>
      <nav className="min-h-[56px] w-full max-w-full overflow-visible bg-white px-3 py-2 sm:px-4 md:px-6 lg:px-20 xl:px-28">
        {/* `relative` here is what the suggestions dropdown anchors to on mobile,
            where the search box itself is far too narrow to read results in. */}
        <div className="relative z-30 flex w-full items-center justify-between gap-2">
          {/* Left side */}
          <div className="flex flex-shrink-0 items-center gap-2 sm:gap-4">
            {/* fixed-size logo container prevents layout shift */}
            <div className="mr-1 h-8 w-24 flex-shrink-0 text-white sm:mr-4 sm:h-10 sm:w-[120px]">
              <Link href={ROUTES.HOME} className="block">
                <Image
                  src={logo}
                  alt="bongoboti"
                  width={120}
                  height={40}
                  priority
                  className="h-8 w-24 object-contain sm:h-[40px] sm:w-[120px]"
                />
              </Link>
            </div>
          </div>

          {/* Middle (Search bar) */}
          <div className="flex min-w-0 flex-1 items-center justify-end gap-2 md:justify-center">
            <div
              ref={searchContainerRef}
              /* No `translate-x-0` here on purpose. Any transform other than
                 `none` makes an element the containing block for absolutely
                 positioned descendants even while it is `position: static`,
                 which would re-trap the suggestions panel inside this narrow
                 box on phones and push it off-screen. The lg-only nudge is
                 fine: by then the panel is meant to anchor to the input. */
              className="static z-30 flex w-full min-w-0 max-w-[260px] items-center rounded-full border border-primary/40 bg-white shadow-sm transition focus-within:border-primary focus-within:shadow-md sm:relative sm:max-w-[300px] md:max-w-[300px] lg:max-w-[360px] lg:translate-x-[45px]"
            >
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search products..."
                className="min-w-0 flex-1 rounded-full border-none bg-transparent px-3 py-2 text-base text-black placeholder:text-slate-400 focus:outline-none sm:px-4 sm:text-base"
                value={searchQuery}
                role="combobox"
                aria-expanded={showSearchResultModal}
                aria-controls="search-suggestions"
                aria-autocomplete="list"
                autoComplete="off"
                onFocus={() => setShowSearchResultModal(true)}
                onKeyDown={handleSearchKeyDown}
                onChange={(e) => {
                  setShowSearchResultModal(true);
                  handleInputChange(e);
                }}
              />
              <button
                aria-label="searchButton"
                name="searchButton"
                className="flex h-9 w-9 flex-shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={searchQuery?.length ? false : true}
                onClick={() => runSearch(searchQuery)}
              >
                <BsSearch className="text-sm" />
              </button>
              {showSearchResultModal ? (
                <SearchSuggestions
                  query={searchQuery}
                  rows={suggestionRows}
                  activeIndex={activeIndex}
                  isLoading={isSuggestionsLoading && !suggestionRows.length}
                  hasRecents={recentSearches.length > 0}
                  onSelect={handleSelectRow}
                  onHoverRow={setActiveIndex}
                  onRemoveRecent={handleRemoveRecent}
                  onClearRecents={handleClearRecents}
                  onClose={handleCloseSuggestions}
                />
              ) : null}
            </div>
            <div className="flex shrink-0 items-center justify-end sm:hidden">
              <button
                onClick={() => setOpenFilterSlider(true)}
                aria-label="menu"
              >
                <IoMenu size={30} />
              </button>
            </div>
          </div>

          {/* Right side */}
          <div className="mt-4 hidden items-center gap-2 md:mt-0 md:flex">
            <Link href={ROUTES.WISHLIST} className="inline-flex">
              <button
                className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-[#8a1538]/25 bg-[#8a1538]/10 text-[#8a1538] transition hover:border-[#8a1538] hover:bg-[#8a1538]/20"
                name="wishlistButton"
                aria-label="wishlistButton"
              >
                <AiOutlineHeart className="text-xl" />
                {userHeaderDetails?.wishlistCount ? (
                  <span className="absolute -right-2 -top-2 min-w-[20px] rounded-full bg-primary px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
                    {userHeaderDetails?.wishlistCount}
                  </span>
                ) : (
                  ""
                )}
              </button>
            </Link>
            <Link href={ROUTES.CART} className="inline-flex">
              <button
                className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-[#8a1538]/25 bg-[#8a1538]/10 text-[#8a1538] transition hover:border-[#8a1538] hover:bg-[#8a1538]/20"
                name="cartButton"
                aria-label="cartButton"
              >
                <AiOutlineShoppingCart className="text-xl" />
                {userHeaderDetails ? (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                    {userHeaderDetails?.cartCount}
                  </span>
                ) : localCartItems?.length ? (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                    {localCartItems?.length}
                  </span>
                ) : (
                  ""
                )}
              </button>
            </Link>

            {userHeaderDetails?.userDetails ? (
              <div
                className="relative"
                onMouseEnter={() => setShowBrandsModal(true)}
                onMouseLeave={() => setShowBrandsModal(false)}
                onClick={() => setShowBrandsModal(true)}
              >
                <button
                  className="flex items-center gap-2 rounded-full border border-[#8a1538]/30 bg-[#8a1538]/10 px-2 py-1.5 text-[#8a1538] transition hover:bg-[#8a1538]/20"
                  aria-label="userButton"
                >
                  {userHeaderDetails?.userDetails?.profilePicture ? (
                    <Image
                      src={
                        userHeaderDetails?.userDetails?.profilePicture?.includes(
                          "https",
                        )
                          ? userHeaderDetails?.userDetails?.profilePicture
                          : (generateProductImage(
                              userHeaderDetails?.userDetails?.profilePicture,
                            ) ?? "")
                      }
                      alt="profile"
                      className="rounded-full border border-white"
                      height={100}
                      width={100}
                      style={{ height: "32px", width: "32px" }}
                    />
                  ) : (
                    <>
                      {userHeaderDetails?.userDetails?.name ? (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-black">
                          {userHeaderDetails?.userDetails?.name.slice(0, 1)}
                        </span>
                      ) : (
                        <FaUserCircle className="text-red-500" />
                      )}
                    </>
                  )}
                  <span className="hidden max-w-[90px] truncate text-xs font-semibold lg:block">
                    {userHeaderDetails?.userDetails?.name || "My Account"}
                  </span>
                </button>
                {showBrandsModal && (
                  <UserMenuDropdown userDetails={userHeaderDetails} />
                )}
              </div>
            ) : (
              <Link href={ROUTES.LOG_IN("")}>
                <button
                  className="flex items-center gap-2 rounded-full border border-[#8a1538]/30 bg-[#8a1538]/10 px-3 py-2 text-[#8a1538] transition hover:bg-[#8a1538]/20"
                  aria-label="logInButton"
                >
                  <CgProfile className="text-xl" />
                  <span className="hidden text-xs font-bold text-[#4b3037] lg:block lg:text-sm">
                    Log In/Sign Up
                  </span>
                </button>
              </Link>
            )}
          </div>
        </div>
      </nav>
      {/* bottom bar */}
      <div className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 md:hidden">
        <BottomBarForMobile />
      </div>
      <Sidebar
        openFilterSlider={openFilterSlider}
        setOpenFilterSlider={setOpenFilterSlider}
      />
    </>
  );
};

export default Navbar;

const UserMenuDropdown = ({
  userDetails,
}: {
  userDetails: UserHeaderResponse;
}) => {
  const name = userDetails?.userDetails?.name ?? "";
  const email = userDetails?.userDetails?.email ?? "";

  return (
    // pt-2 + the negative-space pseudo bridge ensures hover doesn't break when
    // the cursor travels from the trigger button into the dropdown
    <div className="absolute left-0 top-full z-[200] pt-2">
      {/* transparent hover bridge — fills the gap so mouseLeave never fires */}
      <div className="absolute left-0 top-0 h-2 w-full" />

      <div className="w-56 overflow-hidden rounded-xl border border-[#edcfd6] bg-white shadow-xl">
        {/* User info header */}
        {name && (
          <div className="bg-gradient-to-r from-[#f9e7ec] to-[#f3ced7] px-4 py-3">
            <p className="truncate text-sm font-semibold text-gray-900">
              {name}
            </p>
            {email && (
              <p className="truncate text-[11px] text-gray-500">{email}</p>
            )}
          </div>
        )}

        {/* Nav items */}
        <nav className="flex flex-col py-1">
          <Link
            href={ROUTES.DASHBOARD.HOME}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
          >
            <HiOutlineChartBar className="flex-shrink-0 text-base text-[#8a1538]" />
            Dashboard
          </Link>
          <Link
            href={ROUTES.DASHBOARD.ORDERS.HOME}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
          >
            <HiOutlineClipboardList className="flex-shrink-0 text-base text-[#8a1538]" />
            My Orders
          </Link>
          <Link
            href={ROUTES.DASHBOARD.PROFILE}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
          >
            <HiOutlineUser className="flex-shrink-0 text-base text-[#8a1538]" />
            Profile
          </Link>

          <div className="mx-3 my-1 border-t border-dashed border-gray-200" />

          {email ? (
            <button
              className="flex w-full items-center gap-3 px-4 py-2.5 text-xs text-red-500 transition hover:bg-red-50"
              onClick={() => {
                document.cookie = `GMK=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
                signOut();
                redirect(ROUTES.HOME);
              }}
            >
              <HiOutlineLogout className="flex-shrink-0 text-base" />
              Log Out
            </button>
          ) : (
            <Link
              href={ROUTES.LOG_IN("")}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-[#8a1538] transition hover:bg-[#fcf5f7]"
            >
              Log In
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
};
