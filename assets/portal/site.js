(() => {
  "use strict";

  // Samme språkbytte som på appsidene: engelsk står i HTML, norsk i data-no.
  // Språket: adressen (#norsk eller #english), ellers det sist valgte på nettstedet, ellers nettleserens språk.
  const copy = [...document.querySelectorAll("[data-no]")].map((node) => ({
    node, en: node.textContent, no: node.dataset.no,
  }));
  const attributes = [...document.querySelectorAll("[data-no-aria]")].map((node) => ({
    node, name: "aria-label", en: node.getAttribute("aria-label"), no: node.dataset.noAria,
  }));
  const languageLinks = [...document.querySelectorAll("[data-language]")];
  let language = (() => {
    let saved = null;
    try { saved = localStorage.getItem("sprak"); } catch (e) {}
    if (saved === "no" || saved === "en") return saved;
    return /^(nb|nn|no)\b/i.test(navigator.language || "") ? "no" : "en";
  })();

  function renderLanguage(nextLanguage) {
    language = nextLanguage;
    try { localStorage.setItem("sprak", language); } catch (e) {}
    document.documentElement.lang = language === "no" ? "nb" : "en";
    copy.forEach(({ node, en, no }) => { node.textContent = language === "no" ? no : en; });
    attributes.forEach(({ node, name, en, no }) => {
      node.setAttribute(name, language === "no" ? no : en);
    });
    const title = language === "no" ? "Verktøy for sveising — alle appene" : "Tools for welding — all the apps";
    const description = language === "no"
      ? "Varmetilførsel, Schaeffler og WeldATLAS: apper for å regne, dokumentere og slå opp i sveising. Alle virker uten nett."
      : "Heat Input, Schaeffler and WeldATLAS: apps for calculating, documenting and looking things up in welding. All of them work offline.";
    document.title = title;
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = title;
    document.querySelector('meta[property="og:description"]').content = description;
    languageLinks.forEach((link) => {
      link.href = link.dataset.language === "no" ? "#norsk" : "#english";
      if (link.dataset.language === language) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function applyRoute() {
    const first = window.location.hash.slice(1).split("/")[0];
    renderLanguage(first === "norsk" ? "no" : first === "english" ? "en" : language);
  }

  document.querySelector(".language-switch").hidden = false;
  window.addEventListener("hashchange", applyRoute);
  applyRoute();
})();
