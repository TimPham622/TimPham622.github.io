---
title: Prefix search worked problems
order: 90
---

Tries support prefix queries, exact membership and wildcard searches.

These tasks differ in the type of question being asked of a branching collection. Exact membership asks whether a path ends at a marked node. Prefix membership asks only whether the path exists. A wildcard is like an unknown outcome in a probability tree: several next branches may need checking. For shortest-root replacement, we stop at the first marked node because all later matches on that path are longer.

## A. 208. Implement Trie (Prefix Tree)

[LeetCode 208 — Medium](https://leetcode.com/problems/implement-trie-prefix-tree/)

Support inserting words, exact membership and prefix membership.

::: solution Solution
A word is a path. The last node needs a terminal flag, because inserting apple also creates the path app without inserting app itself. Inserting app later sets that node's terminal flag. For this problem letters are lowercase English, so 26 child positions per node are sufficient.

~~~pseudocode
INSERT: follow/create one child for each character; mark endpoint
SEARCH: follow word; return endpoint exists AND terminal
STARTS_WITH: follow prefix; return endpoint exists
~~~

$O(L)$ time for a word of length $L$; a number of nodes proportional to the total number of inserted characters, each with 26 child positions.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Share character paths and mark complete words.
class Trie {
    struct Node {
        array<int, 26> next{};
        bool end = false;

        Node() {
            next.fill(-1);
        }
    };

    vector<Node> a{Node{}};

    // Follow the character path until a missing link.
    int follow(const string& s) {
        int p = 0;
        for (char c : s) {
            p = a[p].next[c - 'a'];
            if (p < 0) {
                return -1;
            }
        }
        return p;
    }

public:
    void insert(string s) {
        int p = 0;
        for (char c : s) {
            int i = c - 'a';
            if (a[p].next[i] < 0) {
                a[p].next[i] = a.size();
                a.push_back(Node{});
            }
            p = a[p].next[i];
        }
        a[p].end = true;
    }

    bool search(string s) {
        int p = follow(s);
        return p >= 0 && a[p].end;
    }

    bool startsWith(string s) {
        return follow(s) >= 0;
    }
};
~~~

Python

~~~python
# Share character paths and mark complete words.
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, s):
        p = self.root
        for c in s:
            if c not in p:
                p[c] = {}
            p = p[c]
        p[""] = True

    # Follow the character path until a missing link.
    def follow(self, s):
        p = self.root
        for c in s:
            if c not in p:
                return None
            p = p[c]
        return p

    def search(self, s):
        p = self.follow(s)
        return p is not None and "" in p

    def startsWith(self, s):
        return self.follow(s) is not None
~~~
:::

## B. 211. Design Add and Search Words Data Structure

[LeetCode 211 — Medium](https://leetcode.com/problems/design-add-and-search-words-data-structure/)

Insert words and search for patterns where a dot can match any single letter.

::: solution Solution
Ordinary letters follow one child. A dot means any existing child is a possible next step, so recursively try each child. Stop successfully only when the entire pattern has been consumed at a terminal node. For words bad and dad, .ad matches both; $b$.. matches bad, while .. does not match a three-letter word.

~~~pseudocode
FUNCTION match(node,i)
    IF i = LENGTH(pattern)
        RETURN node.terminal
    IF pattern[i] is a dot
        RETURN any match(child,i+1) over children
    RETURN matching child exists AND match(child,i+1)
~~~

Insertion $O(L)$. Search visits only matching prefixes, but with many dots may explore the entire trie up to length $L$. Working stack $O(L)$.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Branch across all existing children for a wildcard.
class WordDictionary {
    struct Node {
        array<int, 26> ch;
        bool end = false;

        Node() {
            ch.fill(-1);
        }
    };

    vector<Node> a{Node{}};

    // Explore possible character paths recursively.
    bool match(int p, const string& s, int i) {
        if (i == int(s.size())) {
            return a[p].end;
        }
        if (s[i] == '.') {
            for (int q : a[p].ch) {
                if (q >= 0 && match(q, s, i + 1)) {
                    return true;
                }
            }
            return false;
        }
        int q = a[p].ch[s[i] - 'a'];
        return q >= 0 && match(q, s, i + 1);
    }

public:
    void addWord(string s) {
        int p = 0;
        for (char c : s) {
            int i = c - 'a';
            if (a[p].ch[i] < 0) {
                a[p].ch[i] = a.size();
                a.push_back(Node{});
            }
            p = a[p].ch[i];
        }
        a[p].end = true;
    }

    bool search(string s) {
        return match(0, s, 0);
    }
};
~~~

Python

~~~python
# Branch across all existing children for a wildcard.
class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, s):
        p = self.root
        for c in s:
            if c not in p:
                p[c] = {}
            p = p[c]
        p[""] = True

    def search(self, s):
        # Explore possible character paths recursively.
        def match(p, i):
            if i == len(s):
                return "" in p
            if s[i] == ".":
                for char in p:
                    if char != "" and match(p[char], i + 1):
                        return True
                return False
            if s[i] not in p:
                return False
            return match(p[s[i]], i + 1)

        return match(self.root, 0)
~~~
:::

## C. 648. Replace Words

[LeetCode 648 — Medium](https://leetcode.com/problems/replace-words/)

Replace each word in a sentence with the shortest dictionary root that is its prefix, if any.

::: solution Solution
Insert the dictionary roots into a trie. Read each sentence word from the root of the trie. Stop at the first terminal node, because it is the shortest matching prefix. If no terminal is found, retain the original word. With roots cat and cattle, the word cattle becomes cat.

~~~pseudocode
INSERT every dictionary root
FOR word IN sentence
    p ← trie root
    FOR each character
        IF child missing BREAK
        p ← child
        IF terminal
            replace word with consumed prefix
            BREAK
RETURN joined words
~~~

time proportional to the total number of characters in the dictionary and sentence with constant-time character lookup, plus trie storage and output.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Replace each word with its shortest matching dictionary root.
class Solution {
    struct Node {
        array<int, 26> ch;
        bool end = false;

        Node() {
            ch.fill(-1);
        }
    };

public:
    string replaceWords(vector<string>& dict, string sentence) {
        vector<Node> a{Node{}};
        for (auto& s : dict) {
            int p = 0;
            for (char c : s) {
                int i = c - 'a';
                if (a[p].ch[i] < 0) {
                    a[p].ch[i] = a.size();
                    a.push_back(Node{});
                }
                p = a[p].ch[i];
            }
            a[p].end = true;
        }
        istringstream in(sentence);
        string w, out;
        while (in >> w) {
            int p = 0;
            for (int i = 0; i < int(w.size()); ++i) {
                p = a[p].ch[w[i] - 'a'];
                if (p < 0) {
                    break;
                }
                if (a[p].end) {
                    w.resize(i + 1);
                    break;
                }
            }
            if (!out.empty()) {
                out += ' ';
            }
            out += w;
        }
        return out;
    }
};
~~~

Python

~~~python
# Replace each word with its shortest matching dictionary root.
class Solution:
    def replaceWords(self, dictionary, sentence):
        root = {}
        for s in dictionary:
            p = root
            for c in s:
                if c not in p:
                    p[c] = {}
                p = p[c]
            p[""] = True

        # Stop at the first terminal prefix.
        def replace(w):
            p = root
            for i in range(len(w)):
                c = w[i]
                if c not in p:
                    break
                p = p[c]
                if "" in p:
                    return w[: i + 1]
            return w

        words = []
        for word in sentence.split():
            words.append(replace(word))
        return " ".join(words)
~~~
:::
