import Assistant from "@/components/Assistant";
import Feedback from "@/components/Feedback";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Menu from "@/components/Menu";
import Process from "@/components/Process";
import Story from "@/components/Story";
import Visit from "@/components/Visit";
import { db } from "@/lib/db";
import TelegramInit from "@/components/TelegramInit";
import SmoothScroll from "@/components/SmoothScroll";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [c, menu] = await Promise.all([db().getContent(), db().getMenu()]);
  return (
    <>
      <Header name={c.name} phone={c.phones[1]} />
      <main>
        <Hero title={c.heroTitle} text={c.heroText} />
        <Menu categories={menu} />
        <Story paragraphs={c.story} />
        <Process />
        <Visit content={c} />
        <Feedback />
      </main>
      <Footer name={c.name} instagram={c.instagram} />
      <Assistant />
      <TelegramInit />
      <SmoothScroll />
    </>
  );
}
