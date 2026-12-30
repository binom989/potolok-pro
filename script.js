const root = document.documentElement;
const themeButton = document.getElementById("theme-switch");
const themeSymbol = themeButton.querySelector(".theme-symbol");
const themeWord = themeButton.querySelector(".theme-word");

function setTheme(theme) {
  const dark = theme === "dark";
  root.dataset.theme = dark ? "dark" : "light";
  themeSymbol.textContent = dark ? "☀" : "☾";
  themeWord.textContent = dark ? "Светлая" : "Тема";
  themeButton.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#171b19" : "#f5f4f0";
}
let initialTheme = "light";
try {
  initialTheme = localStorage.getItem("potolok-pro-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
} catch (_) {}
setTheme(initialTheme);
themeButton.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("potolok-pro-theme", next); } catch (_) {}
});

const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("main-nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
});
nav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav-link")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => link.classList.toggle("active", link.hash === "#" + visible.target.id));
  }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, .2, .5] });
  sections.forEach(section => observer.observe(section));
}

document.getElementById("year").textContent = new Date().getFullYear();

/*
  Демонстрационная форма: пока сервер приёма заявок не подключён.
  При отправке показываем честное сообщение, а не имитируем отправку.
*/
document.getElementById("lead-form").addEventListener("submit", event => {
  event.preventDefault();
  const feedback = document.getElementById("form-feedback");
  feedback.textContent = "Форма готова. Перед публикацией подключите отправку заявок на вашу почту, в CRM или мессенджер.";
});

// Карусель портфолио: автоматическая смена каждые 3 секунды и ручной выбор миниатюры.
const worksCarousel = document.getElementById("works-carousel");
if (worksCarousel) {
  const slides = [
    { src: "assets/work-01.svg", alt: "Потолок с контурной подсветкой в гостиной", caption: "Гостиная · контурная подсветка" },
    { src: "assets/work-02.svg", alt: "Матовый потолок в спальне", caption: "Спальня · матовая фактура" },
    { src: "assets/work-03.svg", alt: "Потолок с несколькими световыми линиями", caption: "Кухня · световые линии" },
    { src: "assets/work-04.svg", alt: "Подвесной потолок в офисном помещении", caption: "Офис · подвесная система" },
    { src: "assets/work-05.svg", alt: "Современный потолок в просторной комнате", caption: "Гостиная · современное решение" }
  ];
  const mainImage = document.getElementById("work-main-image");
  const caption = document.getElementById("work-main-caption");
  const counter = document.getElementById("work-counter");
  const thumbs = [...worksCarousel.querySelectorAll(".carousel-thumb")];
  let current = 0;
  let timer;
  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    mainImage.src = slide.src;
    mainImage.alt = slide.alt;
    caption.textContent = slide.caption;
    counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    thumbs.forEach((thumb, i) => {
      const active = i === current;
      thumb.classList.toggle("is-active", active);
      thumb.setAttribute("aria-pressed", String(active));
    });
  }
  function restartTimer() {
    window.clearInterval(timer);
    timer = window.setInterval(() => showSlide(current + 1), 3000);
  }
  thumbs.forEach((thumb, i) => thumb.addEventListener("click", () => {
    showSlide(i);
    restartTimer();
  }));
  worksCarousel.addEventListener("mouseenter", () => window.clearInterval(timer));
  worksCarousel.addEventListener("mouseleave", restartTimer);
  worksCarousel.addEventListener("focusin", () => window.clearInterval(timer));
  worksCarousel.addEventListener("focusout", event => {
    if (!worksCarousel.contains(event.relatedTarget)) restartTimer();
  });
  showSlide(0);
  restartTimer();
}
