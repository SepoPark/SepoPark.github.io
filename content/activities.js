/*
  Joseph's portfolio content lives here.

  To add a page:
  1. Open /create/ on the website.
  2. Paste your activity text and fill in the short fields.
  3. Copy the generated object.
  4. Paste it directly below the opening `[` on the next line.

  Keep the comma after each object. The newest entry should go first.
*/

window.ACTIVITIES = [
  {
    slug: "book-writing",
    title: "Book writing",
    date: "2026-12-15",
    category: "Writing",
    status: "In progress",
    summary: "A home for the book project, including its premise, drafts, excerpts, and the process behind the writing.",
    featured: true,
    body: String.raw`## About this project

I am developing a long-form writing project. This page is where I can share the parts of that process I want to make public: the central idea, progress notes, selected excerpts, and what I learn while writing.

## What will appear here

- The title and premise when they are ready to share
- Notes about characters, structure, or research
- Selected excerpts and revisions
- Milestones from early drafts to a finished work

This entry is intentionally broad for now. It can be replaced with the real book description by pasting the new text into the page maker.`,
  },
  {
    slug: "calculus-of-variations",
    title: "Shake a function, not a number",
    date: "2026-11-17",
    category: "Interactive Note",
    status: "Published",
    summary: "An interactive introduction to calculus of variations through a curve that can be reshaped and shaken.",
    externalPath: "/notes/calculus-of-variations/",
    body: String.raw`## An idea you can manipulate

Ordinary calculus asks what happens when a number moves a little. This note asks what happens when an entire function changes shape.

The reader can drag the base curve, choose a variation, and watch the arc-length functional respond.`,
  },
  {
    slug: "intrinsic-quantum-geometry",
    title: "From Berry curvature to intrinsic quantum geometry",
    date: "2026-11-16",
    category: "Research",
    status: "Research manuscript",
    summary: "An investigation of how local quantum-state geometry, topology, and intrinsic curvature meet in a spin-1 synthetic monopole.",
    body: String.raw`## Project overview

This research project studies how local quantum-state geometry, topology, and intrinsic curvature meet in a spin-1 synthetic monopole.

Detailed project notes, methods, and results can be added here when they are ready for a public portfolio page.`,
  },
  {
    slug: "electromagnetic-potential-as-connection",
    title: "Electromagnetic potential as a connection",
    date: "2026-11-16",
    category: "Research",
    status: "Exploratory report",
    summary: "A geometric reading of electromagnetic potential through local gauge symmetry, principal bundles, connections, and curvature.",
    body: String.raw`## Project overview

This exploratory report reads electromagnetic potential geometrically through local gauge symmetry, principal bundles, connections, and curvature.

The page can grow with a concise motivation, diagrams, the argument, and a careful account of what is established and what remains exploratory.`,
  },
];
