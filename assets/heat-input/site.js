(() => {
  "use strict";

  // Heat Input-siden. Bygger på Schaeffler-sidens skript (assets/schaeffler/site.js).

  // Keep all copy and image paths local, including when opened as a file.
  const copy = [...document.querySelectorAll("[data-no]")].map((node) => ({
    node, en: node.textContent, no: node.dataset.no,
  }));
  const attributes = [
    ...[...document.querySelectorAll("[data-no-alt]")].map((node) => ({
      node, name: "alt", en: node.alt, no: node.dataset.noAlt,
    })),
    ...[...document.querySelectorAll("[data-no-aria]")].map((node) => ({
      node, name: "aria-label", en: node.getAttribute("aria-label"), no: node.dataset.noAria,
    })),
  ];
  const sections = new Set(["top", "workflow", "photos", "download", "support"]);
  const languageLinks = [...document.querySelectorAll("[data-language]")];
  const screenshotLinks = [...document.querySelectorAll("[data-zoom]")];
  const dialog = document.querySelector(".image-dialog");
  const dialogImage = dialog.querySelector(".dialog-image");
  // Språket: adressen (#norsk eller #english), ellers det sist valgte på nettstedet, ellers nettleserens språk.
  let language = (() => {
    let saved = null;
    try { saved = localStorage.getItem("sprak"); } catch (e) {}
    if (saved === "no" || saved === "en") return saved;
    return /^(nb|nn|no)\b/i.test(navigator.language || "") ? "no" : "en";
  })();
  let lastSection = null;
  let zoomSource = null;

  function screenshotPath(scene) {
    return `bilder/v21/${language}/${scene}.jpg`;
  }

  function updateDialogImage() {
    if (!zoomSource) return;
    dialogImage.src = zoomSource.href;
    dialogImage.alt = zoomSource.querySelector("img").alt;
  }

  function renderLanguage(nextLanguage, section) {
    language = nextLanguage;
    try { localStorage.setItem("sprak", language); } catch (e) {}
    document.documentElement.lang = language === "no" ? "nb" : "en";
    copy.forEach(({ node, en, no }) => { node.textContent = language === "no" ? no : en; });
    attributes.forEach(({ node, name, en, no }) => {
      node.setAttribute(name, language === "no" ? no : en);
    });
    const title = language === "no" ? "Varmetilførsel — hver streng under kontroll" : "Heat Input — every pass under control";
    const description = language === "no"
      ? "Varmetilførsel etter ISO 17671 eller bueenergi etter ISO/TR 18491, med logg over strengene, bilder og CSV-eksport. For iPhone og Android."
      : "Heat input per ISO 17671 or arc energy per ISO/TR 18491, with pass log, photos and CSV export. For iPhone and Android.";
    document.title = title;
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = title;
    document.querySelector('meta[property="og:description"]').content = description;

    document.querySelectorAll("img[data-shot]").forEach((img) => {
      const path = screenshotPath(img.dataset.shot);
      if (img.getAttribute("src") !== path) img.src = path;
    });
    screenshotLinks.forEach((link) => { link.href = screenshotPath(link.dataset.scene); });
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
    if (dialog.open) updateDialogImage();
  }

  function applyRoute() {
    const [first, second] = window.location.hash.slice(1).split("/");
    const hasLanguage = first === "norsk" || first === "english";
    const nextLanguage = hasLanguage ? (first === "norsk" ? "no" : "en") : language;
    const requestedSection = hasLanguage ? second : first;
    const section = sections.has(requestedSection) ? requestedSection : null;
    renderLanguage(nextLanguage, section);
    // A language change preserves the reading position; section links scroll.
    if (section && section !== lastSection) {
      requestAnimationFrame(() => document.getElementById(section).scrollIntoView());
    }
    lastSection = section;
  }

  const steps = [...document.querySelectorAll("[data-step]")];
  const panels = [...document.querySelectorAll("[data-panel]")];
  const stepList = document.querySelector(".workflow-steps");
  stepList.setAttribute("role", "tablist");
  stepList.setAttribute("aria-orientation", "vertical");

  function selectStep(name, moveFocus = false) {
    steps.forEach((step) => {
      const selected = step.dataset.step === name;
      step.classList.toggle("is-active", selected);
      step.setAttribute("aria-selected", String(selected));
      step.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) step.focus();
    });
    panels.forEach((panel) => { panel.hidden = panel.dataset.panel !== name; });
  }

  steps.forEach((step, index) => {
    step.setAttribute("role", "tab");
    step.setAttribute("aria-controls", `scene-${step.dataset.step}`);
    step.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectStep(step.dataset.step);
    });
    step.addEventListener("keydown", (event) => {
      let nextIndex;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (index + 1) % steps.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (index + steps.length - 1) % steps.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = steps.length - 1;
      else if (event.key === " ") nextIndex = index;
      else return;
      event.preventDefault();
      selectStep(steps[nextIndex].dataset.step, true);
    });
  });
  panels.forEach((panel) => {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", `step-${panel.dataset.panel}`);
  });
  selectStep("main");

  screenshotLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (typeof dialog.showModal !== "function" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      zoomSource = link;
      updateDialogImage();
      document.body.classList.add("dialog-open");
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    dialogImage.removeAttribute("src");
    zoomSource?.focus({ preventScroll: true });
    zoomSource = null;
  });

  document.querySelector(".language-switch").hidden = false;
  window.addEventListener("hashchange", applyRoute);
  applyRoute();
})();
