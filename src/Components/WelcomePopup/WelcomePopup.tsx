"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import Image from "next/image";
import Link from "next/link";
import { useContext, useEffect, useMemo, useState } from "react";
import { IoClose } from "react-icons/io5";

const SESSION_KEY = "welcome_popup_closed";

const WelcomePopup = () => {
  const { banners }: ContextDataType = useContext(LocalDataContext);
  const { popupBanner: offerPopup } = useActiveOffers();
  const [showPopup, setShowPopup] = useState(false);

  const bannerPopup = useMemo(
    () => banners?.find((ban) => ban.bannerType === "popup"),
    [banners],
  );

  // A scheduled offer popup (Settings → Offer Settings) replaces the regular
  // one while it runs. Its close is remembered per version, so saving a new
  // offer shows it again.
  const popupBanner = offerPopup
    ? {
        imageUrl: offerPopup.imageUrl,
        redirectUrl: offerPopup.redirectUrl,
        sessionKey: `offer_popup_closed_${offerPopup.version}`,
      }
    : bannerPopup
      ? {
          imageUrl: bannerPopup.imageUrl,
          redirectUrl: bannerPopup.redirectUrl,
          sessionKey: SESSION_KEY,
        }
      : null;
  const sessionKey = popupBanner?.sessionKey;

  useEffect(() => {
    if (!sessionKey) return;

    // ✅ Check if already closed in this session
    const isClosed = sessionStorage.getItem(sessionKey);
    if (isClosed) return;

    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [sessionKey]);

  const handleClose = () => {
    if (sessionKey) sessionStorage.setItem(sessionKey, "true"); // mark as closed
    setShowPopup(false);
  };

  if (!showPopup || !popupBanner) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="backdrop-blur-xs fixed inset-0 z-[9998] bg-black/60"
        onClick={handleClose}
      />

      {/* Popup Container */}
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div
          className="animate-popupScale relative w-full max-w-[500px] rounded-xl bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            aria-label="Close popup"
            onClick={handleClose}
            className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-1 text-white hover:bg-black"
          >
            <IoClose size={22} />
          </button>

          {/* Clickable Image */}
          <Link href={popupBanner.redirectUrl ?? ""}>
            <Image
              src={generateProductImage(popupBanner.imageUrl ?? "")}
              alt="Popup Banner"
              width={500}
              height={500}
              loading="lazy"
              sizes="(max-width: 768px) 90vw, 500px"
              className="h-auto max-h-[500px] w-full rounded-xl object-contain"
            />
          </Link>
        </div>
      </div>

      {/* Animation */}
      <style jsx>{`
        @keyframes popupScale {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-popupScale {
          animation: popupScale 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default WelcomePopup;