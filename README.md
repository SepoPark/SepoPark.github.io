# Joseph Park's Blog

A build-free personal blog for Joseph's activities, writing, research, and
interactive explanations. GitHub Pages serves the HTML, CSS, JavaScript, and
content files directly.

## Add or edit a post

Posts live in `content/activities.js`. To add one, copy an existing object,
paste it directly after `window.ACTIVITIES = [`, and replace its fields and
body. Commit the change through GitHub; the home page, archive, category counts,
and post page update automatically.

There is no public authoring or upload page. Only a GitHub account with write
access to this repository can publish changes.

See `content/README.md` for the content format.

## Preview locally

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.
