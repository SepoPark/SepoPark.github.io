# Joseph Park — Portfolio & Journal

A build-free personal portfolio for Joseph's activities, writing, research, and
interactive explanations. GitHub Pages serves the HTML, CSS, JavaScript, and
content files directly; there is no server or upload API.

## Add an activity

1. Open `https://sepopark.github.io/create/`.
2. Paste the activity text and fill in the short fields.
3. Copy the generated entry.
4. Open the authenticated GitHub editor linked by the page.
5. Paste the entry at the top of `content/activities.js` and commit.

The author tool only generates text locally in the browser. It cannot upload or
publish. Only a GitHub account with write access to this repository can change
the live site.

See `content/README.md` for the content format.

## Preview locally

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.
