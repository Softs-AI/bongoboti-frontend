"use client";

import { useState } from "react";
import { FaFacebookF, FaLinkedinIn, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { FiCheck, FiLink, FiShare2 } from "react-icons/fi";

const ShareButtons = ({
  url,
  title,
  compact = false,
}: {
  url: string;
  title: string;
  compact?: boolean;
}) => {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: <FaFacebookF className="h-3.5 w-3.5" />,
    },
    {
      label: "Share on WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      icon: <FaWhatsapp className="h-4 w-4" />,
    },
    {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      icon: <FaXTwitter className="h-3.5 w-3.5" />,
    },
    {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: <FaLinkedinIn className="h-3.5 w-3.5" />,
    },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  const nativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    copy();
  };

  const button =
    "inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#eddadf] bg-white text-gray-600 transition hover:border-[#8a1538] hover:bg-[#8a1538] hover:text-white";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact ? (
        <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Share
        </span>
      ) : null}
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label}
          title={link.label}
          className={button}
        >
          {link.icon}
        </a>
      ))}
      <button type="button" onClick={copy} aria-label="Copy link" title="Copy link" className={button}>
        {copied ? <FiCheck className="h-4 w-4" /> : <FiLink className="h-4 w-4" />}
      </button>
      <button
        type="button"
        onClick={nativeShare}
        aria-label="Share"
        title="Share"
        className={`${button} md:hidden`}
      >
        <FiShare2 className="h-4 w-4" />
      </button>
      {copied ? <span className="text-xs text-emerald-600">Link copied</span> : null}
    </div>
  );
};

export default ShareButtons;
