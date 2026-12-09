import Assistant from "@/components/Assistant";
import Feedback from "@/components/Feedback";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import CategoryGallery from "@/components/CategoryGallery";
import Hero from "@/components/Hero";
import Menu from "@/components/Menu";
import Picks from "@/components/Picks";
import Process from "@/components/Process";
import Story from "@/components/Story";
import Visit from "@/components/Visit";
import { db } from "@/lib/db";
import FAQ from "@/components/FAQ";
import MobileCallBar from "@/components/MobileCallBar";
import { faqLd, ld, localBusinessLd, websiteLd } from "@/lib/seo";
import TelegramInit from "@/components/TelegramInit";
import SmoothScroll from "@/components/SmoothScroll";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [c, menu, qa] = await Promise.all([db().getContent(), db().getMenu(), db().listQa()]);
  const faq = qa.filter((q) => q.source === "admin").slice(0, 8);
  const ldData = [localBusinessLd(c, menu), websiteLd(c.name), faqLd(faq)].filter(Boolean);
  return (
    <>
      <Header name={c.name} phone={c.phones[1]} />
      <main id="main">
        <Hero title={c.heroTitle} text={c.heroText} />
        <CategoryGallery categories={menu} />
        <Menu categories={menu} />
        <Picks categories={menu} />
        <Story paragraphs={c.story} />
        <Process />
        <Visit content={c} />
        <FAQ items={faq} />
        <Feedback />
      </main>
      <Footer content={c} />
      <MobileCallBar phone={c.phones[0]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(ldData) }} />
      <Assistant />
      <TelegramInit />
      <SmoothScroll />
    </>
  );
}
