import CartAddedPrompt from "@/Components/ReusableComponents/CartAddedPrompt/CartAddedPrompt";
import RightSideCartIcon from "@/Components/ReusableComponents/RightSideCartIcon/RightSideCartIcon";
import Footer from "@/Components/Shared/Footer/Footer";
import StoreHeader from "@/Components/Shared/Header/StoreHeader";
import { cookies } from "next/headers";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const accessToken = (await cookies()).get("GMK")?.value;
  return (
    <section>
      <StoreHeader />
      <CartAddedPrompt accessToken={accessToken} />
      <div
        className="fixed right-0 top-[460px] md:top-[480px]"
        style={{ zIndex: 99 }}
      >
        <RightSideCartIcon accessToken={accessToken} />
      </div>

      {/* Chat assistant switched off for now; Bongobotika will replace it. Re-add the lazy widget here when it is ready. */}
      <div
        // Same side padding as the store header, so page content lines up
        // with the logo on the left and the header icons on the right.
        className="w-100 mx-auto min-h-[95vh] px-4 py-2 text-black sm:px-6 lg:px-10 xl:px-16"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,1) 0%, rgba(253,222,222,0.2) 50%, rgba(255,255,255,1) 100%)",
        }}
      >
        {children}
      </div>
      <div>
        <Footer />
      </div>

      {/* <div className="hidden md:block">
        <FacebookMessenger />
      </div> */}
    </section>
  );
}
