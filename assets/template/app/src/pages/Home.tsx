import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Intro from "../components/Intro";
import MenuPill from "../components/MenuPill";
import Hero from "../components/Hero";
import Podcast from "../components/Podcast";
import About from "../components/About";
import Manifesto from "../components/Manifesto";
import Projects from "../components/Projects";
import Services from "../components/Services";
import Banner from "../components/Banner";
import Depoimentos from "../components/Depoimentos";
import VideosVerticais from "../components/VideosVerticais";
import FinalCTA from "../components/FinalCta";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import { conteudo } from "../conteudo";

const ROUTE_TO_ANCHOR: Record<string, string> = {
  "/": "hero",
  "/sobre": "sobre",
  "/manifesto": "manifesto",
  "/servicos": "servicos",
  "/contato": "contato",
};

const HOMEPAGE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: `${conteudo.site.url}/`,
  name: conteudo.marca.nome,
  inLanguage: conteudo.site.idioma,
  publisher: { "@id": `${conteudo.site.url}/#business` },
};

export default function Home() {
  const { pathname } = useLocation();
  const rotas = conteudo.seo.rotas;
  const seo = rotas[pathname] ?? rotas["/"];

  useEffect(() => {
    const id = ROUTE_TO_ANCHOR[pathname];
    if (!id) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [pathname]);

  return (
    <>
      <SEO
        title={seo.title}
        description={seo.description}
        path={pathname}
        jsonLd={pathname === "/" ? HOMEPAGE_JSON_LD : undefined}
      />
      <Intro />
      <Navbar />
      <MenuPill />
      <main>
        <Hero />
        <About />
        <Manifesto />
        <Services />
        <div aria-hidden className="h-10 md:hidden bg-background" />
        <Banner />
        <Projects />
        <VideosVerticais />
        <Depoimentos />
        <Podcast />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
