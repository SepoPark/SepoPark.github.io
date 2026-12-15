# Adding a blog post

Every blog entry is one object in `activities.js`.

1. Open `content/activities.js` in GitHub's authenticated editor.
2. Copy an existing object, including its braces and final comma.
3. Paste the copy immediately after `window.ACTIVITIES = [` so the newest post
   appears first.
4. Replace `slug`, `title`, `date`, `category`, `status`, `summary`, and `body`.
5. Commit the change.

Use one of the existing categories—`Research`, `Writing`, `Interactive Note`, or
`Creative`—when possible. Basic Markdown is supported in the body. The browser
renders it through a limited text-safe renderer rather than executable HTML.

There is no public author tool, upload form, token, or publishing API. Publishing
always requires repository write access through GitHub.
