export interface FlyToCartProductInfo {
  name: string;
  price: number | string;
  imageUrl: string;
}

export function flyToCartAnimation({
  imgRef,
  product,
  cartPosition,
}: {
  imgRef: HTMLImageElement | null;
  product: FlyToCartProductInfo;
  cartPosition?: { x: number; y: number };
}) {
  if (!imgRef) return;
  const productRect = imgRef.getBoundingClientRect();
  let cartX = 0,
    cartY = 0;
  const handleCartIconPosition = (e: any) => {
    cartX = e.detail.x;
    cartY = e.detail.y;
  };
  if (!cartPosition) {
    window.addEventListener("cartIconPosition", handleCartIconPosition, {
      once: true,
    });
    window.dispatchEvent(new CustomEvent("cartIconPositionRequest"));
  } else {
    cartX = cartPosition.x;
    cartY = cartPosition.y;
  }
  setTimeout(() => {
    // Create flying card
    const flyingCard = document.createElement("div");
    flyingCard.style.position = "fixed";
    flyingCard.style.left = `${productRect.left}px`;
    flyingCard.style.top = `${productRect.top}px`;
    flyingCard.style.width = `${productRect.width}px`;
    flyingCard.style.height = `${productRect.height + 50}px`;
    flyingCard.style.zIndex = "9999";
    flyingCard.style.pointerEvents = "none";
    flyingCard.style.transition = "none";
    flyingCard.style.willChange = "transform";
    flyingCard.style.borderRadius = "12px";
    flyingCard.style.boxShadow = "0 8px 24px rgba(0,0,0,0.18)";
    flyingCard.style.background = "white";
    flyingCard.style.display = "flex";
    flyingCard.style.flexDirection = "column";
    flyingCard.style.alignItems = "center";
    flyingCard.style.justifyContent = "center";
    flyingCard.style.overflow = "hidden";
    // Card content
    const img = imgRef.cloneNode(true) as HTMLImageElement;
    img.src = product.imageUrl;
    img.style.width = "80%";
    img.style.height = "60%";
    img.style.objectFit = "contain";
    img.style.marginTop = "10px";
    img.style.borderRadius = "8px";
    const name = document.createElement("div");
    name.textContent = product.name;
    name.style.fontSize = "14px";
    name.style.fontWeight = "bold";
    name.style.margin = "6px 0 0 0";
    name.style.textAlign = "center";
    name.style.color = "#222";
    name.style.overflow = "hidden";
    name.style.textOverflow = "ellipsis";
    name.style.whiteSpace = "nowrap";
    name.style.width = "90%";
    const price = document.createElement("div");
    price.textContent = `৳${product.price}`;
    price.style.fontSize = "13px";
    price.style.fontWeight = "bold";
    price.style.color = "#8a1538";
    price.style.margin = "2px 0 10px 0";
    flyingCard.appendChild(img);
    flyingCard.appendChild(name);
    flyingCard.appendChild(price);
    document.body.appendChild(flyingCard);
    // Animate: jump up, then curve to cart.
    //
    // The card is parked at its start position with `left`/`top` and moved with
    // `transform` only. Animating `left`/`top` — as this did — makes the browser
    // re-run layout on every one of the ~90 frames, on the main thread, right
    // after the tap that started it. `transform` is composited off the main
    // thread, so the same curve costs no layout at all. That work landing inside
    // the tap is what Interaction to Next Paint measures.
    const upY = productRect.top - 60;
    const midX = (productRect.left + cartX) / 2;
    const midY = upY - 80;
    const endX = cartX - productRect.width / 2;
    const endY = cartY - productRect.height / 2;
    // Offsets from the start position, since transform is relative.
    const dx = (x: number) => x - productRect.left;
    const dy = (y: number) => y - productRect.top;
    const keyframes = [
      { transform: "translate3d(0, 0, 0)", offset: 0 },
      { transform: `translate3d(0, ${dy(upY)}px, 0)`, offset: 0.15 }, // jump up
      {
        transform: `translate3d(${dx(midX)}px, ${dy(midY)}px, 0)`,
        offset: 0.6,
      }, // curve
      { transform: `translate3d(${dx(endX)}px, ${dy(endY)}px, 0)`, offset: 1 },
    ];
    const animation = flyingCard.animate(keyframes, {
      duration: 1500,
      easing: "cubic-bezier(0.4,1.2,0.5,1)",
      fill: "forwards",
    });
    animation.onfinish = () => {
      flyingCard.style.opacity = "0";
      setTimeout(() => {
        document.body.removeChild(flyingCard);
      }, 200);
    };
  }, 50);
}
