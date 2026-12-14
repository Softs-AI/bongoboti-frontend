import UserDashboardMenu from "@/Components/ReusableComponents/UserDashboardMenu/UserDashboardMenu";
import Footer from "@/Components/Shared/Footer/Footer";
import Navbar from "@/Components/Shared/Header/Navbar";
import SiteHeader from "@/Components/Shared/Header/SiteHeader";
import LowerNavbarTwo from "@/Components/Shared/LowerNavbar/LowerNavbarTwo";
import { cookies } from "next/headers";

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const accessToken = (await cookies()).get("GMK")?.value;
  return (
    <section>
      <SiteHeader
        main={<Navbar accessToken={accessToken} />}
        lower={<LowerNavbarTwo />}
        showOfferCountdown={false}
        zIndex={999}
        initialSpacerClassName="h-[102px]"
      />
      <div className="w-100 mx-auto bg-white px-3 py-4 font-black sm:px-6 md:px-10 lg:px-20 xl:px-32">
        <div className="mt-2 flex flex-col gap-5 md:flex-row md:items-start md:gap-6">
          <div className="md:shrink-0">
            <UserDashboardMenu accessToken={accessToken} />
          </div>
          <div className="min-h-[35vh] w-full min-w-0 md:min-h-[80vh]">{children}</div>
        </div>
      </div>
      <div>
        <Footer />
      </div>
    </section>
  );
}
