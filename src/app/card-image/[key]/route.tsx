import { AWS_IMAGE_URL } from "@/environment/environment";
import { ImageResponse } from "next/og";

/**
 * Square pictures for the product and order cards in Messenger.
 *
 * Messenger crops a tall photo to a strip, which cuts off most of a saree.
 * Here the whole photo stands in a square frame. `?order=1` adds the ribbon of
 * the order card. The key is a product picture's own, so nothing else can be
 * drawn here.
 */
const SIZE = 900;
const PHOTO = { width: 672, height: 840 };
const GOLD = "#e3bd74";

const Side = () => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", height: 760 }}>
    {Array.from({ length: 9 }, (_, i) => (
      <div
        key={i}
        style={{
          width: i % 2 ? 14 : 34,
          height: i % 2 ? 14 : 34,
          border: `3px solid ${GOLD}`,
          background: i % 2 ? GOLD : "transparent",
          transform: "rotate(45deg)",
        }}
      />
    ))}
  </div>
);

export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^\d{10,16}$/.test(key) || !AWS_IMAGE_URL) return new Response("Not found", { status: 404 });

  const original = `${AWS_IMAGE_URL.replace(/\/+$/, "")}/products/${key}`;
  const photo = await fetch(original, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  const type = photo?.headers.get("content-type") ?? "";
  if (!photo?.ok || !/^image\/(jpeg|png)/.test(type)) {
    // Without a frame is better than no picture at all.
    return new Response(null, { status: 302, headers: { Location: original, "Cache-Control": "no-store" } });
  }
  const source = `data:${type};base64,${Buffer.from(await photo.arrayBuffer()).toString("base64")}`;
  const isOrder = new URL(request.url).searchParams.has("order");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 34px",
          background: "linear-gradient(135deg, #a8323f 0%, #7a1232 45%, #4d0a20 100%)",
        }}
      >
        <Side />
        <div style={{ display: "flex", position: "relative", ...PHOTO, borderRadius: 30, overflow: "hidden", border: `6px solid ${GOLD}` }}>
          <img src={source} alt="" width={PHOTO.width} height={PHOTO.height} style={{ objectFit: "cover", objectPosition: "center top" }} />
          {isOrder && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 120,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#7a1232",
                borderTop: `5px solid ${GOLD}`,
                color: "#fffafb",
                fontSize: 60,
                letterSpacing: 8,
              }}
            >
              YOUR ORDER
            </div>
          )}
        </div>
        <Side />
      </div>
    ),
    {
      width: SIZE,
      height: SIZE,
      // A new photo gets a new key, so a picture never changes.
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
