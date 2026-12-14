// Meta's Conversions API Parameter Builder (client side) ships without types.
// Only the calls this app makes are declared. Its cookie keys are the literal
// names `_fbc`, `_fbp` and `_fbi`.
declare module "meta-capi-param-builder-clientjs" {
  type CollectedParams = {
    _fbc?: string;
    _fbp?: string;
    _fbi?: string;
  };

  /**
   * Writes/refreshes `_fbc` (from `fbclid` in the given URL, the current URL,
   * the referrer, or the Facebook/Instagram in-app browser), `_fbp`, and
   * `_fbi` (from `getIpFn`, IPv6 preferred).
   */
  export function processAndCollectAllParams(
    url?: string,
    getIpFn?: () => string | Promise<string>,
  ): Promise<CollectedParams>;

  export function getFbc(): string;
  export function getFbp(): string;
  export function getClientIpAddress(): string;
}
