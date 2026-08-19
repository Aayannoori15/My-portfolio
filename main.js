const revealEls = document.querySelectorAll(
  ".section-shell, .about-stage, .about-points, .skills-rail, .timeline-item, .project-row, .feat, .edu-list, .contact-links"
);

revealEls.forEach((el) => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
);

revealEls.forEach((el) => observer.observe(el));

const header = document.querySelector(".site-header");
const hero = document.querySelector(".hero");

function syncHeaderBlend() {
  if (!header || !hero) return;
  const pastHero = window.scrollY > hero.offsetHeight * 0.72;
  header.style.mixBlendMode = pastHero ? "normal" : "difference";
  header.style.color = pastHero ? "#121212" : "#fff";
}

window.addEventListener("scroll", syncHeaderBlend, { passive: true });
syncHeaderBlend();
