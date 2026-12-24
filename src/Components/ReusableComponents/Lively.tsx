"use client";
import { createElement, type HTMLAttributes, type ReactNode } from "react";

/**
 * A block whose parts arrive as it scrolls into view and whose loops run only
 * while it is seen (see "Lively blocks" in globals.css).
 *
 * `data-wait` holds the parts back. It is set here rather than in the markup,
 * and only on a block still below the screen, so nothing is ever hidden without
 * JavaScript and nothing already on screen blinks.
 */
let observer: IntersectionObserver | null = null;

const watch = (el: HTMLElement | null) => {
  if (!el) return;
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!target.isConnected) observer?.unobserve(target);
        if (isIntersecting) target.removeAttribute("data-wait");
        target.toggleAttribute("data-live", isIntersecting);
        // Holds even loops that do not wait for data-live (globals.css).
        target.toggleAttribute("data-away", !isIntersecting);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  if (el.getBoundingClientRect().top > window.innerHeight) {
    el.setAttribute("data-wait", "");
  }
  observer.observe(el);
};

interface Props extends HTMLAttributes<HTMLElement> {
  as?: "div" | "nav" | "section";
  children: ReactNode;
}

const Lively = ({ as = "div", className = "", children, ...rest }: Props) =>
  createElement(
    as,
    { ...rest, ref: watch, className: `lively ${className}` },
    children,
  );

export default Lively;
