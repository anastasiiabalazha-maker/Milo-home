(() => {
  const root = document.querySelector(".milo-agent");
  if (!root) return;

  const toggle = root.querySelector(".milo-agent-toggle");
  const panel = root.querySelector(".milo-agent-panel");
  const close = root.querySelector(".milo-agent-close");
  const answer = root.querySelector(".milo-agent-answer");
  const link = root.querySelector(".milo-agent-link");
  const form = root.querySelector(".milo-agent-ask");
  const input = root.querySelector("#milo-agent-question");

  const normalize = (value) => value.toLocaleLowerCase("pl").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");

  const catalog = [
    {
      name: "Stolik kawowy Nela",
      price: 1249,
      priceLabel: "1 249 zł",
      keywords: ["stolik kawowy", "stolik", "lawa", "nela"],
      detail: "To kompaktowy stolik z litego dębu o wymiarach 90 × 55 × 42 cm, z zaokrąglonymi krawędziami i olejowanym wykończeniem.",
      href: "index.html#bestsellery"
    },
    {
      name: "Sofa modułowa Mondo",
      price: 4890,
      priceLabel: "4 890 zł",
      keywords: ["sofa", "kanapa", "naroznik", "modulowa", "mondo", "boucle", "tapicerowana"],
      detail: "Moduły pozwalają dopasować układ do pokoju. Sofa ma miękką tkaninę bouclé i zdejmowane poduszki. Wymiary konkretnego układu sprawdź przed zakupem.",
      href: "index.html#bestsellery"
    },
    {
      name: "Łóżko drewniane Luna",
      price: 2549,
      priceLabel: "2 549 zł",
      keywords: ["lozko", "luna", "stelaz", "sypialnia", "spania"],
      detail: "Minimalistyczne łóżko z litego dębu ma naturalne olejowane wykończenie, a stelaż jest w zestawie. Wymiary sprawdź w szczegółach produktu.",
      href: "index.html#bestsellery"
    },
    {
      name: "Komoda Lento",
      price: 1890,
      priceLabel: "1 890 zł",
      keywords: ["komoda", "lento", "szuflada", "szuflady", "szafka", "przechowywanie"],
      detail: "Komoda z litego drewna oferuje praktyczne szuflady i naturalny rysunek słojów. To dobry wybór, gdy potrzebujesz dodatkowego miejsca do przechowywania.",
      href: "index.html#bestsellery"
    }
  ];

  const parseBudget = (question) => {
    const text = normalize(question);
    const match = text.match(/(?:do|ponizej|max(?:imum)?|maks(?:ymalnie)?|budzet(?:u|em)?|kwota(?: do)?|wydac(?: do)?)\s*(\d[\d\s]*(?:[,.]\d+)?)\s*(tys(?:iac|iace|iecy)?|k)?\s*(?:zl|pln)?/);
    if (!match) return null;
    const amount = Number(match[1].replace(/\s/g, "").replace(",", "."));
    const hasBudgetClue = /(?:zl|pln|tys|tysiac|\bk\b|budzet|kwota|ponizej|max|maksymalnie|wydac)/.test(text);
    if (!Number.isFinite(amount) || (!hasBudgetClue && amount < 100)) return null;
    return Math.round(amount * (match[2] ? 1000 : 1));
  };

  const setOpen = (open) => {
    panel.hidden = !open;
    root.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open) close.focus();
    else toggle.focus();
  };

  const showResult = (result) => {
    answer.textContent = result.text;
    if (!result.linkText) {
      link.hidden = true;
      delete link.dataset.product;
      return;
    }
    link.href = result.href || "index.html#bestsellery";
    link.textContent = result.linkText;
    link.hidden = false;
    if (result.product) link.dataset.product = result.product;
    else delete link.dataset.product;
  };

  const recommend = (question) => {
    const text = normalize(question.trim());
    const budget = parseBudget(question);
    const matches = catalog.map((product) => ({
      product,
      score: product.keywords.reduce((score, keyword) => score + (text.includes(normalize(keyword)) ? (keyword.length > 7 ? 8 : 5) : 0), 0)
    })).sort((a, b) => b.score - a.score);
    const chosen = matches[0]?.score > 0 ? matches[0].product : null;

    if (/(dostaw|wysyl|zwrot|reklamac|platn|zamowien|status)/.test(text)) {
      return { text: "Informacje o dostawie, zwrotach i zamówieniach znajdziesz w sekcji Najczęstsze pytania na stronie sklepu.", linkText: "Przejdź do najczęstszych pytań", href: "index.html#faq" };
    }

    if (chosen) {
      if (budget !== null && chosen.price > budget) {
        return { text: `${chosen.name} kosztuje ${chosen.priceLabel}, więc przekracza podany limit ${budget.toLocaleString("pl-PL")} zł. ${chosen.detail} W tym katalogu nie ma drugiego produktu z tej samej kategorii.`, product: chosen.name, linkText: "Sprawdź opis i recenzje produktu" };
      }
      const fit = budget === null ? "" : ` Mieści się w podanym limicie do ${budget.toLocaleString("pl-PL")} zł.`;
      return { text: `Najlepiej pasuje ${chosen.name} (${chosen.priceLabel}). ${chosen.detail}${fit}`, product: chosen.name, linkText: "Otwórz opis i recenzje produktu" };
    }

    if (/(maly salon|mala przestrzen|niewielki salon|maly pokoj)/.test(text)) {
      const nela = catalog[0];
      if (budget !== null && nela.price > budget) return { text: `Do małego salonu pasuje kompaktowy ${nela.name}, ale kosztuje ${nela.priceLabel}, czyli więcej niż podany limit. Jeśli szukasz sofy, wpisz „sofa” — sprawdzę dostępny model i jego cenę.`, product: nela.name, linkText: "Sprawdź stolik Nela" };
      return { text: `Do małego salonu mogę polecić ${nela.name} (${nela.priceLabel}). Ma 90 × 55 × 42 cm, więc łatwiej dopasować go do niewielkiej przestrzeni. Jeśli szukasz sofy, dopisz „sofa do małego salonu”.`, product: nela.name, linkText: "Otwórz opis i recenzje stolika" };
    }

    if (/(drewno|deb|litego|naturalny material)/.test(text)) {
      return { text: "W sklepie znajdziesz kilka drewnianych propozycji: stolik Nela z litego dębu, łóżko Luna z dębu i komodę Lento z litego drewna. Napisz, jakiego mebla szukasz i jaki masz budżet, a zawężę wybór.", product: "Stolik kawowy Nela", linkText: "Zobacz drewniane meble" };
    }

    if (budget !== null) {
      const affordable = catalog.filter((product) => product.price <= budget);
      if (!affordable.length) return { text: `W aktualnym katalogu najtańszy jest ${catalog[0].name} za ${catalog[0].priceLabel}, więc nie mieści się w limicie ${budget.toLocaleString("pl-PL")} zł. Podaj, jaki typ mebla Cię interesuje, a sprawdzę najlepsze dopasowanie.` };
      const list = affordable.map((product) => `${product.name} (${product.priceLabel})`).join(", ");
      const first = affordable[0];
      return { text: `Do ${budget.toLocaleString("pl-PL")} zł mieszczą się: ${list}. Jeśli zależy Ci na konkretnym pokoju lub materiale, dopisz to w pytaniu.`, product: first.name, linkText: "Zobacz opis pierwszej propozycji" };
    }

    if (/(sypialn|spania|lozko)/.test(text)) {
      const luna = catalog[2];
      return { text: `Do sypialni polecam ${luna.name} (${luna.priceLabel}). Jest wykonane z litego dębu, a stelaż jest w zestawie. Wymiary są podane w szczegółach produktu.`, product: luna.name, linkText: "Sprawdź opis i recenzje łóżka" };
    }

    if (/(salon|mebl|wybrac|wybor|polec|szukam|potrzebuje)/.test(text)) {
      return { text: "Mogę dobrać sofę modułową Mondo za 4 890 zł, stolik Nela za 1 249 zł, łóżko Luna za 2 549 zł albo komodę Lento za 1 890 zł. Napisz, do którego pokoju szukasz mebla, czego potrzebujesz i jaki masz budżet." };
    }

    return { text: "Znam aktualny katalog Milo Home. Napisz, jakiego mebla szukasz, do jakiego pokoju i w jakim budżecie — na przykład: „sofa do salonu do 5000 zł” albo „drewniany stolik do małego salonu”." };
  };

  const ask = (question) => {
    const value = question.trim();
    if (!value) {
      showResult({ text: "Wpisz, jakiego mebla szukasz, do jakiego pokoju albo jaki masz budżet." });
      input.focus();
      return;
    }
    showResult(recommend(value));
  };

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => setOpen(false));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ask(input.value);
  });

  root.querySelectorAll("[data-milo-topic]").forEach((button) => {
    button.addEventListener("click", () => {
      const topics = { sofa: "sofa do salonu", small: "urządzam mały salon", wood: "jak dbać o drewno" };
      input.value = topics[button.dataset.miloTopic] || "";
      ask(input.value);
    });
  });

  link.addEventListener("click", (event) => {
    const productName = link.dataset.product;
    if (!productName || window.location.pathname.endsWith("/blog.html")) return;
    const trigger = Array.from(document.querySelectorAll("[data-product]")).find((button) => button.dataset.product === productName);
    if (trigger) {
      event.preventDefault();
      trigger.click();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });
})();
