(() => {
  "use strict";

  // Engelsk står i HTML. Norsk står i data-no (tekst) og i data-no-aria, data-no-alt og data-no-content (attributter).
  // Bilder med data-shot har {lang} i adressen og byttes til riktig språk.
  // Språket: adressen (#norsk eller #english), ellers det sist valgte på nettstedet, ellers nettleserens språk.
  const texts = [...document.querySelectorAll("[data-no]")].map((node) => ({
    node, en: node.textContent, no: node.dataset.no,
  }));
  const attributeNames = { "data-no-aria": "aria-label", "data-no-alt": "alt", "data-no-content": "content" };
  const attributes = Object.entries(attributeNames).flatMap(([data, name]) =>
    [...document.querySelectorAll(`[${data}]`)].map((node) => ({
      node, name, en: node.getAttribute(name), no: node.getAttribute(data),
    })));
  const shots = [...document.querySelectorAll("[data-shot]")];
  const buttons = [...document.querySelectorAll("[data-language]")];

  function savedLanguage() {
    try {
      const saved = localStorage.getItem("sprak");
      return saved === "no" || saved === "en" ? saved : null;
    } catch (e) { return null; }
  }

  function languageFromAddress() {
    const first = window.location.hash.slice(1).split("/")[0];
    return first === "norsk" ? "no" : first === "english" ? "en" : null;
  }

  function render(language) {
    try { localStorage.setItem("sprak", language); } catch (e) {}
    const norwegian = language === "no";
    document.documentElement.lang = norwegian ? "nb" : "en";
    texts.forEach(({ node, en, no }) => { node.textContent = norwegian ? no : en; });
    attributes.forEach(({ node, name, en, no }) => { node.setAttribute(name, norwegian ? no : en); });
    shots.forEach((image) => {
      const source = image.dataset.shot.replace("{lang}", language);
      if (image.getAttribute("src") !== source) image.src = source;
    });
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
  }

  buttons.forEach((button) => button.addEventListener("click", () => render(button.dataset.language)));
  window.addEventListener("hashchange", () => {
    const language = languageFromAddress();
    if (language) render(language);
  });
  document.querySelector(".language-switch").hidden = false;
  render(languageFromAddress() || savedLanguage()
    || (/^(nb|nn|no)\b/i.test(navigator.language || "") ? "no" : "en"));
})();
