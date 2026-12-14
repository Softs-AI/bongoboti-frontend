import CompareOverview from "@/Components/Compare/CompareOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Compare Products | Bongoboti",
  description:
    "Compare sarees side by side — price, fabric, weave and more — at Bongoboti.",
  // Every comparison is a visitor's own selection, not content to index.
  robots: { index: false, follow: true },
};

const ComparePage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value ?? "";

  return (
    <ShopLayout>
      {/* The selection lives in the URL (`?products=`), read on the client. */}
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <CompareOverview accessToken={accessToken} />
      </Suspense>
    </ShopLayout>
  );
};

export default ComparePage;
