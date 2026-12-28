const projectSearch = document.querySelector("#project-search");
const projectIndex = document.querySelector("#project-index");
const emptySearchState = document.querySelector("#project-search-empty");

if (projectSearch && projectIndex && emptySearchState) {
  const projectCards = [...projectIndex.querySelectorAll(".project-card")];
  projectSearch.addEventListener("input", () => {
    const query = projectSearch.value.trim().toLocaleLowerCase();
    let visibleProjects = 0;

    projectCards.forEach((project) => {
      const matches = project.textContent.toLocaleLowerCase().includes(query);
      project.hidden = !matches;
      if (matches) visibleProjects += 1;
    });

    emptySearchState.hidden = visibleProjects !== 0;
  });
}

const projectDialog = document.querySelector("#project-dialog");
if (projectIndex && projectDialog) {
  const dialogVisual = projectDialog.querySelector("#project-dialog-visual");
  const dialogMeta = projectDialog.querySelector("#project-dialog-meta");
  const dialogTitle = projectDialog.querySelector("#project-dialog-title");
  const dialogDescription = projectDialog.querySelector("#project-dialog-description");
  const dialogDownload = projectDialog.querySelector("#project-dialog-download");

  if (!dialogVisual || !dialogMeta || !dialogTitle || !dialogDescription || !dialogDownload) {
    throw new Error("Project detail dialog is missing required content.");
  }

  projectIndex.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    const card = link?.closest(".project-card");
    if (!link || !card || !projectIndex.contains(card)) return;

    const art = card.querySelector(".project-card__art");
    const title = card.querySelector(".project-card__body h3 a");
    const meta = card.querySelector(".project-card__body p");
    const description = card.dataset.projectDescription;
    if (!art || !title || !meta || !description) {
      console.error("Project card is missing detail content.");
      return;
    }

    event.preventDefault();
    const preview = art.cloneNode(true);
    preview.removeAttribute("href");
    preview.removeAttribute("aria-label");
    preview.setAttribute("aria-hidden", "true");
    preview.tabIndex = -1;
    dialogVisual.replaceChildren(preview);
    dialogMeta.textContent = meta.textContent;
    dialogTitle.textContent = title.textContent;
    dialogDescription.textContent = description;
    const projectFile = card.dataset.projectFile;
    const projectFileLabel = card.dataset.projectFileLabel;
    if (projectFile && projectFileLabel) {
      dialogDownload.href = projectFile;
      dialogDownload.textContent = projectFileLabel;
      dialogDownload.hidden = false;
    } else {
      dialogDownload.removeAttribute("href");
      dialogDownload.textContent = "";
      dialogDownload.hidden = true;
    }
    projectDialog.showModal();
  });

  projectDialog.addEventListener("click", (event) => {
    if (event.target === projectDialog) projectDialog.close();
  });
}

const notificationRegion = document.querySelector(".notification");
let notificationTimer;

const showNotification = (message) => {
  if (!notificationRegion) {
    console.error("Notification region is missing.");
    return;
  }

  window.clearTimeout(notificationTimer);
  notificationRegion.textContent = message;
  notificationRegion.classList.add("is-visible");
  notificationTimer = window.setTimeout(() => {
    notificationRegion.classList.remove("is-visible");
  }, 3200);
};

const themeToggle = document.querySelector(".nav__theme-toggle");
if (themeToggle) {
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const themeIcons = [...themeToggle.querySelectorAll("[data-theme-icon]")];

  const applyTheme = (theme) => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
    themeToggle.setAttribute("aria-pressed", String(theme === "light"));
    themeIcons.forEach((icon) => {
      icon.hidden = icon.dataset.themeIcon !== nextTheme;
    });
    if (themeColor) themeColor.content = theme === "dark" ? "#0b0d0b" : "#f8faf2";
  };

  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem("sameer-theme");
  } catch (error) {
    console.error("Could not read the saved theme preference.", error);
  }
  if (savedTheme === "dark" || savedTheme === "light") applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    showNotification(`${nextTheme === "light" ? "Light" : "Dark"} mode enabled`);
    try {
      window.localStorage.setItem("sameer-theme", nextTheme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  });
}

const navToggle = document.querySelector(".nav__toggle");
const navMenu = document.querySelector(".nav__menu");

if (navToggle && navMenu) {
  const navToggleLabel = navToggle.querySelector(".nav__toggle-label");

  const setMenuState = (open) => {
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
    if (navToggleLabel) navToggleLabel.textContent = open ? "Close" : "Menu";
  };

  const closeMenu = () => setMenuState(false);

  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!expanded);
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      navToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 60.001rem)").matches) closeMenu();
  });
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const revealElements = [...document.querySelectorAll(
    ".hero__copy, .hero__visual, .work__head, .project-card, .about__grid, .skills__grid, .education__grid, .contact__inner, .footer__inner"
  )];
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  const revealSkippedElements = () => {
    revealElements.forEach((element) => {
      if (element.getBoundingClientRect().top <= window.innerHeight * 1.15) {
        element.classList.add("is-visible");
        revealObserver.unobserve(element);
      }
    });
  };

  revealElements.forEach((element) => {
    element.classList.add("scroll-reveal");
    revealObserver.observe(element);
  });
  window.addEventListener("scroll", revealSkippedElements, { passive: true });
}

const visitorCounterUrl = document.querySelector('meta[name="visitor-counter-url"]')?.content.trim();

if (visitorCounterUrl) {
  const recordVisit = async () => {
    try {
      const counterEndpoint = new URL(visitorCounterUrl);
      if (counterEndpoint.protocol !== "https:" && counterEndpoint.protocol !== "http:") {
        throw new Error("Counter URL must use HTTP or HTTPS");
      }
      const visitEndpoint = new URL("/api/visit", counterEndpoint);
      const response = await fetch(visitEndpoint, { method: "POST", cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Counter request failed with status ${response.status}`);
      }
      const result = await response.json();
      if (!Number.isSafeInteger(result.count) || result.count < 0) {
        throw new Error("Counter response did not contain a valid total");
      }
    } catch (error) {
      console.error("Could not record the portfolio visit.", error);
    }
  }

  recordVisit();
}
