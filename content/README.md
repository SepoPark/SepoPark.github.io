# Adding an activity

The portfolio is data-driven. Every card and activity page comes from one object
inside `activities.js`; the HTML layout does not need to be edited.

## Easiest method

1. Open `https://sepopark.github.io/create/`.
2. Enter a title, category, summary, date, and status.
3. Paste the activity text into the large content box. Basic Markdown is supported.
4. Choose **Copy entry**.
5. Follow the link to the authenticated GitHub editor for `content/activities.js`.
6. Paste the new object immediately after `window.ACTIVITIES = [` so the newest entry is first.
7. Commit the change. The homepage, Activities page, category filters, and detail
   page will update automatically.

The page maker uses JSON encoding so pasted text remains data, not executable
code. The website then displays it through a limited, text-safe Markdown
renderer.

The page maker cannot upload or publish anything. It makes the entry entirely in
your browser. A live update still requires a GitHub account with write access to
this repository to commit the generated entry. Repository permissions—not the
visibility of the author-tools URL—protect publishing.
