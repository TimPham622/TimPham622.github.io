---
title: Trie worked problems
order: 90
description: Apply tries to exact membership, wildcard matching and shortest-prefix searches.
---

These problems apply character paths to exact membership, wildcard matching and shortest-prefix searches.

## A. 208. Implement Trie (Prefix Tree)

[LeetCode 208 — Medium](https://leetcode.com/problems/implement-trie-prefix-tree/)

Support inserting words, exact membership and prefix membership.

::: solution Solution

| Query | Search behaviour |
| --- | --- |
| Exact membership | Follow the entire word and check the terminal flag |
| Prefix membership | Check whether the path exists |
| Wildcard matching | Explore multiple possible character paths |
| Shortest matching prefix | Stop at the first terminal node |

A trie stores character paths separately from the information about which paths represent complete words. Insert `apple`.

~~~tikz Trie after inserting apple
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};
  \node[dsa node] (a) at (1.3,0) {a};
  \node[dsa node] (p1) at (2.6,0) {p};
  \node[dsa node] (p2) at (3.9,0) {p};
  \node[dsa node] (l) at (5.2,0) {l};
  \node[dsa node,dsa highlight] (e) at (6.5,0) {e};

  \foreach \x/\y in {r/a,a/p1,p1/p2,p2/l,l/e}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

The path for `app` exists, but its endpoint is not terminal. Inserting `app` requires no new nodes. We only need to mark its endpoint.

~~~tikz Trie after also inserting app
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};
  \node[dsa node] (a) at (1.3,0) {a};
  \node[dsa node] (p1) at (2.6,0) {p};
  \node[dsa node,dsa highlight] (p2) at (3.9,0) {p};
  \node[dsa node] (l) at (5.2,0) {l};
  \node[dsa node,dsa highlight] (e) at (6.5,0) {e};

  \foreach \x/\y in {r/a,a/p1,p1/p2,p2/l,l/e}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

| Operation | After inserting apple | After inserting app |
| --- | --- | --- |
| `search("apple")` | true | true |
| `search("app")` | false | true |
| `startsWith("app")` | true | true |

<!-- dsa-anchor: implementation -->

We can reuse the insertion and path-following algorithms from the main lesson. The problem restricts characters to lowercase English letters, so the C++ implementation can use an array of 26 child positions.

~~~pseudocode
FUNCTION FOLLOW(text)
    node ← root
    FOR EACH character IN text
        IF character NOT IN node.children
            RETURN null
        node ← node.children[character]
    RETURN node

PROCEDURE INSERT(word)
    node ← root
    FOR EACH character IN word
        IF character NOT IN node.children
            node.children[character] ← NEW_NODE()
        node ← node.children[character]
    node.terminal ← true

FUNCTION SEARCH(word)
    node ← FOLLOW(word)
    RETURN node ≠ null AND node.terminal

FUNCTION STARTS_WITH(prefix)
    RETURN FOLLOW(prefix) ≠ null
~~~

<!-- dsa-anchor: complexity -->

Complexity
Let $L$ be the length of the word or prefix.

| Operation | Time |
| --- | --- |
| Insertion | $O(L)$ |
| Exact membership | $O(L)$ |
| Prefix membership | $O(L)$ |

The Python bounds assume expected constant-time dictionary operations. The C++ insertion bound is amortised because the node array may occasionally resize. If $N$ is the number of distinct non-empty prefixes stored, the trie contains $N+1$ nodes, including the root. With a fixed alphabet, total storage is $O(N+1)$.

<!-- dsa-anchor: c-17 -->

C++17
~~~cpp
class Trie {
    struct Node {
        array<int, 26> children;
        bool terminal = false;

        Node() {
            children.fill(-1);
        }
    };

    vector<Node> nodes{Node{}};

    int follow(const string& s) {
        int node = 0;

        for (char c : s) {
            int child = nodes[node].children[c - 'a'];

            if (child == -1) {
                return -1;
            }

            node = child;
        }

        return node;
    }

public:
    void insert(string word) {
        int node = 0;

        for (char c : word) {
            int i = c - 'a';

            if (nodes[node].children[i] == -1) {
                nodes[node].children[i] = nodes.size();
                nodes.push_back(Node{});
            }

            node = nodes[node].children[i];
        }

        nodes[node].terminal = true;
    }

    bool search(string word) {
        int node = follow(word);
        return node != -1 && nodes[node].terminal;
    }

    bool startsWith(string prefix) {
        return follow(prefix) != -1;
    }
};
~~~

<!-- dsa-anchor: python -->

Python
~~~python
class Node:
    def __init__(self):
        self.children = {}
        self.terminal = False


class Trie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node = self.root

        for c in word:
            if c not in node.children:
                node.children[c] = Node()

            node = node.children[c]

        node.terminal = True

    def follow(self, s):
        node = self.root

        for c in s:
            if c not in node.children:
                return None

            node = node.children[c]

        return node

    def search(self, word):
        node = self.follow(word)
        return node is not None and node.terminal

    def startsWith(self, prefix):
        return self.follow(prefix) is not None
~~~

:::

## B. 211. Design Add and Search Words Data Structure

[LeetCode 211 — Medium](https://leetcode.com/problems/design-add-and-search-words-data-structure/)

Insert words and search for patterns in which a dot (`.`) matches any single letter.

::: solution Solution

Insertion works exactly as before. Searching changes because a pattern may not specify which character to follow.

| Pattern character | Search behaviour |
| --- | --- |
| Ordinary letter | Follow the corresponding child |
| Dot | Try each existing child |

<!-- dsa-anchor: searching-with-a-wildcard -->

<!-- dsa-anchor: wildcard-search -->

Wildcard search
The trie contains `bad`, `bat` and `dad`.

~~~tikz Trie containing bad, bat and dad
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};
  \node[dsa node] (b) at (-1.5,-1.1) {b};
  \node[dsa node] (d) at (1.5,-1.1) {d};
  \node[dsa node] (a1) at (-1.5,-2.2) {a};
  \node[dsa node] (a2) at (1.5,-2.2) {a};
  \node[dsa node,dsa highlight] (d1) at (-2.3,-3.3) {d};
  \node[dsa node,dsa highlight] (t) at (-.7,-3.3) {t};
  \node[dsa node,dsa highlight] (d2) at (1.5,-3.3) {d};

  \foreach \x/\y in {r/b,r/d,b/a1,d/a2,a1/d1,a1/t,a2/d2}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

Search for `.ad`. The first character is a wildcard, so both `b` and `d` are possible choices. After choosing a branch, the remaining characters must match `ad`. Both `bad` and `dad` satisfy the pattern.

~~~tikz Possible matching paths for the pattern .ad
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};
  \node[dsa node,dsa highlight] (b) at (-1.5,-1.1) {b};
  \node[dsa node,dsa highlight] (d) at (1.5,-1.1) {d};
  \node[dsa node,dsa highlight] (a1) at (-1.5,-2.2) {a};
  \node[dsa node,dsa highlight] (a2) at (1.5,-2.2) {a};
  \node[dsa node,dsa highlight] (d1) at (-2.3,-3.3) {d};
  \node[dsa node,opacity=.3] (t) at (-.7,-3.3) {t};
  \node[dsa node,dsa highlight] (d2) at (1.5,-3.3) {d};

  \foreach \x/\y in {r/b,r/d,b/a1,d/a2,a1/d1,a2/d2}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa edge,opacity=.3] (a1)--(t);

  \node[dsa index,right] at (2.5,-1.1) {.};
  \node[dsa index,right] at (2.5,-2.2) {a};
  \node[dsa index,right] at (2.5,-3.3) {d};
\end{tikzpicture}
~~~

We only need to determine whether a match exists. As soon as one branch succeeds, we can return true without exploring the remaining branches.

| Pattern | Result |
| --- | --- |
| `bad` | true |
| `.ad` | true |
| `ba.` | true |
| `...` | true |
| `..` | false |
| `b..d` | false |

A dot matches exactly one character. The entire pattern must end at a terminal node.

<!-- dsa-anchor: recursive-search -->

The recursive function needs two pieces of information:

- The current trie node.
- The index of the next pattern character.

~~~pseudocode
FUNCTION match(node, pattern, i)
    IF i = LENGTH(pattern)
        RETURN node.terminal

    c ← pattern[i]

    IF c = '.'
        FOR EACH child IN node.children
            IF match(child, pattern, i + 1)
                RETURN true

        RETURN false

    IF c not in node.children
        RETURN false

    RETURN match(node.children[c], pattern, i + 1)
~~~

Every recursive call consumes one character. The search ends when the pattern is exhausted or no matching branch remains.

<!-- dsa-anchor: complexity-2 -->

Complexity
Let $L$ be the pattern length and $d$ be the number of dots. Without wildcards, the search follows a single path and takes $O(L)$ time. With wildcards, each dot can introduce up to 26 possible branches.

A general upper bound is

$$
O(L\cdot 26^d).
$$

However, the algorithm only explores branches that actually exist. If the trie contains $N$ nodes, the search visits at most $N$ nodes, giving another upper bound of $O(N)$ for a fixed alphabet. The actual cost depends on the stored words, the pattern and whether a match is found early. The recursive call stack requires $O(L)$ auxiliary space. Insertion retains the $O(L)$ bound from the previous problem, subject to the same lookup and resizing assumptions.

<!-- dsa-anchor: c-17-2 -->

C++17
~~~cpp
class WordDictionary {
    struct Node {
        array<int, 26> children;
        bool terminal = false;

        Node() {
            children.fill(-1);
        }
    };

    vector<Node> nodes{Node{}};

    bool match(int node, const string& pattern, int i) {
        if (i == int(pattern.size())) {
            return nodes[node].terminal;
        }

        char c = pattern[i];

        if (c == '.') {
            for (int child : nodes[node].children) {
                if (child != -1 &&
                    match(child, pattern, i + 1)) {
                    return true;
                }
            }

            return false;
        }

        int child = nodes[node].children[c - 'a'];

        if (child == -1) {
            return false;
        }

        return match(child, pattern, i + 1);
    }

public:
    void addWord(string word) {
        int node = 0;

        for (char c : word) {
            int i = c - 'a';

            if (nodes[node].children[i] == -1) {
                nodes[node].children[i] = nodes.size();
                nodes.push_back(Node{});
            }

            node = nodes[node].children[i];
        }

        nodes[node].terminal = true;
    }

    bool search(string word) {
        return match(0, word, 0);
    }
};
~~~

<!-- dsa-anchor: python-2 -->

Python
~~~python
class Node:
    def __init__(self):
        self.children = {}
        self.terminal = False


class WordDictionary:
    def __init__(self):
        self.root = Node()

    def addWord(self, word):
        node = self.root

        for c in word:
            if c not in node.children:
                node.children[c] = Node()

            node = node.children[c]

        node.terminal = True

    def match(self, node, pattern, i):
        if i == len(pattern):
            return node.terminal

        c = pattern[i]

        if c == ".":
            for child in node.children.values():
                if self.match(child, pattern, i + 1):
                    return True

            return False

        if c not in node.children:
            return False

        return self.match(node.children[c], pattern, i + 1)

    def search(self, word):
        return self.match(self.root, word, 0)
~~~

:::

## C. 648. Replace Words

[LeetCode 648 — Medium](https://leetcode.com/problems/replace-words/)

Replace each word in a sentence with the shortest dictionary root that is its prefix, if one exists.

::: solution Solution

Insert all dictionary roots into a trie. For each sentence word, follow its character path from the root. Unlike exact membership, we do not need to consume the entire word. We stop as soon as we reach a terminal node.

<!-- dsa-anchor: finding-the-shortest-matching-prefix -->

Finding the shortest matching prefix
Suppose the dictionary contains `cat` and `cattle`.

~~~tikz Trie containing two possible roots for cattle
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {$\epsilon$};
  \node[dsa node] (c) at (1.2,0) {c};
  \node[dsa node] (a) at (2.4,0) {a};
  \node[dsa node,dsa highlight] (t1) at (3.6,0) {t};
  \node[dsa node,dsa highlight] (t2) at (4.8,0) {t};
  \node[dsa node] (l) at (6,0) {l};
  \node[dsa node,dsa highlight] (e) at (7.2,0) {e};

  \foreach \x/\y in {r/c,c/a,a/t1,t1/t2,t2/l,l/e}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index,below] at (t1.south) {Stop here};
\end{tikzpicture}
~~~

The word `cattle` has two matching dictionary roots. However, we encounter the terminal node for `cat` first. Every subsequent node on the path represents a longer prefix, so there is no reason to continue searching.

| Dictionary roots | Word | Replacement |
| --- | --- | --- |
| `cat`, `cattle` | `cattle` | `cat` |
| `cat`, `cattle` | `catching` | `cat` |
| `cat`, `cattle` | `car` | `car` |
| `cat`, `cattle` | `dog` | `dog` |

If a required child is missing before we reach a terminal node, no dictionary root matches the word. We then retain the original word.

<!-- dsa-anchor: the-algorithm -->

~~~pseudocode
FUNCTION shortest_root(word)
    node ← root

    FOR i FROM 0 TO LENGTH(word) - 1
        c ← word[i]

        IF c not in node.children
            RETURN word

        node ← node.children[c]

        IF node.terminal
            RETURN first i + 1 characters of word

    RETURN word
~~~

After constructing the trie, apply this function independently to every word in the sentence.

~~~pseudocode
FUNCTION replace_words(dictionary, sentence)
    INSERT every dictionary root into trie

    result ← empty list

    FOR EACH word IN sentence
        APPEND shortest_root(word) TO result

    RETURN result joined with spaces
~~~

<!-- dsa-anchor: complexity-3 -->

Complexity
Let $D$ be the total number of characters in the dictionary and $S$ be the length of the sentence. Constructing the trie takes $O(D)$ time. Processing the sentence takes $O(S)$ time because each word is examined at most once along its character path.

The total time is

$$
O(D+S).
$$

The trie requires $O(D+1)$ space for a fixed alphabet. Constructing the result requires up to $O(S)$ additional space. The Python bounds assume expected constant-time dictionary operations. The C++ construction bound accounts for node-array growth amortised over all insertions.

<!-- dsa-anchor: c-17-3 -->

C++17
~~~cpp
class Solution {
    struct Node {
        array<int, 26> children;
        bool terminal = false;

        Node() {
            children.fill(-1);
        }
    };

    vector<Node> nodes{Node{}};

    void insert(const string& word) {
        int node = 0;

        for (char c : word) {
            int i = c - 'a';

            if (nodes[node].children[i] == -1) {
                nodes[node].children[i] = nodes.size();
                nodes.push_back(Node{});
            }

            node = nodes[node].children[i];
        }

        nodes[node].terminal = true;
    }

    string shortest_root(const string& word) {
        int node = 0;

        for (int i = 0; i < int(word.size()); i++) {
            int child = nodes[node].children[word[i] - 'a'];

            if (child == -1) {
                return word;
            }

            node = child;

            if (nodes[node].terminal) {
                return word.substr(0, i + 1);
            }
        }

        return word;
    }

public:
    string replaceWords(vector<string>& dictionary,
                        string sentence) {
        nodes = {Node{}};

        for (const string& word : dictionary) {
            insert(word);
        }

        istringstream input(sentence);
        string word;
        string result;

        while (input >> word) {
            if (!result.empty()) {
                result += ' ';
            }

            result += shortest_root(word);
        }

        return result;
    }
};
~~~

<!-- dsa-anchor: python-3 -->

Python
~~~python
class Node:
    def __init__(self):
        self.children = {}
        self.terminal = False


class Trie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node = self.root

        for c in word:
            if c not in node.children:
                node.children[c] = Node()

            node = node.children[c]

        node.terminal = True

    def shortest_root(self, word):
        node = self.root

        for i, c in enumerate(word):
            if c not in node.children:
                return word

            node = node.children[c]

            if node.terminal:
                return word[:i + 1]

        return word


class Solution:
    def replaceWords(self, dictionary, sentence):
        trie = Trie()

        for word in dictionary:
            trie.insert(word)

        result = []

        for word in sentence.split():
            result.append(trie.shortest_root(word))

        return " ".join(result)
~~~

:::
