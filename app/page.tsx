import { Home, type HomeEntry } from "@/components/home/Home";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { allSlugs, loadEntry } from "@/lib/registry";

export default async function HomePage() {
  // Data alat di-load di server (registry), lalu dikirim ke client sebagai props
  // ringan. Teks UI ditukar bahasa di client, tapi isi registry tetap dari server.
  const slugs = await allSlugs();
  const loaded = await Promise.all(slugs.map((id) => loadEntry(id)));
  const entries: HomeEntry[] = loaded.map((e) => ({
    id: e.id,
    name: e.name,
    desc: e.desc,
    cat: e.cat,
    icon: e.icon,
  }));

  return (
    <>
      <SiteHeader />
      <Home entries={entries} />
      <SiteFooter />
    </>
  );
}