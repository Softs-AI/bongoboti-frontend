/**
 * Marks an element with `data-on-screen` while it is in view, so CSS can keep
 * looping animations to the cards someone can see. One observer serves every
 * card, and nothing re-renders. Use as a ref.
 */
let observer: IntersectionObserver | null = null;

export const markOnScreen = (el: HTMLElement | null) => {
  if (!el) return;
  observer ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      // A removed card reports itself out of view once; let go of it then.
      if (!target.isConnected) observer?.unobserve(target);
      target.toggleAttribute("data-on-screen", isIntersecting);
    }
  });
  observer.observe(el);
};
