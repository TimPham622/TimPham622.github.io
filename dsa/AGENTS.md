# DSA Guide authoring rules

- All technical DSA diagrams MUST originate in PGF/TikZ, including trees, arrays, graphs, linked lists, stacks and flowcharts. Never hand-author SVG, use Mermaid, draw with HTML/CSS/canvas, or substitute raster diagrams.
- Use heap or array JSON fences for repetitive numeric structures; these must generate TikZ. Use raw tikz fences with descriptive alt text for custom diagrams. Use the shared muted blue/amber palette, annotated indices and styles in scripts/dsa-tikz.mjs.
- Compile diagrams at build time. SVG is allowed only as an output of the TeX compilation pipeline. Never edit generated SVG or gh-pages files as source.
- Use Markdown, KaTeX, lettered sections, worked examples and original problem-driven explanations. No exercises or generic prologues. Assume SACE Stage 2 Methods and Specialist Mathematics but no university mathematics.
- Run npm run test:dsa and npm run build:dsa before publishing. Fail rather than silently falling back to handwritten SVG. See README.md in this directory.

- Add contextual commentary naturally when history, real applications, people, connections or technical curiosities help the reader. Use the `context` JSON fence with original commentary and concise, factual, encyclopaedic captions. Do not add filler, repeat the lesson or force one box per section.
- Exception to TikZ-only diagrams: genuine contextual photographs from Wikimedia Commons are allowed only through the context component and reviewed `dsa/media/manifest.json`. Verify creator, file page, licence, dimensions, original download URL and checksum. Serve local, unmodified files and show attribution and licence next to the caption. Never hotlink photos or use photographs as substitutes for technical diagrams. Raw image embeds and hand-authored SVG remain prohibited.

- Every HTML page under /DSA-Guide/ must use the identical shared academic header in dsa/templates/header.html, including the guide index, chapter indexes and all current or future articles. Create articles as Markdown in dsa/content/ and let scripts/build-dsa.mjs generate them; never create independent HTML pages or duplicate the header in article source. The build must verify the shared header appears exactly once before the layout on every route.

- When a lesson explicitly calls for linked LeetCode worked problems, use original summaries and examples, link official problems, and put complete solutions inside closed-by-default `::: solution Show worked solution` blocks. Keep the general no-exercises rule for other lessons unless explicitly requested.

- Foundations precede Data Structures. Algorithm analysis must assume no prior knowledge of named algorithms or data structures, introduce input size and operation counts before asymptotic notation, derive growth from code, distinguish bounds from input-dependent cases, and state total/auxiliary/output space conventions. Do not add practice problems unless explicitly requested.
