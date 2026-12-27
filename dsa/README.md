# DSA Guide authoring

For repository-wide conventions, see [CONTRIBUTING.md](../CONTRIBUTING.md) and the [root README](../README.md). The guide builder stays at `scripts/build-dsa.mjs`; its diagram and context helpers live in `scripts/dsa/`. Preserve the custom Markdown fences and math delimiters; Prettier intentionally excludes lesson Markdown. Update this guide and its authoring rules when build or rendering conventions change.

Install a TeX distribution with TikZ and standalone, plus Poppler (pdftocairo), and run npm ci once, then npm run build:dsa. Serve build/ locally, e.g. python3 -m http.server 8000 --directory build, and open http://localhost:8000/DSA-Guide/.

- Add a chapter at dsa/content/Chapter/index.md.
- Add a lesson at dsa/content/Chapter/Lesson.md. It becomes /DSA-Guide/Chapter/Lesson/.
- Use an existing chapter directory or make a new one. Each directory needs its own index.md.
- Each page starts with simple front matter: title (required), order (optional integer), group (optional sidebar group on chapters). To preserve a moved route, use `redirect: Target/Route` and a fallback Markdown link on the old page. Redirects retain query strings and fragments with JavaScript and stay out of navigation and the sitemap. Targets must be existing canonical non-redirect pages.
- Use Markdown headings, tables, links, fenced cpp/python code, inline $...$ and display $$...$$ (on separate lines). Code is highlighted at build time. Raw HTML is escaped.
- Use lettered level-two headings, e.g. ## A. Introduction, and level-three subheadings. Keep subheadings for substantial distinct topics; consolidate adjacent explanations that fit under one heading. Keep separate C++17 and Python implementation headings.
- When merging or removing an existing subheading, keep its original fragment at the same location using a standalone `<!-- dsa-anchor: old-heading-id -->` comment on its own line, surrounded by blank lines. This renders an invisible link target, not a heading or contents entry. Use the original generated ID (including any numeric suffix); duplicate IDs fail the build.
- Callouts begin with ::: example Title, ::: definition Title, ::: rule Title, ::: note Title or ::: why Title and end with ::: on its own line. Examples are numbered automatically.
- Static tree and array diagrams compile through TikZ. Use a fenced heap block containing JSON: {"values":[9,5,7],"highlight":[0],"caption":"A max-heap."}. Optional arrayOnly: true draws only the array. Highlight indices refer to zero-based array positions. Values must be finite numbers; diagrams support 1–15 nodes.
- Only actual Markdown pages appear in navigation. Chapter and guide contents lists are generated automatically. No placeholder or broken links.
- Content and illustrations should be original. State the concept directly, then introduce the problem and derive the mechanism, use worked examples, and introduce mathematical notation when it helps. No exercises or generic prologues.

The guide is generated independently of React and the CMS. npm run build includes it automatically. Do not edit generated files in build/ or gh-pages.

## Writing voice and editorial revisions

Use plain text in lesson bodies: do not use Markdown bold or italics in prose, lists, tables, callout bodies or worked solutions. Keep headings, generated instructional titles, mathematical notation, inline code, fenced blocks, captions and links unchanged.

Every chapter introduction, individual lesson and major conceptual subsection must open with a plain explanation of what the topic is or does, before any analogy or example. Keep it under 40 words, normally one short sentence: "Binary search repeatedly halves a sorted search range." Continue in the conversational lecturer voice after that. Keep existing formal definitions and the owner's writing verbatim; do not repeat an opening that already explains the concept. This rule does not apply to individual LeetCode problems or their solutions.

Write the explanatory body as though a lecturer is working through the example with the reader. Use natural first-person language ("I'd approach this by", "we can see") and contractions where they fit. Let paragraphs follow the reasoning rather than a fixed length or sentence pattern. Avoid rhetorical questions, tangents, informal asides and repetition. Keep formal definitions, complexity tables, mathematical proofs and notation precise and unchanged in style-only revisions.

For example, instead of "Compare the target with the middle entry. If the middle value is too small, every preceding entry is too small", write "I'd compare the target with the middle entry. When that entry is too small, we can see that every earlier entry must also be too small, so we don't need to check any of them individually."

Preserve the owner's own wording verbatim, including punctuation and grammar. Review commit history and line-level blame when available; leave uncertain authorship alone, particularly in the Heaps and Algorithm Analysis chapters. A prose-only revision does not change front matter, headings, code, worked-problem statements, proofs, tables, diagrams, image captions or links. Follow [the agent instructions](AGENTS.md) for the full editing rules.

## Mandatory TikZ diagrams

Every static DSA diagram must be authored in TikZ, including trees, arrays, graphs, linked lists, stacks and flowcharts. No hand-authored SVG, HTML image tags or Markdown image embeds. SVG is permitted solely as the compiled output of TikZ. Use a heap or array JSON fence for repeated numeric structures (array fences draw only the array), or a raw TikZ fence for custom diagrams. Raw fences require descriptive alt text on the opening line. For example:

~~~tikz A directed edge from A to B
\begin{tikzpicture}
  \node[dsa node] (a) {A};
  \node[dsa node, right=of a] (b) {B};
  \draw[dsa arrow] (a) -- (b);
\end{tikzpicture}
~~~

The shared preamble defines dsa node, dsa cell, dsa highlight, dsa index, dsa edge and dsa arrow. All diagrams compile at build time using pdflatex with shell escape disabled and pdftocairo. Generated SVG and TeX are written to assets/diagrams; no browser JavaScript is needed. Only compile trusted repository-authored TeX. Identical diagrams are compiled once per build; the full repository guide test and CLI builds share a persistent cache of verified outputs by default. On Ubuntu install texlive-latex-extra, texlive-pictures and poppler-utils. On macOS install MacTeX and Poppler (brew install poppler); ensure pdflatex is on PATH.

GitHub Actions validates the entire repository on source changes, manual or scheduled runs, and changes without a successfully verified main base. Eligible documentation-only and lesson Markdown changes use focused routes on both pull requests and main pushes. On main pushes that affect the guide (or a normal manual dispatch), it then publishes only DSA-Guide/ to gh-pages and requests a Pages build. The browser fixture build is isolated in build-ci/; only its DSA subtree is published. If the Pages request or branch update is denied, inspect the workflow and configure WEBSITE_PUBLISH_TOKEN in this repository (fine-grained token with Contents and Pages write access). Existing portfolio and CMS blog files are preserved.

## Building small systems

The [Building small systems](/DSA-Guide/Systems-in-Practice/) Applications chapter adds three integrated lessons after Advanced topics: LRU cache, matching engine (limit-order book) and task scheduler. Each is a standalone Markdown article with lettered teaching sections, a single pseudocode derivation and C++17/Python implementations with hidden runnable test blocks. The source examples are checked by `scripts/system-implementations.test.mjs`, which compiles and runs the C++17 programs and runs their Python counterparts. Keep the examples aligned with their declared API and complexity assumptions when editing them. No additional JavaScript visualiser is required.

## Navigation

The sidebar and chapter/group sections start expanded. Readers can collapse them independently; preferences are saved locally in their browser across guide pages. Native details controls work without JavaScript; the full sidebar toggle and persistence use the small navigation.js asset. The guide remains static.

When the full sidebar is hidden, its entire layout column disappears; a small fixed arrow at the left edge restores it. Individual section preferences are retained when reopening. Previous and next page links appear above and below the article, in depth-first chapter/lesson order. The first and last pages omit unavailable links.

The shared academic header appears on every guide page, scrolls normally, and links to the guide contents, GitHub repository and portfolio home. Its navigation toggle shares the saved sidebar state with the left-edge arrow. The sidebar no longer repeats the guide title.

## Contextual commentary, photographs and software screenshots

Use a fenced context block with JSON. The title and paragraphs are required, while image, caption and reference are optional (caption is required when image is present). All text is escaped. Example:

~~~context
{"title":"A practical connection","image":"dijkstra","caption":"Edsger W. Dijkstra, Dutch computer scientist.","paragraphs":["A min-heap can help select the next vertex in Dijkstra's shortest-path algorithm."],"reference":{"label":"Further reading","url":"https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm"}}
~~~

Use original, concise captions and explanatory paragraphs. Prefer familiar computing systems such as browsers, file managers, photo editors, shared printers, home routers and online services. Explain the feature a reader recognises and how the data structure helps implement it. Keep relevant historical photographs of computer scientists. Avoid unrelated analogies and repetitive simplification disclaimers; use relevant everyday and mathematical analogies in ordinary teaching prose alongside documented computing examples. Verify specific software implementation claims against technical documentation or source code. Add commentary only where it helps. Genuine screenshots and photographs float to the right on wide screens, stack on small screens and include visible creator, Commons file and licence links.

Every contextual image must be a reviewed entry in dsa/media/manifest.json with its original Commons download URL, SHA-1, dimensions, alt text, filename, file page, creator and licence. The builder uses a local source photo if available, otherwise downloads and verifies the original JPEG or PNG at build time, caches it in dsa/media and copies it into the generated assets/photos directory. For PNG software screenshots, set kind to screenshot in the manifest. The verifier checks the format, PNG dimensions and SHA-1, and the caption labels the credit as Screenshot. Commit original image files to the source repository when convenient; the deployed gh-pages branch always includes the verified local copy. Browser requests never contact Wikimedia for photographs. The build fails if a required photo cannot be verified. Technical diagrams still require TikZ; no generic Markdown image embeds or raw SVG.

Contextual images retain their individual licences (not the repository's code licence).

## Shared header (all pages)

The single header template is `dsa/templates/header.html`. The generator inserts it automatically into every route derived from `dsa/content/`, including the guide homepage, chapter indexes and all future lessons. Do not add header markup or separate HTML files to an article. Edit the template once to change every page. Each build validates that every generated page has exactly one identical header before the sidebar/article layout; tests also check newly discovered lessons. Existing design, links and navigation behaviour are unchanged.

## Hidden implementation tests

Keep implementation listings free of assertions and test-only drivers. The original source and automated checks retain the tests in adjacent Markdown fences:

~~~~markdown
~~~python
def square(x):
    return x * x
~~~

~~~python-test
assert square(3) == 9
~~~
~~~~

Use `cpp-test` for C++ (including its test-only main function). To preserve a check within a demonstration or class, place the test in a matching hidden fence and resume the visible listing with `cpp-continue` or `python-continue`. Each test/continuation fence must immediately follow the previous segment of the same language, with only blank lines between them. All fences use exactly three unindented tildes. The renderer joins visible segments, omits the test code completely from HTML and numbers only visible lines. Tests assemble the full program in source order and run via the existing executable checks. A hidden-test edit counts as an executable edit in the focused quality gate. The LeetCode slug-keyed harnesses remain separate.

## Collapsible worked solutions

Use one `Applications.md` lesson per chapter for linked LeetCode worked problems; Sorting worked problems remains the separate shared sorting chapter. Use lettered level-two headings with the official problem number and title, a problem link with difficulty, and a one-sentence statement. Put all explanations, diagrams, pseudocode, complexity analysis and language solutions inside the `::: solution Solution` block. Place complexity analysis before both language listings. Keep C++17 and Python labels plain, and close with `:::` on its own line. The native details element is closed by default and works without JavaScript. Use this for explicitly requested external worked problems, not as a generic exercise section.

For every linked LeetCode problem, show the exact C++ and Python submission code: the expected class or API, any implementation helpers and any imports or headers that LeetCode does not supply. Do not include `main()`, assertions, sample invocations, test data or printing, or duplicate LeetCode-provided node types. Keep genuine algorithmic checks. Keep submission and test-harness housekeeping in authoring documentation rather than repeating it in reader-facing worked problems. The official problem slug links the displayed code to a separate entry in `scripts/dsa/leetcode-harnesses.json`. The test runner `scripts/leetcode-solutions.test.mjs` discovers each linked solution and executes both displayed snippets with the matching harness; add or update its checks with any new problem. Run `node --test scripts/leetcode-solutions.test.mjs` for focused verification and full `npm run verify` before publication. Standalone teaching implementations and systems examples retain their runnable tests.

## Chapter structure

Each canonical page has a short frontmatter description. The generated lesson directory replaces manual lesson overview tables. Chapter index orders use increments of ten; lesson orders remain local to their chapter. Use consecutive lettered sections and keep only subheadings that aid navigation. Preserve previous fragment IDs with retired anchor comments when merging headings.

Group complete implementations under a lettered Implementations section and separate C++17 and Python headings. Introduce standard library APIs before from-scratch data-structure implementations and after algorithm implementations. Use one link to the chapter applications lesson instead of repeating the individual problem list.

## Pseudocode-first lessons

Begin every displayed standalone C++ implementation, including library demonstrations and systems examples, with `#include <bits/stdc++.h>` followed by `using namespace std;`. Use this GCC/libstdc++ convention to reduce header and namespace boilerplate in educational code. Prefer unqualified standard-library names when clear and unambiguous; retain explicit qualifications where needed. This header is not part of standard C++ and the convention is intended for the guide's g++ C++17 examples, not portable production code. Keep existing test harnesses and correctness requirements. For linked LeetCode solutions, omit the standard C++ header and namespace boilerplate and Python imports supplied by LeetCode; put the omitted lines in the corresponding test-only prefixes in `scripts/dsa/leetcode-harnesses.json`. Keep imports that the platform does not supply in the submission code.

Prefer conventional textbook implementations that make the data structure or algorithm visible rather than showcasing language syntax. Use descriptive variable and helper names, explicit types where they improve clarity, ordinary functions and simple classes, straightforward loops, separate assignments and clear conditionals. In C++, avoid recursive lambdas, clever templates, side effects inside expressions, and advanced library algorithms when they hide the steps being taught. In Python, prefer ordinary lists and dictionaries, explicit loops and named helper functions over generator expressions, nested comprehensions, decorators and compact conditional expressions when those obscure the logic. Standard containers and familiar operations (such as vector, unordered_map, priority_queue, deque, list, dict and heapq) are appropriate when implementing the container itself is not the lesson. Retain concise purpose-focused comments. Prefer a clear textbook algorithm to unnecessary optimisation or defensive boilerplate: narrow a teaching example's input assumptions when appropriate, state those assumptions, and retain correctness on that domain, essential invariants, stated complexity and required submission APIs. Keep existing executable assertions and LeetCode harnesses; never weaken tests to hide failures. Retain pseudocode unless the algorithm actually changes.

Use concise, purpose-focused single-line comments in every C++ and Python implementation, including standalone examples, standard-library snippets, systems examples and LeetCode solutions. Prefer comments immediately above non-obvious operations, invariants, boundaries and algorithm steps, with equivalent explanations in both languages where the logic agrees. Keep comments short (usually under ten words); do not narrate every line or restate obvious syntax. Preserve executable statements and existing comments when making comment-only revisions.

New lessons use `~~~pseudocode` fences for conceptual explanations and worked examples. The code label is Pseudocode; use consistent uppercase control keywords and the assignment arrow. Group language-specific implementations at the end of the implementation lesson, rather than alternating C++ and Python during the derivation. Collapsible external problem solutions may contain their own final C++ and Python code. Concise API comparison tables are permitted. The hash-table snippet tests require g++ (C++17) and python3 in addition to the existing build dependencies.

When planning a new chapter, actively seek relevant Commons photographs for naturally placed contextual boxes, including history, people, applications, analogies, connections and technical curiosities. The default is the existing Wikipedia-style floating thumbnail, not a decorative banner or an image quota. Use a concise original encyclopaedic caption and explain the conceptual connection in the commentary. If no relevant, verifiable photograph exists, use text-only commentary. Never imply that a photographed system implements the teaching algorithm without evidence.

## Clarity audit for new and revised lessons

Use a short, direct concept opening before any analogy. Explain technical terms in ordinary wording. Explain the problem, derive a simple solution, trace its behaviour on a small input, show why a faster method is needed, and introduce the faster method in pseudocode before language-specific code. Define mathematical symbols before using them; show intermediate steps, conditions, and boundary cases. A clear longer explanation is preferred to skipping reasoning. Check that diagrams, example tables, pseudocode and implementations agree. Keep the existing URLs and contextual Commons photographs; no fixed image quota or new exercises. The detailed permanent requirements are in AGENTS.md.

## Collapsible code blocks (all lessons)

The shared Markdown renderer automatically wraps ordinary fenced code and output in native details/summary elements. Pseudocode and output start open; C++, Python and other programming-language blocks start closed. Readers can toggle each block using its label, or use the page-wide Expand all / Collapse all controls. The controls affect code inside worked solutions as well, but never reveal a closed worked solution or change the sidebar. No code visibility preference is stored, and a history-restored page returns to its original defaults. Syntax highlighting, line numbers and horizontal scrolling remain unchanged. Pages without code have no code toolbar. No manual markup or lesson changes are required for new chapters.

## Vector 2010-inspired layout and typography

The guide adopts compact legacy Vector proportions while keeping its own Georgia/Times New Roman prose, Arial navigation, monospace code, burgundy accents and existing colours. Prose uses 16px, normal weight, line height 1.6 and normal letter spacing. Paragraph margins are 7px above and 10px below; main titles are 32px and section headings 23px. The desktop shell is fluid with a 176px navigation column, 24px horizontal article padding and no reading-width cap. On small screens navigation stacks, padding becomes 16px and the fixed restore control retains its clearance when navigation is hidden.

A native open-by-default contents disclosure appears after the introductory material and before the first top-level section, or at the start of the article if there is no introduction. The existing heading links remain valid; pages without section headings omit the contents box. Code and worked-solution disclosure controls are separate and unchanged.

Contextual Commons photographs float right within their commentary boxes at responsive widths of 180–280px, with a 16px gap from prose, natural aspect ratio, and existing attribution and caption treatments. On narrow screens they stack. Technical TikZ diagrams remain centred and responsive: the build doubles each compiled SVG's intrinsic width up to the existing 690px maximum, and CSS fits it to the available reading width without distorting its aspect ratio. This enlarges small and medium diagrams without changing the maximum size, TikZ sources or compiled SVG cache. Photographs and interactive visualisers retain their existing sizing. Existing content, code formatting, equations and tables remain intact; the stylesheet only compacts spacing and presentation. No Markdown lesson changes are needed, and the portfolio and blog are unaffected.

## Instructional boxes

Notes, definitions, rules, explanations, numbered examples and worked solutions share compact content-width boxes (maximum 100% of the article), thin borders and pale semantic tints. Georgia is used for instructional titles and ordinary box content; no solid header bands. Keep the existing code fonts, syntax highlighting, equations and technical blocks. Native worked-solution disclosure remains closed by default.

Choose a short, plain topic label, preferably one to four words (up to five when needed), after the callout type. The generator supplies the type and example numbering. For example, `::: example Rehashing` renders as "Example — Rehashing" with its number automatically added. Use "Solution" or a short problem name after "Solution —" for collapsible answers. Keep the official problem title in its existing heading. The full explanation belongs in the body, not the title. These rules apply to existing and future lessons through the shared stylesheet and authoring conventions.

## Arrays

The Arrays chapter follows Algorithm Analysis and precedes Stacks and Queues. It uses the common indexed-sequence model for Python list and C++ vector, with brief memory theory, basic operations, two pointers, fixed-size sliding windows, prefix sums and two-dimensional arrays. The separate Array worked problems lesson contains linked LeetCode tasks. Language-specific examples are grouped after the pseudocode in each lesson. The tests compile and execute the complete C++17 and Python examples.

## Stacks, queues and ADTs

The introductory lesson at /DSA-Guide/Stacks-and-Queues/ introduces the ADT/implementation distinction before maps, sets and priority queues. It covers stack and queue ordering, undo, bracket matching, print-job scheduling, deques, operation costs and concise C++17/Python library APIs. The separate Stack and queue worked problems lesson includes Valid Parentheses, Baseball Game, Number of Recent Calls and three monotonic-stack problems. The build tests execute the library examples and both language solutions.

## Interactive visualisers

The dynamic array playground in Array operations (Length and capacity) shows occupied and spare slots, zero-based access, mutations, first-match searches, shifted or inspected entries, operation history and equivalent C++ vector/Python list calls. It starts empty and uses a labelled doubling capacity model, independent of actual library allocation policies; it does not shrink automatically. Python has no public list capacity API. Values are limited to the C++ signed 32-bit integer range and the demonstration stores at most 12 entries. Static TikZ remains unchanged. The Node interaction test and desktop/mobile browser test cover mutations, capacity and invalid indices.

The narrow exception to TikZ-only static diagrams is a live teaching component explicitly requested for demonstrating operations. Insert a fenced block such as:

~~~visualiser
stack
~~~

Use `dynamic-array`, `stack`, `queue`, `deque`, `singly-linked` or `doubly-linked` as the entire block body. The generator creates a trusted, fixed interface and includes the local `visualisers.js` script only on pages with visualisers. Other values fail the build. No arbitrary HTML or scripts are accepted in lesson Markdown. Each widget starts empty, accepts safe integers, updates instantly, highlights additions and peeks, reports empty or invalid operations, and records operation results and snapshots in a scrollable history. Size and Empty? are explicit operations. Reset clears previous history and state. The display limit is 12 values per widget, not a limit of the real data structure. All three use independent state and native controls, with a static fallback when JavaScript is unavailable. The original TikZ diagrams remain mandatory.

## Node-based data structures

The chapter at /DSA-Guide/Node-Based-Data-Structures/ follows Recursion and precedes Hash Tables. It introduces nodes and references, then singly and doubly linked lists with original worked examples, C++17 owning classes, Python implementations, with six linked LeetCode solutions in a separate Linked list worked problems lesson. The doubly linked lesson connects both list types to stack and queue ADTs. The two linked visualisers use actual node objects with next and (for doubly linked lists) prev references, show head/tail, stable node IDs, visited nodes and operation history, and accept value and zero-based index inputs. The display limit is 12. All other guide styling, static TikZ and code disclosures remain unchanged.

## Trees and binary search trees

The chapter at /DSA-Guide/Trees/ follows Hash Tables and precedes Heaps. The theory lessons introduce rooted/binary tree structure and height, recursive/iterative DFS and BFS, BST operations, AVL insertion/deletion and four rotation cases, red-black balancing, and applications of ordered collections. The two languages implement the same pseudocode. The AVL examples compare against standard sets and check ordering, height and balance after updates. Ordered collections is a theory lesson; the separate Tree worked problems lesson includes five linked Easy problems. The static TikZ diagrams are supplemented by links to VisuAlgo and the University of San Francisco external visualisers, not new in-page widgets. The Heaps introduction assumes the earlier tree terminology. Tries follows Heaps; other specialised trees and Huffman coding are deferred.

The contextual application audit replaces weak catalogue, postal sorting and airport analogies with browser DNS caches, PostgreSQL indexes, GIMP editing and undo history, CUPS print queues, Linux linked lists, Konqueror file hierarchies and ns-3 network simulations. The Dijkstra portrait remains in the heaps chapter. Technical diagrams still require TikZ; these contextual images are not replacements for those diagrams.

## Representing connections

The single lesson at /DSA-Guide/Representing-Connections/ follows the sorting sequence and immediately precedes Graphs. It derives edge lists, adjacency matrices and adjacency lists, covers directed and weighted connections, neighbour sets, label mapping, sparse/dense storage and conversions. It uses static TikZ, documented networking applications and complete C++17/Python examples with independent rows and explicit missing-edge markers. Tests verify both languages and navigation. Graph algorithms and specialised representations are deferred.

## Recursion

The chapter at /DSA-Guide/Recursion/ follows Stacks and Queues and precedes Node-based Data Structures. Three lessons cover base cases, termination, returns, call frames, unwinding, loops and explicit stacks, recursive complexity, binary search, divide and conquer, and a preview of memoisation. Static TikZ diagrams and external Python Tutor links support the explanations. Three Easy worked problems in the separate Recursion worked problems lesson follow the pseudocode-first convention. Tests compile and execute all six C++17 and Python example pairs, including boundary inputs. Algorithm Analysis retains its introductory cost examples, while linked-list and tree lessons build on the execution model taught here.

## Expanded curriculum

The expanded guide introduces an Algorithms sidebar group and Advanced topics after the original data structure prerequisites. Existing routes are preserved. Tries follows Heaps, then Bit manipulation, Searching algorithms and the three sorting chapters; Representing Connections leads directly to Graphs. Greedy, shortest paths, disjoint-set union and minimum spanning trees follow, then dynamic programming and backtracking/heuristic search. Probabilistic data structures and computational complexity complete the advanced group.

New chapters cover all practical implementations in C++17 and Python after language-neutral pseudocode, static TikZ diagrams, familiar computing applications and external demonstrations where relevant. The new teaching standard prefers small intermediate steps and longer explanations to terse definitions. Worked LeetCode problems use one dedicated Applications lesson per chapter, including monotonic structures and fast and slow pointers in their respective chapters. Sorting worked problems has its own shared route after Non-comparison sorting; standalone examples remain runnable, while linked LeetCode submissions use separate test harnesses. The integration tests check reading order, routes, shared header, diagram compilation, code disclosure and the new groups; executable tests compile and run both languages using the displayed source.

## Core chapter extensions

Array techniques are taught inside Arrays rather than a separate techniques group. Advanced array patterns extends the existing lessons with read/write pointers, variable windows, prefix-frequency maps, difference arrays and rectangle sums. Stacks and Queues includes monotonic stacks and deques; Node-based data structures includes fast/slow pointers and Floyd's cycle detection. Trees retains AVL and adds a complete left-leaning red-black tree lesson with insertion, deletion and invariant checks. Bit manipulation and Searching algorithms are added before sorting in Algorithms. All six new lessons include static TikZ diagrams, pseudocode, complete C++17/Python examples and executable assertions; navigation and build checks cover the integrated routes.

## Contextual images for the expanded chapters

The Commons media audit adds original, attributed screenshots of Dolphin, Firefox, file permissions, LLDB, Wireshark, GNOME Sudoku and OpenTripPlanner, plus portraits of Tony Hoare and Stephen Cook. The image editor photograph context is extended to histogram counting and rectangle sums using the existing GIMP screenshot. Each example explains how the relevant mechanism applies, without claiming that a photographed product uses the teaching implementation. The manifest records source, creator, licence, original dimensions and published SHA-1. The build verifies original files and checks the rendered image placements and attribution. OpenTripPlanner's screenshot includes both software and map-data/map-tile licences; its licence link points to the Commons file's licensing information. All technical diagrams still originate in TikZ.

## Mathematical and analogy overhaul

The guide uses examples to introduce algorithms and integrates mathematical concepts into the reasoning: functions and logarithms motivate growth rates and binary search, accumulation and time series motivate prefix sums and windows, induction and recurrence relations explain recursion and dynamic programming, probability explains hashing, geometric growth explains balanced structures, matrix algebra represents connections, networks and critical paths motivate graph algorithms, and vectors explain admissible geometric heuristics. Constrained optimisation motivates greedy algorithms, knapsack and complexity. Define any unfamiliar mathematics as part of the explanation.

Use original, familiar situations and diagrams to explain why a method exists, what state it keeps, and how its rules follow from the problem. Introduce symbols after their meaning is clear. A good analogy makes a specific operation or argument easier to understand; it must not be mistaken for a claim about an actual implementation. Add occasional existing why boxes for mathematical connections and use static TikZ for all illustrations. Preserve documented computing contexts, Commons attribution, original routes, worked solutions and complete implementations. The authoring rules in AGENTS.md apply to future lessons as well.

The integration tests build every guide route and all TikZ sources, exercise existing implementations, and verify rendered mathematical notation, callout structure and accessible local diagram assets. Review explanations and caption wording as editorial content rather than locking them to exact phrases in CI.

## Mathematical and inline-code formatting

Use single-dollar KaTeX for short mathematical expressions and standalone double-dollar blocks for longer equations. Complexity bounds, exponents, subscripts, comparisons and recurrences must render as mathematics, not literal caret notation. Use Markdown backticks for program identifiers, types, calls, operators and code fragments, including table cells. Keep entire expressions together rather than mixing separate code and math spans within a single formula. Fenced code, TikZ and JSON remain unchanged; contextual JSON and image captions are plain text. The source-wide notation regression checks flag common bare mathematical bounds, powers and language identifiers, and the normal build verifies KaTeX syntax. The authoring rules in AGENTS.md apply to all future lessons.

## Fast publishing

The sole developer's default workflow is to commit directly to the latest `main` and let GitHub Actions verify and publish the guide. Open a PR only when explicitly requested. Main changes can exist before CI passes, but the separate publication job requires successful quality verification; a failed quality gate does not alter the published guide. Keep failed source changes for investigation and push a fix or explicitly revert them. A failed or unverified predecessor triggers full verification. Full runs include the production smoke and warm-cache guide checks; the weekly uncached verification and main concurrency policy remain in place. No external merge scheduler or manual DSA deploy is necessary. Agents may report submission immediately without claiming that the live deployment has completed.

The quality workflow classifies the diff against the exact successfully verified main base (the first parent of the tested PR merge commit, or the previous main commit on push). The known authoring documents (`README.md`, `AGENTS.md`, `CONTRIBUTING.md` and the DSA, scripts and browser-tests equivalents) alone use a diff check without installing dependencies or building. Lesson Markdown, optionally mixed with those documents, uses guide rendering, the actual-guide integration assertions, source notation checks and local link/fragment/asset validation. Math, pseudocode and ordinary diagram changes use this route; verified TikZ outputs are restored and only missing diagrams compiled. Changes to existing executable blocks select their mapped standalone test suite or exact changed LeetCode slug; unchanged examples in shared suites may reuse successful per-program records. Interactive or unsupported fence changes, new/deleted lessons, unknown executable mappings, mixed source changes, failed or missing base verification, manual dispatches and scheduled runs use full CI. The main publication job still publishes only the guide subtree. PRs never publish.

The full-guide integration test and CLI builds use `.cache/dsa-diagrams/` in the repository by default, outside generated output and ignored by Git. No shell setup is required:

```bash
npm run build:dsa
node scripts/dsa/validate-guide.mjs build/DSA-Guide
node scripts/build-dsa.mjs --check-diagram-cache
```

The first cached build still needs TeX. Subsequent builds reuse verified TeX/SVG pairs; a new or changed diagram requires compilation. Set `DSA_DIAGRAM_CACHE` to a different directory for a separate benchmark, or to `off` to disable caching. For an explicitly cache-only CLI build, set `DSA_DIAGRAM_CACHE_ONLY=1`. Cache misses or corruption fail that build rather than silently omitting diagrams. The normal build regenerates invalid entries. Cache keys include the compiler source and a toolchain epoch; bump `DSA_TIKZ_TOOLCHAIN` when changing the local compiler/toolchain, or clear the cache. Never commit the cache or use a cache from untrusted sources.

CI restores the main-branch cache for both PRs and main runs, using the compiler/cache implementation, runner platform and explicit toolchain epoch as the cache namespace. Only successful main runs with previously missing diagrams save a new cache. The full verification path still installs TeX and executes isolated cold-compilation, cache corruption and invalidation tests. CI uses the same Ubuntu packages but disables unused LuaLaTeX format generation through the runner-local TeX configuration; pdfLaTeX and Poppler are unchanged. The installer logs the format configuration and verifies that the pdfLaTeX format exists. Local installations are unaffected. It also checks that no repository diagrams are missing after verification. Bump the workflow's toolchain epoch when upgrading TeX or Poppler. The full-guide integration test and subsequent fixture/production builds share the same verified diagram records; their rendered outputs remain separate. Superseded PR runs may be cancelled; main runs are not cancelled.

Main workflow runs share a concurrency group; the publish job keeps credentials separate from build steps and rebases onto the current `gh-pages` branch before pushing. Avoid overlapping manual full-site deploys with guide or CMS publishing. If a cross-repository write conflicts, rerun the failed workflow after the other deployment finishes. GitHub Pages processing and CDN propagation are outside the build's timing budget; measure them separately. The target is under one minute for warm Markdown-only publishing, not a guaranteed public availability SLA.

Executable checks in ordinary full CI reuse successful per-program records from main when source, harness, flags and toolchain match. Manual and weekly scheduled CI execute every example. Local verification remains uncached by default. Mapped existing executable changes use focused tests; unknown mappings, ambiguous fence changes and added/deleted lessons use full CI. Weekly and manual verification remain uncached for executable checks.

The executable archive namespace is independent of TeX, Playwright, scheduling and unrelated test edits. Generated harness changes affect only the corresponding program fingerprints; helper changes invalidate the archive. Actual runner image, Node, compiler and Python versions remain part of each program fingerprint. Bump `DSA_EXECUTABLE_TOOLCHAIN` for changes to execution settings outside the helper. The initial v2 cache needs a successful main run to seed it.

### Sorting animations

Use a short example where the order of operations matters.

```markdown
~~~sort-animation
{"algorithm":"bubble","values":[5,2,4,1]}
~~~
```

Choose `selection`, `bubble`, `insertion`, `heap` or `radix` and supply 2–8 integers from 0 to 999. The build records the operations and reuses cached TikZ array diagrams. Captions describe each step. Playback loops while visible and starts paused for readers who prefer reduced motion. Without JavaScript the initial array remains visible.
