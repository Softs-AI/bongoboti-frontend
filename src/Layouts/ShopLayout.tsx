import CartAddedPrompt from "@/Components/ReusableComponents/CartAddedPrompt/CartAddedPrompt";
import RightSideCartIcon from "@/Components/ReusableComponents/RightSideCartIcon/RightSideCartIcon";
import Footer from "@/Components/Shared/Footer/Footer";
import Navbar from "@/Components/Shared/Header/Navbar";
import SiteHeader from "@/Components/Shared/Header/SiteHeader";
import LowerNavbarTwo from "@/Components/Shared/LowerNavbar/LowerNavbarTwo";
import UpperNavbar from "@/Components/Shared/UpperNavbar/UpperNavbar";
import { cookies } from "next/headers";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const accessToken = (await cookies()).get("GMK")?.value;
  return (
    <section>
      <SiteHeader
        top={<UpperNavbar />}
        main={<Navbar accessToken={accessToken} />}
        lower={<LowerNavbarTwo />}
        initialSpacerClassName="h-[127px]"
      />
      <CartAddedPrompt accessToken={accessToken} />
      <div
        className="fixed right-0 top-[460px] md:top-[480px]"
        style={{ zIndex: 99 }}
      >
        <RightSideCartIcon accessToken={accessToken} />
      </div>

      {/* Chat assistant switched off for now; Bongobotika will replace it. Re-add the lazy widget here when it is ready. */}
      <div
        className="w-100 mx-auto min-h-[95vh] px-2 py-2 text-black sm:px-6 md:px-6 lg:px-20 xl:px-28 2xl:px-32"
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
