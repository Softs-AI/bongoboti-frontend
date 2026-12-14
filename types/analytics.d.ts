// Global type augmentations for third-party analytics globals that are injected
// at runtime (GTM, GA/gtag, Microsoft Clarity, Facebook Pixel).
export {};

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    fbq?: (...args: unknown[]) => void;
    requestIdleCallback?: (
      callback: (deadline: {
        didTimeout: boolean;
        timeRemaining: () => number;
      }) => void,
      options?: { timeout?: number },
    ) => number;
    cancelIdleCallback?: (handle: number) => void;
  }
}
