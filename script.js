const glow = document.querySelector(".cursor-glow");
const workbench = document.querySelector(".workbench");
const benchPieces = document.querySelectorAll(".bench-piece");
const quoteButtons = document.querySelectorAll(".quote-options button");
const briefText = document.querySelector("#briefText");
const quoteLink = document.querySelector(".quote-link");
const tickerTrack = document.querySelector(".ticker-track");
const siteHeader = document.querySelector(".site-header");
const quoteCard = document.querySelector(".quote-card");
const productRail = document.querySelector(".product-rail");

const phone = "263777313791";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let quoteMotionTimer;
const pointer = {
  active: false,
  targetX: window.innerWidth / 2,
  targetY: window.innerHeight / 2,
  glowX: window.innerWidth / 2,
  glowY: window.innerHeight / 2,
  relX: 0,
  relY: 0,
  easedX: 0,
  easedY: 0,
  seen: false,
};

function setQuote(choice, options = {}) {
  const { animate = true } = options;
  const text = `I'm interested in ${choice} from Rooted Crafthaus. Can you help me with sizing, price and finish options?`;
  briefText.textContent = text;
  quoteLink.href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  if (quoteCard && animate && !prefersReducedMotion) {
    window.clearTimeout(quoteMotionTimer);
    quoteCard.classList.remove("is-changing");
    quoteCard.offsetWidth;
    quoteCard.classList.add("is-changing");
    quoteMotionTimer = window.setTimeout(() => quoteCard.classList.remove("is-changing"), 620);
  }
}

setQuote("a custom table", { animate: false });

quoteButtons.forEach((button, index) => {
  if (index === 0) button.classList.add("is-active");

  button.addEventListener("click", () => {
    quoteButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    setQuote(button.dataset.choice);
  });
});

benchPieces.forEach((piece) => {
  piece.addEventListener("click", () => {
    const choice = piece.dataset.product.toLowerCase();
    setQuote(choice);
    document.querySelector("#quote").scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

if (tickerTrack && !tickerTrack.dataset.doubled) {
  tickerTrack.innerHTML += tickerTrack.innerHTML;
  tickerTrack.dataset.doubled = "true";
}

function updateHeader() {
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 24);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if (productRail && !prefersReducedMotion) {
  productRail.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (productRail.scrollWidth <= productRail.clientWidth) return;

      event.preventDefault();
      productRail.scrollBy({
        left: event.deltaY * 0.85,
        behavior: "smooth",
      });
    },
    { passive: false },
  );
}

const revealItems = document.querySelectorAll(
  ".hero-copy, .workbench, .split > *, .section-head, .product, .tile, .quote-panel, .quote-card",
);

revealItems.forEach((item, index) => {
  item.classList.add("reveal-target");
  item.style.setProperty("--reveal-delay", `${Math.min(index * 45, 240)}ms`);
});

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -8% 0px" },
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

window.addEventListener("pointermove", (event) => {
  if (prefersReducedMotion) return;

  const x = event.clientX;
  const y = event.clientY;

  pointer.targetX = x;
  pointer.targetY = y;
  pointer.seen = true;

  if (!workbench) return;

  const rect = workbench.getBoundingClientRect();
  pointer.active = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  pointer.relX = pointer.active ? (x - rect.left) / rect.width - 0.5 : 0;
  pointer.relY = pointer.active ? (y - rect.top) / rect.height - 0.5 : 0;
});

window.addEventListener("pointerleave", () => {
  pointer.active = false;
  if (glow) glow.style.opacity = "0";
});

function animatePointer() {
  if (!prefersReducedMotion) {
    pointer.glowX += (pointer.targetX - pointer.glowX) * 0.14;
    pointer.glowY += (pointer.targetY - pointer.glowY) * 0.14;
    pointer.easedX += (pointer.relX - pointer.easedX) * 0.1;
    pointer.easedY += (pointer.relY - pointer.easedY) * 0.1;

    if (glow) {
      glow.style.opacity = pointer.seen ? "1" : "0";
      glow.style.transform = `translate3d(${pointer.glowX - 130}px, ${pointer.glowY - 130}px, 0)`;
    }

    if (workbench) {
      const tiltX = pointer.easedY * -4.5;
      const tiltY = pointer.easedX * 6;
      workbench.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

      benchPieces.forEach((piece, index) => {
        const depth = (index + 1) * 4.5;
        piece.style.translate = `${pointer.easedX * depth}px ${pointer.easedY * depth}px`;
      });
    }
  }

  window.requestAnimationFrame(animatePointer);
}

animatePointer();
