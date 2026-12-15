(() => {
  const activities = Array.isArray(window.ACTIVITIES) ? [...window.ACTIVITIES] : [];
  activities.sort((a, b) => String(b.date).localeCompare(String(a.date)));

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  function formatDate(value) {
    if (!value) return "Undated";
    const date = new Date(`${value}T00:00:00Z`);
    return new Intl.DateTimeFormat("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(date);
  }

  function activityHref(activity) {
    return activity.externalPath || `/activity/?id=${encodeURIComponent(activity.slug)}`;
  }

  function makePost(activity) {
    const article = document.createElement("article");
    article.className = "post-entry";

    const meta = document.createElement("div");
    meta.className = "post-meta";
    const category = document.createElement("span");
    category.className = "post-category";
    category.textContent = activity.category;
    const date = document.createElement("time");
    date.dateTime = activity.date;
    date.textContent = formatDate(activity.date);
    meta.append(category, date);

    const heading = document.createElement("h2");
    const titleLink = document.createElement("a");
    titleLink.href = activityHref(activity);
    titleLink.textContent = activity.title;
    heading.append(titleLink);

    const summary = document.createElement("p");
    summary.textContent = activity.summary;

    const link = document.createElement("a");
    link.className = "post-link";
    link.href = activityHref(activity);
    link.textContent = activity.externalPath ? "Open interactive note" : "Read post";

    article.append(meta, heading, summary, link);
    return article;
  }

  function renderList(container, list) {
    container.replaceChildren();
    const limit = Number(container.dataset.limit || 0);
    const shown = limit > 0 ? list.slice(0, limit) : list;
    if (!shown.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "There are no posts in this category yet.";
      container.append(empty);
      return;
    }
    shown.forEach((activity) => container.append(makePost(activity)));
  }

  document.querySelectorAll("[data-count]").forEach((element) => {
    const category = element.dataset.count;
    element.textContent = category === "All" ? activities.length : activities.filter((item) => item.category === category).length;
  });

  document.querySelectorAll("[data-activity-list]").forEach((container) => {
    const fixedCategory = container.dataset.category;
    renderList(container, fixedCategory ? activities.filter((item) => item.category === fixedCategory) : activities);
  });

  const collection = document.querySelector("[data-collection]");
  if (collection) {
    const list = collection.querySelector("[data-activity-list]");
    const search = collection.querySelector("[data-activity-search]");
    const buttons = [...collection.querySelectorAll("[data-category-filter]")];
    const requested = new URLSearchParams(location.search).get("category") || "All";
    let activeCategory = buttons.some((button) => button.dataset.categoryFilter === requested) ? requested : "All";

    function updateCollection() {
      const query = (search?.value || "").trim().toLowerCase();
      const filtered = activities.filter((item) => {
        const categoryMatches = activeCategory === "All" || item.category === activeCategory;
        const text = `${item.title} ${item.summary} ${item.category} ${item.status}`.toLowerCase();
        return categoryMatches && text.includes(query);
      });
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.categoryFilter === activeCategory)));
      renderList(list, filtered);
    }

    buttons.forEach((button) => button.addEventListener("click", () => {
      activeCategory = button.dataset.categoryFilter;
      updateCollection();
    }));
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
        if (/^(https?:\/\/|mailto:|\/|#)/.test(href)) {
          const link = document.createElement("a"); link.href = href; link.textContent = label; parent.append(link);
        } else parent.append(document.createTextNode(label));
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
        const codeLines = [];
        index += 1;
        while (index < lines.length && !lines[index].startsWith("```")) { codeLines.push(lines[index]); index += 1; }
        const pre = document.createElement("pre"); const code = document.createElement("code");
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
      detail.replaceChildren();
      const title = document.createElement("h1"); title.textContent = "Post not found";
      const copy = document.createElement("p"); copy.textContent = "This post may have moved or is not published yet.";
      const back = document.createElement("a"); back.className = "post-link"; back.href = "/activities/"; back.textContent = "Browse all posts";
      detail.append(title, copy, back);
    } else {
      document.title = `${activity.title} — Joseph Park`;
      detail.querySelector("[data-detail-category]").textContent = activity.category;
      detail.querySelector("[data-detail-title]").textContent = activity.title;
      detail.querySelector("[data-detail-summary]").textContent = activity.summary;
      const date = detail.querySelector("[data-detail-date]"); date.textContent = formatDate(activity.date); date.dateTime = activity.date;
      detail.querySelector("[data-detail-status]").textContent = activity.status;
      renderMarkdown(activity.body, detail.querySelector("[data-detail-body]"));
    }
  }
})();
