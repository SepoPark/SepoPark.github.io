(() => {
  const form = document.querySelector("[data-entry-form]");
  if (!form) return;

  const title = form.elements.title;
  const slug = form.elements.slug;
  const date = form.elements.date;
  const output = document.querySelector("[data-generated-entry]");
  const status = document.querySelector("[data-copy-status]");
  let slugWasEdited = false;

  function slugify(value) {
    return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  }

  function quoted(value) {
    return JSON.stringify(String(value || ""));
  }

  function generate() {
    const values = new FormData(form);
    output.value = [
      "  {",
      `    slug: ${quoted(values.get("slug"))},`,
      `    title: ${quoted(values.get("title"))},`,
      `    date: ${quoted(values.get("date"))},`,
      `    category: ${quoted(values.get("category"))},`,
      `    status: ${quoted(values.get("status") || "In progress")},`,
      `    summary: ${quoted(values.get("summary"))},`,
      "    featured: false,",
      `    body: ${quoted(values.get("body"))},`,
      "  },",
    ].join("\n");
  }

  title.addEventListener("input", () => {
    if (!slugWasEdited) slug.value = slugify(title.value);
    generate();
  });
  slug.addEventListener("input", () => { slugWasEdited = true; slug.value = slugify(slug.value); generate(); });
  form.addEventListener("input", generate);
  form.addEventListener("change", generate);

  document.querySelector("[data-copy-entry]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = "Entry copied. Nothing has been uploaded.";
    } catch (_) {
      output.focus();
      output.select();
      status.textContent = "Select the highlighted entry and copy it manually.";
    }
  });

  document.querySelector("[data-download-entry]").addEventListener("click", () => {
    const blob = new Blob([output.value], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${slug.value || "portfolio-entry"}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
    status.textContent = "Entry downloaded. Nothing has been uploaded.";
  });

  document.querySelector("[data-reset-entry]").addEventListener("click", () => {
    form.reset();
    slugWasEdited = false;
    date.value = new Date().toISOString().slice(0, 10);
    generate();
    status.textContent = "";
  });

  date.value = new Date().toISOString().slice(0, 10);
  generate();
})();
