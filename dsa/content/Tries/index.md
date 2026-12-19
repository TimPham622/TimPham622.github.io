---
title: Tries and prefix searching
group: Data structures
order: 11
---

A trie stores keys by sharing their common prefixes.


Think about typing "ca" into a search box. We'd like suggestions starting with those letters without checking the entire dictionary. A hash table can tell us whether a complete word is present, but it doesn't naturally give us all the words with that beginning.

## A. Sharing prefixes

Keys with the same prefix follow the same initial path.

A probability tree also shares common beginnings. The outcomes SFS and SFF have the same first two outcomes, so we draw those two edges only once. A trie uses the same principle for characters. Words beginning with the same letters can share the same path, and branch only when their next letters differ. Unlike a probability tree, not every possible sequence needs to exist, and a complete word can end at a node that still has children.

A prefix is the beginning of a string. The words cat, car and care share the prefix ca. A trie, pronounced like "try", represents each prefix as a path from a root. Store one connection for each next character.

~~~tikz Trie containing cat, car, care and dog; amber nodes mark completed words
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
\foreach \x/\y in {r/c,r/d,c/a,d/o,a/t,a/rr,o/g,rr/e}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

Start at the root, which represents the empty prefix. Follow $c$, then a, then $r$ to reach car. We need to mark car as a completed word even though that node has a child $e$. Otherwise we'd have no way of telling whether car is a stored word or just the beginning of care.

Each node holds a map from characters to child nodes, and a boolean terminal flag. The [Trees](/DSA-Guide/Trees/) and [Hash Tables](/DSA-Guide/Hash-Tables/) chapters supply these ideas.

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

## C. Autocomplete

Autocomplete finds stored keys extending a given prefix.

Think about narrowing down an address by entering its postcode, then its street name. Each piece of information narrows the candidates. A trie narrows a prefix one character at a time. Once we reach the node representing the typed prefix, no word outside its descendants can start with that prefix. We have turned searching a large collection into searching only the relevant branch.

After following a prefix, traverse the remaining subtree. At each terminal node report the characters along the path. For ca, the subtree contains the endpoints for car, care and cat. We can visit children in character order to obtain alphabetical suggestions. A real suggestion service may rank by popularity instead; the trie helps narrow the candidates.

If a word has $L$ characters, insertion and exact/prefix lookup take expected $O(L)$ time using hash maps with expected constant-time character lookup. A fixed alphabet array can give worst-case $O(L)$ lookup at the cost of extra slots per node. Total nodes are at most one plus the total number of characters inserted. Suggestions also cost time to traverse the matching subtree and construct the returned strings.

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
