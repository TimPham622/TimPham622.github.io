---
title: AVL trees
order: 40
description: Derive balancing, rotations and logarithmic height; implement AVL insertion and deletion.
---

An AVL tree is a binary search tree that balances itself by subtree height.

## A. Keeping paths short

Balancing keeps search paths short.

Imagine designing a classification questionnaire. A useful yes-or-no question divides the remaining possibilities into reasonably sized groups. If it always separates just one possibility, the next question still has almost the entire problem to solve. A search tree can deteriorate in exactly that way. AVL balancing does not guarantee equal numbers of nodes on both sides, but it prevents a large difference in their heights, which is the quantity that controls the length of a search.

An ordinary BST can become a chain. An AVL tree is a BST that repairs its shape after insertions and deletions. It is named after G. M. Adelson-Velsky and E. M. Landis, who introduced the structure in 1962.

We use edge-based height: height(`NONE`) = -1, and a leaf has height 0.

$$
h(p)=1+\max(h(p.left),h(p.right)).
$$

Define the balance factor of $p$ as

$$
b(p)=h(p.left)-h(p.right).
$$

::: definition AVL rule
At every node, the balance factor must be -1, 0 or 1. The two child subtrees may differ in height by at most one.
:::

The distinction I want to make here is that we're measuring heights, rather than counting nodes. The tree doesn't have to be complete. We'll keep the height in each node, so to check its balance we don't need to visit both subtrees. When something changes, we can update the height using the values stored in its children.

## B. Rotations

Rotations change the tree's shape without changing its key order.

Write three keys in increasing order, $a<b<c$. If $c$ is the root and $b$ and $a$ form a long left branch, we can make $b$ the new root. The inequality stays the same: $a$ is still smaller and $c$ is still larger. A rotation generalises that rearrangement to whole subtrees. The subtrees contain intervals of possible keys, so each has a uniquely determined place in the new arrangement. This is why we can change the shape without re-sorting the keys.

Try inserting 30, 20 and 10 into an empty BST. At node 30 we now have left height 1 and right height -1, so the balance factor is 2. I'd like to shorten that left path while keeping the BST order.

~~~tikz Right rotation turns the chain 30,20,10 into a balanced tree
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0) {30};
\node[dsa node] (b) at (-.9,-1.1) {20};
\node[dsa node] (c) at (-1.8,-2.2) {10};
\draw[dsa edge] (a)--(b) (b)--(c);
\draw[dsa arrow] (.8,-1)--(2,-1);
\node[dsa node,dsa highlight] (d) at (4,0) {20};
\node[dsa node] (e) at (2.8,-1.2) {10};
\node[dsa node] (f) at (5.2,-1.2) {30};
\draw[dsa edge] (d)--(e) (d)--(f);
\end{tikzpicture}
~~~

We do this with a right rotation. Make the left child the new root of this subtree. If it already has a right subtree, we move that subtree into the old root's left position.

~~~tikz A right rotation transfers the middle subtree B without changing the sorted order
\begin{tikzpicture}
\node[dsa node] (p) at (0,0) {$p$};
\node[dsa node] (q) at (-1.3,-1.2) {$q$};
\node[dsa cell] (a) at (-2.1,-2.4) {$A$};
\node[dsa cell,dsa highlight] (b) at (-.5,-2.4) {$B$};
\node[dsa cell] (c) at (1.3,-1.2) {$C$};
\foreach \x/\y in {p/q,p/c,q/a,q/b}{\draw[dsa edge] (\x)--(\y);}
\draw[dsa arrow] (1.8,-.6)--(3,-.6);
\node[dsa node] (r) at (5,0) {$q$};
\node[dsa cell] (d) at (3.7,-1.2) {$A$};
\node[dsa node] (s) at (6.3,-1.2) {$p$};
\node[dsa cell,dsa highlight] (e) at (5.5,-2.4) {$B$};
\node[dsa cell] (f) at (7.1,-2.4) {$C$};
\foreach \x/\y in {r/d,r/s,s/e,s/f}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

Before and after rotation, every key in $A$ is less than $q$, every key in $B$ is between $q$ and $p$, and every key in $C$ exceeds $p$. The inorder sequence is unchanged. A left rotation reverses the direction of this operation.

~~~pseudocode
FUNCTION rotate_right(p)
    q ← p.left
    p.left ← q.right
    q.right ← p
    UPDATE_HEIGHT(p)
    UPDATE_HEIGHT(q)
    RETURN q

FUNCTION rotate_left(p)
    q ← p.right
    p.right ← q.left
    q.left ← p
    UPDATE_HEIGHT(p)
    UPDATE_HEIGHT(q)
    RETURN q
~~~

Update $p$ first because the height of $q$ now depends on $p$. Each rotation changes only a fixed number of references and heights, so it takes constant time.

## C. Four cases

If $p$ is left-heavy, its left child may lean left or right. If the left child leans right, first rotate that child left. This converts the problem into the ordinary right-rotation case. The other side is symmetric.

~~~tikz Left-right case: rotate the child left and then the root right
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {30};
\node[dsa node] (b) at (-.8,-1) {10};
\node[dsa node,dsa highlight] (c) at (0,-2) {20};
\draw[dsa edge] (a)--(b) (b)--(c);
\draw[dsa arrow] (.6,-.7)--(1.4,-.7);
\node[dsa node] (d) at (2.5,0) {30};
\node[dsa node,dsa highlight] (e) at (1.8,-1) {20};
\node[dsa node] (f) at (1.1,-2) {10};
\draw[dsa edge] (d)--(e) (e)--(f);
\draw[dsa arrow] (3,-.7)--(3.8,-.7);
\node[dsa node,dsa highlight] (g) at (5,0) {20};
\node[dsa node] (h) at (4.3,-1) {10};
\node[dsa node] (i) at (5.7,-1) {30};
\draw[dsa edge] (g)--(h) (g)--(i);
\end{tikzpicture}
~~~

| Shape | Condition at $p$ | Repair |
| --- | --- | --- |
| Left-left | $b(p)>1,\ b(p.\text{left})\ge 0$ | Right rotation at $p$ |
| Left-right | $b(p)>1,\ b(p.\text{left})<0$ | Left rotation at child, right at $p$ |
| Right-right | $b(p)<-1,\ b(p.\text{right})\le 0$ | Left rotation at $p$ |
| Right-left | $b(p)<-1,\ b(p.\text{right})>0$ | Right rotation at child, left at $p$ |

The equality cases are important during deletion. The heavy child can have balance factor zero.

~~~pseudocode
FUNCTION repair(p)
    UPDATE_HEIGHT(p)
    IF BALANCE(p) > 1
        IF BALANCE(p.left) < 0
            p.left ← rotate_left(p.left)
        RETURN rotate_right(p)
    IF BALANCE(p) < -1
        IF BALANCE(p.right) > 0
            p.right ← rotate_right(p.right)
        RETURN rotate_left(p)
    RETURN p
~~~

## D. Insertion and deletion

Start with the ordinary BST algorithms. On returning from each recursive call, repair the affected subtree and return its new root. A rotation may change the overall root, so the caller must assign the returned reference.

~~~pseudocode
FUNCTION insert(p, x)
    IF p = NONE
        RETURN NEW NODE(x, height=0)
    IF x < p.key
        p.left ← insert(p.left, x)
    ELSE IF x > p.key
        p.right ← insert(p.right, x)
    RETURN repair(p)

FUNCTION erase(p, x)
    IF p = NONE
        RETURN NONE
    IF x < p.key
        p.left ← erase(p.left, x)
    ELSE IF x > p.key
        p.right ← erase(p.right, x)
    ELSE
        IF p.left = NONE
            RETURN p.right
        IF p.right = NONE
            RETURN p.left
        s ← MINIMUM(p.right)
        p.key ← s.key
        p.right ← erase(p.right, s.key)
    RETURN repair(p)
~~~

The replacement child in a zero- or one-child deletion is already balanced. All ancestors must still be checked, because the shorter subtree can make its parent unbalanced. Insertion may need one single or double rotation at the first unbalanced ancestor; deletion can require repairs at several ancestors. The same repair function handles both.

## E. Why height stays logarithmic

The AVL balance rule keeps height logarithmic in node count.

The minimum possible number of nodes at each height is a recurrence relation. To create a tree of height $h$ with as few nodes as possible, one child needs height $h-1$, and the AVL condition allows the other child to be no shorter than $h-2$. These are two smaller instances of the same minimum-node question. The recurrence resembles a Fibonacci sequence. Its growth supplies the reason a tree with a fixed number of keys cannot acquire an arbitrarily large height.

Let $N(h)$ be the smallest number of nodes in an AVL tree of height $h$. An empty tree has $N(-1)=0$ and a leaf has $N(0)=1$. To reach height $h$, one child must have height $h-1$. The other must be at least $h-2$; otherwise the heights differ by more than one.

$$
N(h)=1+N(h-1)+N(h-2).
$$

| Height | Minimum nodes |
| --- | --- |
| -1 | 0 |
| 0 | 1 |
| 1 | 2 |
| 2 | 4 |
| 3 | 7 |
| 4 | 12 |

For $h\ge 2$, $N(h-1)\ge N(h-2)$. Therefore $N(h)+1\ge 2(N(h-2)+1)$. Applying this inequality repeatedly reduces the height by two each time while multiplying the lower bound by two. Starting from the leaf or height-one case gives

$$
n+1\ge N(h)+1\ge 2^{\lfloor h/2\rfloor}.
$$

Taking logarithms shows that $h$ grows at most proportionally to $\log_2(n+1)$. Thus for nonempty trees, search, insertion and deletion take $O(\log(n+1))$ time, and recursive updates need $O(\log(n+1))$ working memory. The stored nodes occupy $O(n)$ space. This bound depends on maintaining the AVL rule at every node, not just at the root.

Use [VisuAlgo AVL](https://visualgo.net/en/avl) or [David Galles' AVL visualiser](https://www.cs.usfca.edu/~galles/visualization/AVLtree.html) to try inserting 30, 10, 20 and compare it with ordinary BST insertion. The guide itself uses static diagrams.

## F. Implementations

These owning set implementations maintain stored heights and expose insertion, deletion, membership and sorted keys. The check method is only for testing: it independently checks the stored height, ordering and balance throughout the tree. It is not part of the fast update path.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Store heights so imbalance can be detected after updates.
class AVL {
    struct Node {
        int key;
        Node* left = nullptr;
        Node* right = nullptr;
        int height = 0;
    };

    Node* root = nullptr;

    static int height_of(Node* node) {
        if (!node) {
            return -1;
        }
        return node->height;
    }

    static int balance_factor(Node* node) {
        return height_of(node->left) - height_of(node->right);
    }

    // Recompute height from the taller child.
    static void update_height(Node* node) {
        node->height = 1 + std::max(height_of(node->left), height_of(node->right));
    }

    // Promote the left child and update affected heights.
    static Node* rotate_right(Node* node) {
        Node* promoted = node->left;
        node->left = promoted->right;
        promoted->right = node;
        update_height(node);
        update_height(promoted);
        return promoted;
    }

    // Promote the right child and update affected heights.
    static Node* rotate_left(Node* node) {
        Node* promoted = node->right;
        node->right = promoted->left;
        promoted->left = node;
        update_height(node);
        update_height(promoted);
        return promoted;
    }

    // Apply single or double rotations to restore balance.
    static Node* rebalance(Node* node) {
        update_height(node);
        if (balance_factor(node) > 1) {
            if (balance_factor(node->left) < 0) {
                node->left = rotate_left(node->left);
            }
            return rotate_right(node);
        }
        if (balance_factor(node) < -1) {
            if (balance_factor(node->right) > 0) {
                node->right = rotate_right(node->right);
            }
            return rotate_left(node);
        }
        return node;
    }

    // Insert in search order, repairing on the return path.
    static Node* add(Node* node, int target_key) {
        if (!node) {
            return new Node{target_key};
        }
        if (target_key < node->key) {
            node->left = add(node->left, target_key);
        } else if (target_key > node->key) {
            node->right = add(node->right, target_key);
        }
        return rebalance(node);
    }

    // Delete in search order, then repair the affected ancestors.
    static Node* remove(Node* node, int target_key) {
        if (!node) {
            return nullptr;
        }
        if (target_key < node->key) {
            node->left = remove(node->left, target_key);
        } else if (target_key > node->key) {
            node->right = remove(node->right, target_key);
        } else {
            if (!node->left || !node->right) {
                Node* child = node->left ? node->left : node->right;
                delete node;
                return child;
            }
            Node* successor = node->right;
            while (successor->left) {
                successor = successor->left;
            }
            node->key = successor->key;
            node->right = remove(node->right, node->key);
        }
        return rebalance(node);
    }

    static void collect(Node* node, std::vector<int>& keys_in_order) {
        if (!node) {
            return;
        }
        collect(node->left, keys_in_order);
        keys_in_order.push_back(node->key);
        collect(node->right, keys_in_order);
    }

    static void clear(Node* node) {
        if (!node) {
            return;
        }
        clear(node->left);
        clear(node->right);
        delete node;
    }
~~~

~~~cpp-test
    // Verify ordering, stored heights and balance at each node.
    static int check(Node* node, long long low, long long high) {
        if (!node) {
            return -1;
        }
        assert(low < node->key && node->key < high);
        int l = check(node->left, low, node->key), r = check(node->right, node->key, high);
        assert(l - r >= -1 && l - r <= 1 && node->height == 1 + std::max(l, r));
        return node->height;
    }
~~~

~~~cpp-continue
public:
    AVL() = default;
    AVL(const AVL&) = delete;
    AVL& operator=(const AVL&) = delete;

    ~AVL() {
        clear(root);
    }

    void insert(int target_key) {
        root = add(root, target_key);
    }

    void erase(int target_key) {
        root = remove(root, target_key);
    }

    bool contains(int target_key) const {
        Node* node = root;
        while (node) {
            if (target_key == node->key) {
                return true;
            }
            if (target_key < node->key) {
                node = node->left;
            } else {
                node = node->right;
            }
        }
        return false;
    }

    std::vector<int> keys() const {
        std::vector<int> keys_in_order;
        collect(root, keys_in_order);
        return keys_in_order;
    }
~~~

~~~cpp-test
    void validate() const {
        check(root, LLONG_MIN, LLONG_MAX);
    }
~~~

~~~cpp-continue
};
~~~

~~~cpp-test
int main() {
    AVL t;
    std::set<int> expected;
    std::mt19937 random_generator(23);
    for (int i = 0; i < 1000; ++i) {
        int target_key = static_cast<int>(random_generator() % 101) - 50;
        if (random_generator() % 2) {
            t.insert(target_key);
            expected.insert(target_key);
        } else {
            t.erase(target_key);
            expected.erase(target_key);
        }
        t.validate();
        assert(t.keys() == std::vector<int>(expected.begin(), expected.end()));
        assert(t.contains(target_key) == (expected.count(target_key) != 0));
    }
    for (int target_key : expected) {
        t.erase(target_key);
        t.validate();
    }
    assert(t.keys().empty());
}
~~~

### Python

~~~python
# Store heights so imbalance can be detected after updates.
class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
        self.height = 0


def height_of(node):
    if node is None:
        return -1
    return node.height


def balance_factor(node):
    return height_of(node.left) - height_of(node.right)


# Recompute height from the taller child.
def update_height(node):
    node.height = 1 + max(height_of(node.left), height_of(node.right))


# Promote the left child and update affected heights.
def rotate_right(node):
    promoted = node.left
    node.left = promoted.right
    promoted.right = node
    update_height(node)
    update_height(promoted)
    return promoted


# Promote the right child and update affected heights.
def rotate_left(node):
    promoted = node.right
    node.right = promoted.left
    promoted.left = node
    update_height(node)
    update_height(promoted)
    return promoted


# Apply single or double rotations to restore balance.
def rebalance(node):
    update_height(node)
    if balance_factor(node) > 1:
        if balance_factor(node.left) < 0:
            node.left = rotate_left(node.left)
        return rotate_right(node)
    if balance_factor(node) < -1:
        if balance_factor(node.right) > 0:
            node.right = rotate_right(node.right)
        return rotate_left(node)
    return node


class AVL:
    def __init__(self):
        self.root = None

    def insert(self, target_key):
        # Insert in search order, repairing on the return path.
        def add(node):
            if node is None:
                return Node(target_key)
            if target_key < node.key:
                node.left = add(node.left)
            elif target_key > node.key:
                node.right = add(node.right)
            return rebalance(node)

        self.root = add(self.root)

    def erase(self, target_key):
        # Delete in search order, then repair the affected ancestors.
        def remove(node, key):
            if node is None:
                return None
            if key < node.key:
                node.left = remove(node.left, key)
            elif key > node.key:
                node.right = remove(node.right, key)
            else:
                if node.left is None:
                    return node.right
                if node.right is None:
                    return node.left
                successor = node.right
                while successor.left is not None:
                    successor = successor.left
                node.key = successor.key
                node.right = remove(node.right, successor.key)
            return rebalance(node)

        self.root = remove(self.root, target_key)

    def contains(self, target_key):
        node = self.root
        while node is not None:
            if target_key == node.key:
                return True
            if target_key < node.key:
                node = node.left
            else:
                node = node.right
        return False

    def keys(self):
        keys_in_order = []

        def walk(node):
            if node is not None:
                walk(node.left)
                keys_in_order.append(node.key)
                walk(node.right)

        walk(self.root)
        return keys_in_order
~~~

~~~python-test
    def validate(self):
        # Verify ordering, stored heights and balance at each node.
        def check(node, low, high):
            if node is None:
                return -1
            assert (low is None or low < node.key) and (high is None or node.key < high)
            l, r = check(node.left, low, node.key), check(node.right, node.key, high)
            assert abs(l - r) <= 1 and node.height == 1 + max(l, r)
            return node.height

        check(self.root, None, None)


import random

random_generator = random.Random(23)
t = AVL()
expected = set()
for _ in range(1000):
    target_key = random_generator.randrange(-50, 51)
    if random_generator.randrange(2):
        t.insert(target_key)
        expected.add(target_key)
    else:
        t.erase(target_key)
        expected.discard(target_key)
    t.validate()
    assert t.keys() == sorted(expected)
    assert t.contains(target_key) == (target_key in expected)
for target_key in expected:
    t.erase(target_key)
    t.validate()
assert t.keys() == []
~~~

The checks compare the tree with a standard set after every update and independently recompute heights. Testing the final sorted order alone would not catch a tree that stores all the right keys but has stopped balancing.

[Red-black trees](/DSA-Guide/Trees/Red-Black-Trees/) maintain logarithmic search paths using colours instead of subtree heights. The next lesson compares the two approaches.
