# DSA Guide authoring rules

- All DSA diagrams MUST originate in PGF/TikZ, including trees, arrays, graphs, linked lists, stacks and flowcharts. Never hand-author SVG, use Mermaid, draw with HTML/CSS/canvas, or substitute raster diagrams.
- Use heap or array JSON fences for repetitive numeric structures; these must generate TikZ. Use raw tikz fences with descriptive alt text for custom diagrams. Use the shared muted blue/amber palette, annotated indices and styles in scripts/dsa-tikz.mjs.
- Compile diagrams at build time. SVG is allowed only as an output of the TeX compilation pipeline. Never edit generated SVG or gh-pages files as source.
- Use Markdown, KaTeX, lettered sections, worked examples and original problem-driven explanations. No exercises or generic prologues. Assume SACE Stage 2 Methods and Specialist Mathematics but no university mathematics.
- Run npm run test:dsa and npm run build:dsa before publishing. Fail rather than silently falling back to handwritten SVG. See README.md in this directory.
