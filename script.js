// Skill tabs
const tabButtons = document.querySelectorAll(".tab-links");
const tabPanels = document.querySelectorAll(".tab-contents");

tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const targetId = button.dataset.tab;
        if (!targetId) return;

        tabButtons.forEach((btn) => {
            const isActive = btn === button;
            btn.classList.toggle("active-link", isActive);
            btn.setAttribute("aria-selected", String(isActive));
        });

        tabPanels.forEach((panel) => {
            panel.classList.toggle("active-tab", panel.id === targetId);
        });
    });
});

// Toggle extra projects
const seeMoreBtn = document.getElementById("see-more");
const extraProjects = document.getElementById("extra-projects");

if (seeMoreBtn && extraProjects) {
    seeMoreBtn.addEventListener("click", () => {
        const willShow = extraProjects.hidden;
        extraProjects.hidden = !willShow;
        seeMoreBtn.setAttribute("aria-expanded", String(willShow));
        seeMoreBtn.textContent = willShow ? "Show fewer projects" : "See more projects";
    });
}

// Mobile navigation drawer
const navList = document.getElementById("nav-links");
const openMenuBtn = document.getElementById("mn");
const closeMenuBtn = document.getElementById("cl");

function setMenuOpen(isOpen) {
    if (!navList || !openMenuBtn) return;
    navList.classList.toggle("is-open", isOpen);
    openMenuBtn.setAttribute("aria-expanded", String(isOpen));
}

if (openMenuBtn) {
    openMenuBtn.addEventListener("click", () => setMenuOpen(true));
}

if (closeMenuBtn) {
    closeMenuBtn.addEventListener("click", () => setMenuOpen(false));
}

if (navList) {
    navList.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navList && navList.classList.contains("is-open")) {
        setMenuOpen(false);
        openMenuBtn?.focus();
    }
});

// Copy email button
const copyEmailBtn = document.getElementById("copy-email");

if (copyEmailBtn && navigator.clipboard) {
    copyEmailBtn.addEventListener("click", async () => {
        const value = copyEmailBtn.dataset.copy;
        if (!value) return;

        try {
            await navigator.clipboard.writeText(value);
            copyEmailBtn.classList.add("is-copied");
            copyEmailBtn.setAttribute("aria-label", "Email copied");
            copyEmailBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i>';

            setTimeout(() => {
                copyEmailBtn.classList.remove("is-copied");
                copyEmailBtn.setAttribute("aria-label", "Copy email address");
                copyEmailBtn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i>';
            }, 2000);
        } catch {
            // Leave silent if clipboard permission is unavailable
        }
    });
}

// Hero parallax & subtle scroll reveal (respects reduced motion)
const introWrapper = document.querySelector(".intro-wrapper");
const hero = document.getElementById("header");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let ticking = false;

function updateHeroParallax() {
    ticking = false;
    if (!introWrapper || !hero) return;

    if (prefersReducedMotion.matches) {
        hero.style.setProperty("--hero-shift", "0px");
        hero.style.setProperty("--hero-opacity", "1");
        hero.style.setProperty("--hero-scale", "1");
        hero.style.setProperty("--bg-shift", "0px");
        hero.style.setProperty("--bg-scale", "1.06");
        return;
    }

    const wrapperTop = introWrapper.getBoundingClientRect().top;
    const progress = Math.min(Math.max(-wrapperTop / window.innerHeight, 0), 1);

    hero.style.setProperty("--hero-progress", progress);
    hero.style.setProperty("--hero-shift", `${progress * -96}px`);
    hero.style.setProperty("--hero-opacity", Math.max(1 - progress * 1.15, 0));
    hero.style.setProperty("--hero-scale", 1 - progress * 0.08);
    hero.style.setProperty("--bg-shift", `${progress * -36}px`);
    hero.style.setProperty("--bg-scale", 1.06 + progress * 0.06);
}

window.addEventListener(
    "scroll",
    () => {
        if (!ticking) {
            requestAnimationFrame(updateHeroParallax);
            ticking = true;
        }
    },
    { passive: true }
);
window.addEventListener("resize", updateHeroParallax);
prefersReducedMotion.addEventListener("change", updateHeroParallax);
updateHeroParallax();

if (!prefersReducedMotion.matches && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    const revealItems = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
}

// Contact form -> Google Sheets
const scriptURL = "https://script.google.com/macros/s/AKfycbyxDtTcOjjWxWiWWstFNNDOWEtcxwdGC6bRvTtWT1XMtzydpsXMfJrcEqAOPcxySXbEOQ/exec";
const contactForm = document.getElementById("contact-form");
const submitBtn = document.getElementById("submit-btn");
const statusMsg = document.getElementById("mesag");

if (contactForm && submitBtn && statusMsg) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        statusMsg.textContent = "";
        statusMsg.className = "";

        try {
            const response = await fetch(scriptURL, {
                method: "POST",
                body: new FormData(contactForm),
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            statusMsg.textContent = "Message sent successfully.";
            statusMsg.classList.add("is-success");
            contactForm.reset();
        } catch (error) {
            statusMsg.textContent = "Could not send message. Please email me directly.";
            statusMsg.classList.add("is-error");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Send message";
        }
    });
}
