(() => {
  const activities = Array.isArray(window.ACTIVITIES) ? window.ACTIVITIES : [];

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("portfolio-theme", theme);
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.textContent = theme === "dark" ? "Light mode" : "Dark mode";
      button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
    });
  }

  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  });

  document.querySelectorAll("[data-year]").forEach((element) => { element.textContent = new Date().getFullYear(); });

  function formatDate(value) {
    if (!value) return "Undated";
    const date = new Date(`${value}T00:00:00Z`);
    return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(date);
  }

  function activityHref(activity) {
    return activity.externalPath || `/activity/?id=${encodeURIComponent(activity.slug)}`;
  }

  function makeActivityCard(activity) {
    const link = document.createElement("a");
    link.className = "activity-card";
    link.href = activityHref(activity);
    link.dataset.category = activity.category;

    const top = document.createElement("div");
    top.className = "activity-card-top";
    const category = document.createElement("span");
    category.textContent = activity.category;
    const date = document.createElement("time");
    date.dateTime = activity.date;
    date.textContent = formatDate(activity.date);
    top.append(category, date);

    const title = document.createElement("h3");
    title.textContent = activity.title;
    const summary = document.createElement("p");
    summary.textContent = activity.summary;
    const foot = document.createElement("div");
    foot.className = "activity-card-foot";
    const status = document.createElement("span");
    status.textContent = activity.status;
    const action = document.createElement("span");
    action.textContent = activity.externalPath ? "Open experience" : "Read entry";
    foot.append(status, action);
    link.append(top, title, summary, foot);
    return link;
  }

  function renderList(container, list) {
    container.replaceChildren();
    const limit = Number(container.dataset.limit || 0);
    const shown = limit > 0 ? list.slice(0, limit) : list;
    if (!shown.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No activities match this view yet.";
      container.append(empty);
      return;
    }
    shown.forEach((activity) => container.append(makeActivityCard(activity)));
  }

  document.querySelectorAll("[data-activity-list]").forEach((container) => {
    const fixedCategory = container.dataset.category;
    renderList(container, fixedCategory ? activities.filter((item) => item.category === fixedCategory) : activities);
  });

  const collection = document.querySelector("[data-collection]");
  if (collection) {
    const list = collection.querySelector("[data-activity-list]");
    const search = collection.querySelector("[data-activity-search]");
    const buttons = [...collection.querySelectorAll("[data-category-filter]")];
    const initialCategory = new URLSearchParams(location.search).get("category") || "All";
    let activeCategory = buttons.some((button) => button.dataset.categoryFilter === initialCategory) ? initialCategory : "All";

    function updateCollection() {
      const query = (search?.value || "").trim().toLowerCase();
      const filtered = activities.filter((item) => {
        const categoryMatches = activeCategory === "All" || item.category === activeCategory;
        const haystack = `${item.title} ${item.summary} ${item.category} ${item.status}`.toLowerCase();
        return categoryMatches && haystack.includes(query);
      });
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.categoryFilter === activeCategory)));
      renderList(list, filtered);
    }

    buttons.forEach((button) => button.addEventListener("click", () => { activeCategory = button.dataset.categoryFilter; updateCollection(); }));
    search?.addEventListener("input", updateCollection);
    updateCollection();
  }

  function appendInline(parent, text) {
    const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(([^)]+)\))/g;
    let cursor = 0;
    for (const match of text.matchAll(pattern)) {
      if (match.index > cursor) parent.append(document.createTextNode(text.slice(cursor, match.index)));
      const token = match[0];
      if (token.startsWith("`")) {
        const code = document.createElement("code"); code.textContent = token.slice(1, -1); parent.append(code);
      } else if (token.startsWith("**")) {
        const strong = document.createElement("strong"); strong.textContent = token.slice(2, -2); parent.append(strong);
      } else if (token.startsWith("*")) {
        const em = document.createElement("em"); em.textContent = token.slice(1, -1); parent.append(em);
      } else {
        const labelEnd = token.indexOf("](");
        const label = token.slice(1, labelEnd);
        const href = token.slice(labelEnd + 2, -1);
        const safe = /^(https?:\/\/|mailto:|\/|#)/.test(href);
        if (safe) { const link = document.createElement("a"); link.href = href; link.textContent = label; parent.append(link); }
        else parent.append(document.createTextNode(label));
      }
      cursor = match.index + token.length;
    }
    if (cursor < text.length) parent.append(document.createTextNode(text.slice(cursor)));
  }

  function renderMarkdown(text, container) {
    container.replaceChildren();
    const lines = String(text || "").replace(/\r/g, "").split("\n");
    let index = 0;
    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) { index += 1; continue; }
      if (line.startsWith("```")) {
        const language = line.slice(3).trim();
        const codeLines = [];
        index += 1;
        while (index < lines.length && !lines[index].startsWith("```")) { codeLines.push(lines[index]); index += 1; }
        const pre = document.createElement("pre"); const code = document.createElement("code");
        if (language) code.dataset.language = language;
        code.textContent = codeLines.join("\n"); pre.append(code); container.append(pre); index += 1; continue;
      }
      const heading = line.match(/^(#{2,4})\s+(.+)$/);
      if (heading) { const element = document.createElement(`h${heading[1].length}`); appendInline(element, heading[2]); container.append(element); index += 1; continue; }
      if (/^[-*]\s+/.test(line)) {
        const list = document.createElement("ul");
        while (index < lines.length && /^[-*]\s+/.test(lines[index])) { const item = document.createElement("li"); appendInline(item, lines[index].replace(/^[-*]\s+/, "")); list.append(item); index += 1; }
        container.append(list); continue;
      }
      if (/^\d+\.\s+/.test(line)) {
        const list = document.createElement("ol");
        while (index < lines.length && /^\d+\.\s+/.test(lines[index])) { const item = document.createElement("li"); appendInline(item, lines[index].replace(/^\d+\.\s+/, "")); list.append(item); index += 1; }
        container.append(list); continue;
      }
      if (line.startsWith("> ")) { const quote = document.createElement("blockquote"); appendInline(quote, line.slice(2)); container.append(quote); index += 1; continue; }
      const paragraphLines = [line.trim()];
      index += 1;
      while (index < lines.length && lines[index].trim() && !/^(#{2,4})\s+|^[-*]\s+|^\d+\.\s+|^>\s+|^```/.test(lines[index])) { paragraphLines.push(lines[index].trim()); index += 1; }
      const paragraph = document.createElement("p"); appendInline(paragraph, paragraphLines.join(" ")); container.append(paragraph);
    }
  }

  const detail = document.querySelector("[data-activity-detail]");
  if (detail) {
    const id = new URLSearchParams(location.search).get("id");
    const activity = activities.find((item) => item.slug === id);
    if (!activity) {
      detail.innerHTML = "";
      const title = document.createElement("h1"); title.textContent = "Activity not found";
      const copy = document.createElement("p"); copy.textContent = "This entry may have moved or is not published yet.";
      const back = document.createElement("a"); back.className = "button"; back.href = "/activities/"; back.textContent = "Browse activities";
      detail.append(title, copy, back);
    } else {
      document.title = `${activity.title} — Joseph Park`;
      const category = detail.querySelector("[data-detail-category]");
      const title = detail.querySelector("[data-detail-title]");
      const summary = detail.querySelector("[data-detail-summary]");
      const date = detail.querySelector("[data-detail-date]");
      const status = detail.querySelector("[data-detail-status]");
      const body = detail.querySelector("[data-detail-body]");
      category.textContent = activity.category;
      title.textContent = activity.title;
      summary.textContent = activity.summary;
      date.textContent = formatDate(activity.date); date.dateTime = activity.date;
      status.textContent = activity.status;
      renderMarkdown(activity.body, body);
    }
  }
})();
