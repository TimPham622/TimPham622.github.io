---
title: Tries and prefix searching
group: Data structures
order: 100
description: Represent strings by shared prefixes and implement exact and prefix searches.
---

A hash table can efficiently determine whether a complete key exists. However, suppose we type `ca` into a search box and want to find every stored word beginning with those letters. A hash table does not organise keys according to their common beginnings. A trie is a tree structure that stores strings by sharing their common prefixes.

## A. Sharing prefixes

::: definition Prefix
A prefix of a string consists of its first zero or more characters.
:::

For example, the prefixes of `cat` are `""`, `c`, `ca` and `cat`. The words `cat`, `car` and `care` all share the prefix `ca`. Instead of storing a separate path for each word, we can share the first two character positions and branch only when the next characters differ.

~~~tikz Trie containing cat, car, care and dog; highlighted nodes mark complete words
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};
  \node[dsa node] (c) at (-2,-1) {c};
  \node[dsa node] (d) at (2,-1) {d};
  \node[dsa node] (a) at (-2,-2) {a};
  \node[dsa node] (o) at (2,-2) {o};
  \node[dsa node,dsa highlight] (t) at (-3,-3) {t};
  \node[dsa node,dsa highlight] (rr) at (-1,-3) {r};
  \node[dsa node,dsa highlight] (g) at (2,-3) {g};
  \node[dsa node,dsa highlight] (e) at (-1,-4) {e};

  \foreach \x/\y in {r/c,r/d,c/a,d/o,a/t,a/rr,o/g,rr/e}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

Each node represents the prefix formed by following the path from the root to that node. The root represents the empty prefix, denoted by $\epsilon$.

<!-- dsa-anchor: paths-and-complete-words -->

The existence of a path does not necessarily mean that its corresponding string is a stored word.

| String | Path exists | Stored word |
| --- | --- | --- |
| `ca` | Yes | No |
| `car` | Yes | Yes |
| `care` | Yes | Yes |
| `can` | No | No |

We therefore store a terminal flag at each node. A terminal node marks the end of a stored word. It does not need to be a leaf.

For example, the node representing `car` is terminal even though it has a child representing `care`.

<!-- dsa-anchor: representing-a-trie-node -->

Unlike a binary tree, a trie node may have many children. Each child is identified by the next character in the string.

~~~pseudocode
NODE
    children ← empty map
    terminal ← false
~~~

The [Trees chapter](/DSA-Guide/Trees/) provides the branching structure, while the [Hash Tables chapter](/DSA-Guide/Hash-Tables/) provides a way to associate characters with child nodes. For a small fixed alphabet, we can also store children in an array indexed by character.

~~~context
{
  "title": "Why it is called a trie",
  "paragraphs": [
    "Edward Fredkin introduced the name in a 1960 paper. He intended the word to sound like the ending of retrieval, so the original pronunciation is the same as tree. Many programmers instead say try to distinguish this structure from other trees."
  ],
  "reference": {
    "label": "NIST Dictionary of Algorithms and Data Structures: trie",
    "url": "https://xlinux.nist.gov/dads/HTML/trie.html"
  }
}
~~~

## B. Inserting and searching

I'd insert a word by starting at the root and following one child per character, creating the child whenever it doesn't already exist. Once we've processed the last character, mark that node terminal. If the word was already present, our set of words hasn't changed.

~~~pseudocode
PROCEDURE insert(word)
    p ← root
    FOR EACH c IN word
        IF c not in p.children
            p.children[c] ← NEW NODE
        p ← p.children[c]
    p.terminal ← true

FUNCTION follow(prefix)
    p ← root
    FOR EACH c IN prefix
        IF c not in p.children
            RETURN NONE
        p ← p.children[c]
    RETURN p
~~~

To test exact membership, follow the entire word and check terminal. To test whether a prefix exists, only check that the path exists. If ca exists but ca is not a word, `starts_with("ca")` is true and `contains("ca")` is false.

To delete a word, clear terminal at its endpoint. Walk back towards the root, deleting any child that has no children and is not terminal. Stop when a node is still needed by another word. Deleting car must leave care intact.

<!-- dsa-anchor: exact-membership-and-prefix-membership -->

Both operations begin by following a character path. They differ in what they require at the endpoint.

~~~pseudocode
FUNCTION contains(word)
    node ← follow(word)
    RETURN node ≠ NONE AND node.terminal

FUNCTION starts_with(prefix)
    RETURN follow(prefix) ≠ NONE
~~~

Exact membership requires the endpoint to be terminal. Prefix membership requires only that the path exists.

## C. Autocomplete

Autocomplete finds stored words extending a given prefix. First, follow the prefix from the root. If the path does not exist, there are no matching words. Otherwise, perform a depth-first traversal of the subtree rooted at the prefix's endpoint.

~~~tikz The subtree containing all words beginning with ca
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};
  \node[dsa node] (c) at (-2,-1) {c};
  \node[dsa node,opacity=.3] (d) at (2,-1) {d};
  \node[dsa node,dsa highlight] (a) at (-2,-2) {a};
  \node[dsa node,opacity=.3] (o) at (2,-2) {o};
  \node[dsa node,dsa highlight] (t) at (-3,-3) {t};
  \node[dsa node,dsa highlight] (rr) at (-1,-3) {r};
  \node[dsa node,opacity=.3] (g) at (2,-3) {g};
  \node[dsa node,dsa highlight] (e) at (-1,-4) {e};

  \foreach \x/\y in {r/c,c/a,a/t,a/rr,rr/e}{
    \draw[dsa edge] (\x)--(\y);
  }

  \foreach \x/\y in {r/d,d/o,o/g}{
    \draw[dsa edge,opacity=.3] (\x)--(\y);
  }
\end{tikzpicture}
~~~

Whenever we encounter a terminal node, report the word represented by its path. For the prefix `ca`, the matching words are `car`, `care` and `cat`. Visiting children in character order produces alphabetical results. A real autocomplete system may rank suggestions by popularity instead. The trie helps identify the matching candidates; ranking is a separate operation.

~~~context
{
  "title": "Browser address suggestions",
  "paragraphs": [
    "When you type the beginning of a site name or address, a browser can look for matching pages in its history or bookmarks. A trie is one way to organise strings so that a common beginning leads to a smaller collection of candidates.",
    "The browser may also match words elsewhere in an address or rank candidates by previous visits. The screenshot shows the interface, not its internal data structure. Apache Commons Collections provides a PatriciaTrie with a prefix-map operation."
  ],
  "reference": {
    "label": "Apache Commons PatriciaTrie",
    "url": "https://commons.apache.org/proper/commons-collections/apidocs/org/apache/commons/collections4/trie/PatriciaTrie.html"
  },
  "image": "firefox-address",
  "caption": "Firefox browser address bar."
}
~~~

Try [University of San Francisco trie demonstration](https://www.cs.usfca.edu/~galles/visualization/Trie.html).

## D. Implementations

We store integer indices into a growable array of nodes in C++ (so there are no owning raw pointers). The Python version stores node objects. Both support insertion, exact and prefix checks, deletion and suggestions. C++ characters are bytes; Python strings are sequences of Unicode code points.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Share prefix paths while marking complete words separately.
class Trie {
    struct Node {
        map<char, int> child;
        bool terminal = false;
    };

    vector<Node> nodes{Node{}};

    // Follow characters without creating missing nodes.
    int follow(const string& s) const {
        int p = 0;
        for (char c : s) {
            auto it = nodes[p].child.find(c);
            if (it == nodes[p].child.end()) {
                return -1;
            }
            p = it->second;
        }
        return p;
    }

    // Enumerate words below the current prefix.
    void collect(int p, string& s, vector<string>& out) const {
        if (nodes[p].terminal) {
            out.push_back(s);
        }
        for (const pair<const char, int>& child : nodes[p].child) {
            s.push_back(child.first);
            collect(child.second, s, out);
            s.pop_back();
        }
    }

public:
    // Create missing nodes and mark the final character.
    void insert(const string& s) {
        int p = 0;
        for (char c : s) {
            auto it = nodes[p].child.find(c);
            if (it == nodes[p].child.end()) {
                int q = nodes.size();
                nodes[p].child[c] = q;
                nodes.push_back(Node{});
                p = q;
            } else {
                p = it->second;
            }
        }
        nodes[p].terminal = true;
    }

    // Require a terminal marker, not just an existing path.
    bool contains(const string& s) const {
        int p = follow(s);
        return p >= 0 && nodes[p].terminal;
    }

    // Check whether the prefix path exists.
    bool starts_with(const string& s) const {
        return follow(s) >= 0;
    }

    // Clear the terminal marker and remove unused branches.
    bool erase(const string& s) {
        int p = 0;
        vector<int> path{0};
        for (char c : s) {
            auto it = nodes[p].child.find(c);
            if (it == nodes[p].child.end()) {
                return false;
            }
            p = it->second;
            path.push_back(p);
        }
        if (!nodes[p].terminal) {
            return false;
        }
        nodes[p].terminal = false;
        // Remove unused connections. The node array retains unused slots.
        for (int i = int(s.size()) - 1; i >= 0; --i) {
            if (nodes[p].terminal || !nodes[p].child.empty()) {
                break;
            }
            int parent = path[i];
            nodes[parent].child.erase(s[i]);
            p = parent;
        }
        return true;
    }

    // Collect complete words below the requested prefix.
    vector<string> suggest(string s) const {
        vector<string> out;
        int p = follow(s);
        if (p >= 0) {
            collect(p, s, out);
        }
        return out;
    }
};
~~~

~~~cpp-test
int main() {
    Trie t;
    for (string word : {"cat", "car", "care", "dog"}) {
        t.insert(word);
    }
    assert(t.starts_with("ca") && !t.contains("ca"));
    assert((t.suggest("ca") == vector<string>{"car", "care", "cat"}));
    assert(t.erase("car") && !t.contains("car") && t.contains("care"));
    assert(!t.erase("car"));
    t.insert("");
    assert(t.contains(""));
}
~~~

### Python
~~~python
# Share prefix paths while marking complete words separately.
class Node:
    def __init__(self):
        self.child = {}
        self.terminal = False


class Trie:
    def __init__(self):
        self.root = Node()

    # Create missing nodes and mark the final character.
    def insert(self, s):
        p = self.root
        for c in s:
            if c not in p.child:
                p.child[c] = Node()
            p = p.child[c]
        p.terminal = True

    # Follow characters without creating missing nodes.
    def follow(self, s):
        p = self.root
        for c in s:
            if c not in p.child:
                return None
            p = p.child[c]
        return p

    # Require a terminal marker, not just an existing path.
    def contains(self, s):
        p = self.follow(s)
        return p is not None and p.terminal

    # Check whether the prefix path exists.
    def starts_with(self, s):
        return self.follow(s) is not None

    # Clear the terminal marker and remove unused branches.
    def erase(self, s):
        p = self.root
        path = []
        for c in s:
            if c not in p.child:
                return False
            path.append((p, c))
            p = p.child[c]
        if not p.terminal:
            return False
        p.terminal = False
        for parent, c in reversed(path):
            if p.terminal or p.child:
                break
            del parent.child[c]
            p = parent
        return True

    # Collect complete words below the requested prefix.
    def suggest(self, s):
        p = self.follow(s)
        out = []

        # Enumerate words below the current prefix.
        def walk(p, prefix):
            if p.terminal:
                out.append(prefix)
            for c in sorted(p.child):
                walk(p.child[c], prefix + c)

        if p is not None:
            walk(p, s)
        return out
~~~

~~~python-test
t = Trie()
for s in ["cat", "car", "care", "dog"]:
    t.insert(s)
assert t.starts_with("ca") and not t.contains("ca")
assert t.suggest("ca") == ["car", "care", "cat"]
assert t.erase("car") and not t.contains("car") and t.contains("care")
assert not t.erase("car")
t.insert("")
assert t.contains("")
~~~

The C++ example uses ordered maps so its per-character lookup costs $O(\log a)$ for a children, rather than expected $O(1)$. Both deletion functions remember the path so they can remove unused connections without searching again. Their additional path storage grows linearly in the word length. A prefix search matches only from the beginning; finding a substring anywhere in a string is a different question. The allocated node slots are retained for the lifetime of the C++ trie.
