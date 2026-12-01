import { Home } from "@/components/home/Home";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <Home />
      <SiteFooter />
    </>
  );
}