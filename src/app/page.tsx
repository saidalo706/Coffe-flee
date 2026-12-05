import Assistant from "@/components/Assistant";
import Feedback from "@/components/Feedback";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Menu from "@/components/Menu";
import Process from "@/components/Process";
import Story from "@/components/Story";
import Visit from "@/components/Visit";
import { defaultContent as c, defaultMenu } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Header name={c.name} phone={c.phones[1]} />
      <main>
        <Hero title={c.heroTitle} text={c.heroText} />
        <Menu categories={defaultMenu} />
        <Story paragraphs={c.story} />
        <Process />
        <Visit content={c} />
        <Feedback />
      </main>
      <Footer name={c.name} instagram={c.instagram} />
      <Assistant />
    </>
  );
}
