(() => {
  const root = document.querySelector(".milo-agent");
  if (!root) return;

  const toggle = root.querySelector(".milo-agent-toggle");
  const panel = root.querySelector(".milo-agent-panel");
  const close = root.querySelector(".milo-agent-close");
  const answer = root.querySelector(".milo-agent-answer");
  const link = root.querySelector(".milo-agent-link");
  const advice = {
    sofa: {
      text: "Zacznij od wymiarów miejsca i drogi wniesienia. Potem dobierz głębokość siedziska oraz tkaninę do codziennego używania.",
      label: "Odkryj meble do domu",
      href: "index.html#bestsellery"
    },
    small: {
      text: "Najpierw zaplanuj wygodne przejścia. Lekkie meble na nóżkach i dobre wykorzystanie światła pomogą zachować przestronność.",
      label: "Zobacz poradnik małego salonu",
      href: "blog.html#maly-salon"
    },
    wood: {
      text: "Kurz usuwaj miękką ściereczką, a rozlane płyny wycieraj od razu. Środki dobieraj do olejowanego lub lakierowanego wykończenia.",
      label: "Czytaj o pielęgnacji drewna",
      href: "blog.html#meble-debowe"
    }
  };

  const setOpen = (open) => {
    panel.hidden = !open;
    root.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open) close.focus();
    else toggle.focus();
  };

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => setOpen(false));
  root.querySelectorAll("[data-milo-topic]").forEach((button) => {
    button.addEventListener("click", () => {
      const tip = advice[button.dataset.miloTopic];
      if (!tip) return;
      answer.textContent = tip.text;
      link.href = tip.href;
      link.textContent = tip.label;
      link.hidden = false;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });
})();
