# Adding a DSA guide

Run npm ci once, then npm run build:dsa. Serve build/ locally, e.g. python3 -m http.server 8000 --directory build, and open http://localhost:8000/DSA-Guide/.

- Add a chapter at dsa/content/Chapter/index.md.
- Add a lesson at dsa/content/Chapter/Lesson.md. It becomes /DSA-Guide/Chapter/Lesson/.
- Use an existing chapter directory or make a new one. Each directory needs its own index.md.
- Each page starts with simple front matter: title (required), order (optional integer), group (optional sidebar group on chapters).
- Use Markdown headings, tables, links, fenced cpp/python code, inline $...$ and display $$...$$ (on separate lines). Code is highlighted at build time. Raw HTML is escaped.
- Use lettered level-two headings, e.g. ## A. Introduction, and level-three subheadings.
- Callouts begin with ::: example Title, ::: definition Title, ::: rule Title, ::: note Title or ::: why Title and end with ::: on its own line. Examples are numbered automatically.
- Static tree and array diagrams use a fenced heap block containing JSON: {"values":[9,5,7],"highlight":[0],"caption":"A max-heap."}. Optional arrayOnly: true draws only the array. Highlight indices refer to zero-based array positions. Values must be finite numbers; diagrams support 1–15 nodes.
- Only actual Markdown pages appear in navigation. Chapter and guide contents lists are generated automatically. No placeholder or broken links.
- Content and illustrations should be original. Start with the problem or concept, derive the mechanism, use worked examples, and introduce mathematical notation when it helps. No exercises or generic prologues.

The guide is generated independently of React and the CMS. npm run build includes it automatically. Do not edit generated files in build/ or gh-pages.
