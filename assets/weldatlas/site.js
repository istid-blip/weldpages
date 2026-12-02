(() => {
  "use strict";

  // Samme språkbytte som på Schaeffler-siden (assets/schaeffler/site.js): engelsk står i HTML, norsk i data-no.
  const copy = [...document.querySelectorAll("[data-no]")].map((node) => ({
    node, en: node.textContent, no: node.dataset.no,
  }));
  const attributes = [...document.querySelectorAll("[data-no-aria]")].map((node) => ({
    node, name: "aria-label", en: node.getAttribute("aria-label"), no: node.dataset.noAria,
  }));
  const sections = new Set(["top", "features", "offline", "download", "support"]);
  const languageLinks = [...document.querySelectorAll("[data-language]")];
  // Språket: adressen (#norsk eller #english), ellers det sist valgte på nettstedet, ellers nettleserens språk.
  let language = (() => {
    let saved = null;
    try { saved = localStorage.getItem("sprak"); } catch (e) {}
    if (saved === "no" || saved === "en") return saved;
    return /^(nb|nn|no)\b/i.test(navigator.language || "") ? "no" : "en";
  })();
  let lastSection = null;

  function renderLanguage(nextLanguage, section) {
    language = nextLanguage;
    try { localStorage.setItem("sprak", language); } catch (e) {}
    document.documentElement.lang = language === "no" ? "nb" : "en";
    copy.forEach(({ node, en, no }) => { node.textContent = language === "no" ? no : en; });
    attributes.forEach(({ node, name, en, no }) => {
      node.setAttribute(name, language === "no" ? no : en);
    });
    const title = language === "no" ? "WeldATLAS — oppslagsverket for sveising" : "WeldATLAS — the welding reference";
    const description = language === "no"
      ? "Begreper, formler, standarder og kalkulatorer for sveising, samlet i én app som virker uten nett. Kommer snart til Android og iPhone."
      : "Welding terms, formulas, standards and calculators in one app that works offline. Coming soon for Android and iPhone.";
    document.title = title;
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = title;
    document.querySelector('meta[property="og:description"]').content = description;

    const slug = language === "no" ? "norsk" : "english";
    document.querySelectorAll("[data-anchor]").forEach((link) => {
      link.href = `#${slug}/${link.dataset.anchor}`;
    });
    languageLinks.forEach((link) => {
      const nextSlug = link.dataset.language === "no" ? "norsk" : "english";
      link.href = `#${nextSlug}${section ? `/${section}` : ""}`;
      if (link.dataset.language === language) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function applyRoute() {
    const [first, second] = window.location.hash.slice(1).split("/");
    const hasLanguage = first === "norsk" || first === "english";
    const nextLanguage = hasLanguage ? (first === "norsk" ? "no" : "en") : language;
    const requestedSection = hasLanguage ? second : first;
    const section = sections.has(requestedSection) ? requestedSection : null;
    renderLanguage(nextLanguage, section);
    // Et språkbytte beholder leseposisjonen; lenker til en seksjon ruller dit.
    if (section && section !== lastSection) {
      requestAnimationFrame(() => document.getElementById(section).scrollIntoView());
    }
    lastSection = section;
  }

  document.querySelector(".language-switch").hidden = false;
  window.addEventListener("hashchange", applyRoute);
  applyRoute();
})();
