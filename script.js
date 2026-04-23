(function () {
  const header = document.querySelector(".site-header");
  const mobileToggle = document.querySelector(".mobile-toggle");
  const dropdown = document.querySelector(".has-dropdown");
  const dropdownTrigger = document.querySelector(".dropdown-trigger");
  const year = document.querySelector("[data-year]");
  const bottomBar = createBottomQuoteBar();

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  function updateHeader() {
    const hasScrolled = window.scrollY > 80;
    if (header) {
      header.classList.toggle("is-compact", hasScrolled);
    }
    if (bottomBar) {
      bottomBar.classList.toggle("is-visible", hasScrolled);
    }
  }

  function createBottomQuoteBar() {
    if (document.querySelector(".bottom-quote-bar")) {
      return document.querySelector(".bottom-quote-bar");
    }

    const bar = document.createElement("div");
    bar.className = "bottom-quote-bar";
    bar.setAttribute("aria-label", "Quick contact options");
    bar.innerHTML = `
      <div class="bottom-quote-inner">
        <a class="bottom-phone" href="https://www.facebook.com/profile.php?id=61573974861378" target="_blank" rel="noopener">Facebook</a>
        <button class="bottom-quote-btn" type="button" data-open-quote>Join Now</button>
      </div>`;
    document.body.appendChild(bar);
    return bar;
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (mobileToggle && header) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = header.classList.toggle("nav-open");
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  if (dropdownTrigger && dropdown) {
    dropdownTrigger.addEventListener("click", (event) => {
      if (window.matchMedia("(max-width: 980px)").matches) {
        event.preventDefault();
        const isOpen = dropdown.classList.toggle("is-open");
        dropdownTrigger.setAttribute("aria-expanded", String(isOpen));
      }
    });
  }

  initRevealAnimations();

  function initRevealAnimations() {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedMotion = reducedMotionQuery.matches;
    const canObserve = "IntersectionObserver" in window && !reducedMotion;
    const prepared = new WeakSet();

    if (!reducedMotion) {
      document.body.classList.add("motion-ready");
    }

    const observer = canObserve
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("reveal-visible");
                observer.unobserve(entry.target);
              }
            });
          },
          {
            threshold: 0.08,
            rootMargin: "0px 0px -12% 0px",
          }
        )
      : null;

    function select(root, selector) {
      const matches = [];
      if (root.matches && root.matches(selector)) {
        matches.push(root);
      }
      matches.push(...root.querySelectorAll(selector));
      return matches;
    }

    function shouldSkip(element) {
      return element.closest(".site-header, .site-footer, .bottom-quote-bar, .modal-backdrop, .quote-modal");
    }

    function reveal(element, variant = "reveal-up", delay = 0) {
      if (!element || prepared.has(element) || shouldSkip(element)) {
        return;
      }

      prepared.add(element);
      element.classList.add("reveal", variant);
      element.style.setProperty("--reveal-delay", `${delay}ms`);

      if (observer) {
        observer.observe(element);
      } else {
        element.classList.add("reveal-visible");
      }
    }

    function staggerChildren(root, selector, variant = "reveal-up") {
      select(root, selector).forEach((group) => {
        Array.from(group.children).forEach((child, index) => {
          reveal(child, variant, Math.min(index, 6) * 80);
        });
      });
    }

    function prepare(root = document) {
      select(root, ".page-hero .section-inner, .cta-band .section-inner").forEach((element) => {
        reveal(element, "reveal-up");
      });

      select(root, ".section-head").forEach((element) => {
        reveal(element, "reveal-up", 80);
      });

      staggerChildren(root, ".grid", "reveal-up");
      staggerChildren(root, ".service-gallery-grid", "reveal-scale");
      staggerChildren(root, ".feature-list, .contact-list", "reveal-up");

      select(root, ".split").forEach((split) => {
        Array.from(split.children).forEach((child, index) => {
          reveal(child, index % 2 === 0 ? "reveal-left" : "reveal-right", index * 80);
        });
      });

      select(root, ".contact-panel").forEach((panel) => {
        Array.from(panel.children).forEach((child, index) => {
          reveal(child, index % 2 === 0 ? "reveal-left" : "reveal-right", index * 80);
        });
      });

      select(root, ".placeholder-image").forEach((element) => {
        reveal(element, "reveal-scale");
      });
    }

    prepare();

    if ("MutationObserver" in window) {
      const mutationObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              prepare(node);
            }
          });
        });
      });

      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  }
})();
