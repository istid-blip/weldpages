(() => {
  "use strict";

  // Språk: engelsk står i HTML. Norsk står i data-no (tekst) og i data-no-aria, data-no-alt og data-no-content (attributter).
  // Bilder med data-shot har {lang} i adressen og byttes til riktig språk.
  // Valget: adressen (#norsk eller #english), ellers det sist valgte på nettstedet, ellers nettleserens språk.
  // Tema: siden følger telefonen eller maskinen (lyst eller mørkt). Et eget valg lagres som "lys" eller "mork"
  // og gjelder til det er likt systemets igjen. Temaet settes i <head> før siden tegnes, så den ikke blinker.
  const root = document.documentElement;
  const texts = [...document.querySelectorAll("[data-no]")].map((node) => ({
    node, en: node.textContent, no: node.dataset.no,
  }));
  const attributeNames = { "data-no-aria": "aria-label", "data-no-alt": "alt", "data-no-content": "content" };
  const attributes = Object.entries(attributeNames).flatMap(([data, name]) =>
    [...document.querySelectorAll(`[${data}]`)].map((node) => ({
      node, name, en: node.getAttribute(name), no: node.getAttribute(data),
    })));
  const shots = [...document.querySelectorAll("[data-shot]")];
  const languageButtons = [...document.querySelectorAll("[data-language]")];
  const themeButton = document.querySelector("[data-theme-toggle]");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  function forget(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  function chosenTheme() {
    const theme = read("tema");
    return theme === "mork" || theme === "lys" ? theme : null;
  }

  function languageFromAddress() {
    const first = window.location.hash.slice(1).split("/")[0];
    return first === "norsk" ? "no" : first === "english" ? "en" : null;
  }

  // «#norsk/support» velger språket og blar til seksjonen med id «support».
  // Nettleseren gjør det ikke selv, siden ingen id heter «norsk/support».
  function scrollToSectionFromAddress() {
    const section = window.location.hash.slice(1).split("/")[1];
    const target = section && document.getElementById(section);
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }

  function renderLanguage(language) {
    save("sprak", language);
    const norwegian = language === "no";
    root.lang = norwegian ? "nb" : "en";
    texts.forEach(({ node, en, no }) => { node.textContent = norwegian ? no : en; });
    attributes.forEach(({ node, name, en, no }) => { node.setAttribute(name, norwegian ? no : en); });
    shots.forEach((image) => {
      const source = image.dataset.shot.replace("{lang}", language);
      if (image.getAttribute("src") !== source) image.src = source;
    });
    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
  }

  function renderTheme(dark) {
    if (dark) root.dataset.tema = "mork";
    else delete root.dataset.tema;
    if (themeButton) themeButton.setAttribute("aria-pressed", String(dark));
    if (themeColor) themeColor.content = dark ? "#0c0f0d" : "#f4f2ec";
  }

  languageButtons.forEach((button) => button.addEventListener("click", () => renderLanguage(button.dataset.language)));
  window.addEventListener("hashchange", () => {
    const language = languageFromAddress();
    if (language) renderLanguage(language);
    scrollToSectionFromAddress();
  });
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const dark = root.dataset.tema !== "mork";
      // Et valg som er likt systemets, lagres ikke. Da følger siden systemet videre.
      if (dark === systemDark.matches) forget("tema");
      else save("tema", dark ? "mork" : "lys");
      renderTheme(dark);
    });
  }
  systemDark.addEventListener("change", () => {
    if (!chosenTheme()) renderTheme(systemDark.matches);
  });

  const saved = read("sprak");
  renderLanguage(languageFromAddress() || (saved === "no" || saved === "en" ? saved : null)
    || (/^(nb|nn|no)\b/i.test(navigator.language || "") ? "no" : "en"));
  const theme = chosenTheme();
  renderTheme(theme ? theme === "mork" : systemDark.matches);
  document.querySelector(".controls").hidden = false;
  scrollToSectionFromAddress();
})();
