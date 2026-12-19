---
title: Red-black trees
order: 45
description: Understand colour rules, left-leaning red-black balancing, insertion, deletion and comparison with AVL trees.
---

A red-black tree uses node colours to maintain balance.

The [AVL lesson](/DSA-Guide/Trees/AVL-Trees/) showed how a binary search tree can use heights to decide when to rotate. A red-black tree uses a different rule. Each node stores a colour rather than a height. The colours restrict how uneven the paths through the tree can become.

## A. Why colours help

Colour rules prevent any path from becoming excessively long.

Imagine a road network with compulsory checkpoints. Every route from a junction to an exit must pass through the same number of checkpoints, but some routes may have an extra ordinary junction between checkpoints. If ordinary junctions cannot occur consecutively, the longest route cannot be arbitrarily longer than a short one. Black nodes are the checkpoints in this mental model; red nodes are the optional intermediate junctions. This explains the purpose of both colour restrictions before we consider the operations that enforce them.

We can satisfy the BST ordering rule and still end up with something that resembles a linked list. Say each key we insert is greater than the previous one. An ordinary BST grows a long right branch, and searching it becomes linear in the number of keys.

I'd like to keep the paths short, but there's no need to make every branch the same length. The red-black tree allows some variation without letting one branch become much longer than another.

Each node is red or black. Missing children (`NONE`) count as black leaves. These missing leaves are conceptual markers; we need not allocate separate objects for them.

::: definition Red-black properties
- The root is black.
- Every missing child is black.
- A red node cannot have a red child.
- Every path from a node to a missing child contains the same number of black nodes.
:::

~~~tikz Valid red-black tree: the red nodes have black children and every downward path has the same black-node count
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (a) at (0,0) {8};
\node[rbred] (b) at (-2,-1.2) {4};
\node[rbblack] (c) at (2,-1.2) {12};
\node[rbblack] (d) at (-3,-2.4) {2};
\node[rbblack] (e) at (-1,-2.4) {6};
\foreach \x/\y in {a/b,a/c,b/d,b/e}{\draw[dsa edge] (\x)--(\y);}
\node[dsa index] at (-2.3,-3.1) {Missing children are black};
\end{tikzpicture}
~~~

Look at the path through 4 and 2. It contains black nodes 8 and 2, then the missing black child. On the path through 12 we encounter 8 and 12, then the missing black child. We've visited an extra actual node on the first path, but the black count hasn't changed.

## B. Height and the black-node count

Equal black counts constrain the difference between path lengths.

Imagine the shortest and longest paths from the root to a missing child. Each path contains the same number of black nodes. Since two red nodes cannot follow one another, there can be at most one extra red node between successive black nodes. The longest path can therefore be at most twice as long as the shortest, up to the choice of whether we count the missing leaf.

Let $b$ be the number of black actual nodes on a root-to-missing-child path. A tree with that black count has at least $2^b-1$ actual nodes: each black level needs two descendant branches, and adding red nodes cannot reduce that minimum. Thus, with $n$ actual nodes,

$$
n\ge 2^b-1
$$

$$
b\le \log_2(n+1).
$$

There are at most $2b$ actual nodes along any path, since the root is black and consecutive red nodes are forbidden. So the height grows no faster than a constant times $\log_2 (n+1)$. This is enough for logarithmic worst-case searching, insertion and deletion. It is not necessary to remember the exact numerical height bound when using a library.

## C. Rotating and recolouring

Rotations and recolouring restore balance while preserving key order.

Think of the ordered keys stored by a black node and its red child as a small sorted group. A rotation changes which member of the group is drawn at the top; a colour flip changes how keys are grouped across levels. Neither operation is permission to change the sorted sequence. By checking both the ordering and the black-node count after a transformation, we can understand why the operation is useful, rather than memorising colours without knowing their purpose.

Rotations preserve the ordering of keys, as we saw in AVL trees. They change which node is the parent without changing the order in which an inorder traversal reads the keys.

For the implementation we use a left-leaning red-black tree (LLRB). It is a red-black tree with an extra restriction: red connections lean left. We think of a node's colour as the colour of the connection from its parent. A black node and its red left child can be viewed as one larger search node containing two ordered keys. This interpretation helps us understand why splitting and combining these groups preserves the black-node count.

~~~tikz Rotate a red right child left so the smaller key becomes a red left child
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (a) at (0,0) {4};
\node[rbred] (b) at (1,-1.2) {8};
\draw[dsa edge] (a)--(b);
\draw[dsa arrow] (1.7,-.5)--(2.8,-.5);
\node[rbblack] (c) at (4.1,0) {8};
\node[rbred] (d) at (3.1,-1.2) {4};
\draw[dsa edge] (c)--(d);
\end{tikzpicture}
~~~

When rotating left, the promoted node takes the old parent's colour, and the old parent becomes red. Rotating right uses the mirror operation. This moves the red connection without adding a black node to a path.

A colour flip toggles the parent and both children's colours. During insertion, a black parent with two red children becomes a red parent with two black children. Each path through these nodes still contains one black actual node. The red connection may now need repair higher up.

## D. Insertion

First insert a new key as a red leaf, using the ordinary search-tree rule. Making it black would add a black node to only one path; making it red keeps the black count unchanged. It may, however, create a red right connection or two consecutive red connections.

Repair each subtree while returning from recursion:

~~~pseudocode
FUNCTION fix(h)
    IF h.right is red AND h.left is not red
        h ← rotate_left(h)
    IF h.left is red AND h.left.left is red
        h ← rotate_right(h)
    IF h.left is red AND h.right is red
        flip_colours(h)
    RETURN h

FUNCTION insert(h,x)
    IF h = NONE
        RETURN new red node with key x
    IF x < h.key
        h.left ← insert(h.left,x)
    ELSE IF x > h.key
        h.right ← insert(h.right,x)
    RETURN fix(h)

root ← insert(root,x)
root.colour ← BLACK
~~~

For keys 4, 8, 12, the second insertion gives a red right connection, so rotate left. The third gives red connections on both sides of the new root; flip the colours. Finally colour the root black. The result is a black 8 with black children 4 and 12.

Duplicates leave the set unchanged. Each repair uses constant work, and there are logarithmically many ancestors.

## E. Deletion

Deleting a red leaf is straightforward. Deleting a black leaf would remove one black node from a path. We need to avoid arriving at a leaf that cannot be removed without breaking the colour rules.

The left-leaning algorithm prepares each branch before descending. Think of a black node with no red children as a group holding just one key. If we descend into such a group, we first try to move a red connection towards it. We can combine a parent with its children by flipping colours, or borrow a red connection from a sibling by rotating. These are temporary changes that are repaired on the way back up.

There are two helper operations. When descending left and both the left child and its left child are black, `move_red_left` makes a red connection available on the left. If the right sibling has a red left connection, rotate that sibling right, rotate the parent left and flip colours again. The symmetric purpose of `move_red_right` is to make the right branch ready.

~~~pseudocode
FUNCTION move_red_left(h)
    flip_colours(h)
    IF h.right.left is red
        h.right ← rotate_right(h.right)
        h ← rotate_left(h)
        flip_colours(h)
    RETURN h

FUNCTION move_red_right(h)
    flip_colours(h)
    IF h.left.left is red
        h ← rotate_right(h)
        flip_colours(h)
    RETURN h
~~~

These helpers are called only in the appropriate deletion cases, where the children required by the colour flip exist. They are not general operations for arbitrary binary trees.

When the requested key is at an internal node with a right subtree, replace it with its inorder successor (the smallest key in its right subtree), then delete that successor. The key order is preserved because all left keys are smaller and the remaining right keys are larger.

~~~pseudocode
FUNCTION delete_min(h)
    IF h.left = NONE
        RETURN NONE
    IF h.left is black AND h.left.left is black
        h ← move_red_left(h)
    h.left ← delete_min(h.left)
    RETURN balance(h)

FUNCTION erase(h,x)
    IF x < h.key
        IF h.left is black AND h.left.left is black
            h ← move_red_left(h)
        h.left ← erase(h.left,x)
    ELSE
        IF h.left is red
            h ← rotate_right(h)
        IF x = h.key AND h.right = NONE
            RETURN NONE
        IF h.right is black AND h.right.left is black
            h ← move_red_right(h)
        IF x = h.key
            h.key ← minimum(h.right).key
            h.right ← delete_min(h.right)
        ELSE
            h.right ← erase(h.right,x)
    RETURN balance(h)
~~~

The deletion balance operation is almost the same as insertion fix: rotate a red right connection left, rotate consecutive left-red connections right, and flip two red children. Before deleting, check that the key exists. If the root has two black children, temporarily colour it red to let the helpers move red connections down. After the operation, colour the remaining root black.

### Trace: delete a black leaf

Start with black 8 and black children 4 and 12. Count black actual nodes on every path from the root to a missing child; we do not count the missing child itself.

~~~tikz Black root and two black leaves; temporarily making the root red lowers every path count equally.
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (a) at (0,0) {8};
\node[rbblack] (b) at (-1,-1.2) {4};
\node[rbblack] (c) at (1,-1.2) {12};
\draw[dsa edge] (a)--(b); \draw[dsa edge] (a)--(c);
\node[dsa index] at (0,-2) {2 black nodes per path};
\draw[dsa arrow] (1.6,-.6)--(2.5,-.6);
\node[rbred] (d) at (4,0) {8};
\node[rbblack] (e) at (3,-1.2) {4};
\node[rbblack] (f) at (5,-1.2) {12};
\draw[dsa edge] (d)--(e); \draw[dsa edge] (d)--(f);
\node[dsa index] at (4,-2) {1 black node per path};
\end{tikzpicture}
~~~

We cannot simply remove black 4: the left path would lose a black node while the right path would not. Since both children are black, the implementation temporarily makes the root red. Flipping all three colours makes 4 red and leaves the same number of black nodes on each path.

~~~tikz Flip colours, then delete red 4; the right red connection is still waiting to be repaired.
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (a) at (0,0) {8};
\node[rbred] (b) at (-1,-1.2) {4};
\node[rbred] (c) at (1,-1.2) {12};
\draw[dsa edge] (a)--(b); \draw[dsa edge] (a)--(c);
\node[dsa index] at (0,-2) {Flip colours};
\draw[dsa arrow] (1.6,-.6)--(2.5,-.6);
\node[rbblack] (d) at (4,0) {8};
\node[rbred] (e) at (5,-1.2) {12};
\draw[dsa edge] (d)--(e);
\node[dsa index] at (4,-2) {Remove 4};
\end{tikzpicture}
~~~

Removing a red leaf does not alter the black count. However, the red connection now leans right. On the way back up, the balance helper rotates left.

~~~tikz Left rotation promotes black 12 and makes 8 its red left child.
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (a) at (0,0) {8};
\node[rbred] (b) at (1,-1.2) {12};
\draw[dsa edge] (a)--(b);
\draw[dsa arrow] (1.7,-.5)--(2.8,-.5);
\node[rbblack] (c) at (4.1,0) {12};
\node[rbred] (d) at (3.1,-1.2) {8};
\draw[dsa edge] (c)--(d);
\end{tikzpicture}
~~~

| State | Black actual nodes on each path | Reason |
| --- | ---: | --- |
| Original tree | 2 | Root and child are black |
| Root temporarily red | 1 | Every path loses one black node |
| After colour flip | 1 | Black root, red children |
| After deleting 4 | 1 | Only a red node is removed |
| After rotating left | 1 | Promoted root is black |

The final tree has a black root, a red left child and equal black counts. Its black height has decreased uniformly.

### Trace: borrowing from the right sibling

Consider black root 8, black left leaf 4, and black right child 12 with red left child 10. We want to delete 4. After the root becomes red, the following operations prepare the left branch.

| Step | Local subtree after the step | Black actual nodes per path |
| --- | --- | ---: |
| Flip colours | Black 8, red 4 and 12, red 10 under 12 | 1 |
| Rotate right at 12 | Red 10 above red 12, attached to black 8 | 1 |
| Rotate left at 8 | Black 10 above red 8 and 12; 4 is red under 8 | 1 |
| Flip colours at 10 | Red 10 above black 8 and 12; 4 remains red | 1 |
| Delete red 4, then make root black | Black 10 with black children 8 and 12 | 2 |

The middle states temporarily violate the red-link rules. That is why the helper performs all four changes before the recursive call. The corresponding rightward helper borrows from a red left grandchild. In both directions, the aim is to reach a removable red leaf without changing just one path's black count.

When following the implementation below, locate `move_red_left` and `move_red_right`, then `delete_min`, `delete_node` and `fix_after_delete`. These implement the same operations as the pseudocode. The [University of San Francisco red-black tree visualisation](https://www.cs.usfca.edu/~galles/visualization/RedBlack.html) uses conventional red-black balancing, so use the traces above to study the exact left-leaning algorithm.

## F. AVL versus red-black trees

AVL and red-black trees balance using different rules.

| Property | AVL | Red-black |
| --- | --- | --- |
| Balancing information | Subtree height or balance factor | One colour |
| Restriction | Child heights differ by at most one | Equal black counts; no consecutive red nodes |
| Search | $O(\log n)$ worst case | $O(\log n)$ worst case |
| Insert and delete | $O(\log n)$ worst case | $O(\log n)$ worst case |
| Shape | More strictly height-balanced | Allows more uneven branches |

An AVL tree can offer shorter search paths because it imposes a stricter height condition. Conventional red-black trees can require fewer rotations on some updates. Actual speed depends on the implementation and workload; the left-leaning variant has its own rotation behaviour. Neither structure has a better asymptotic search or update bound than the other.

~~~context
{"title":"Ordered maps in Java","paragraphs":["An ordered map keeps keys in order so a program can find the next key, the previous key or a range of matching entries. Java's TreeMap is documented as a red-black tree implementation with logarithmic costs for its principal operations.","C++ std::map and std::set offer similar ordered operations and logarithmic search and update guarantees. The C++ standard does not require a particular balancing algorithm."],"reference":{"label":"Java TreeMap documentation","url":"https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html"}}
~~~

## G. Implementations

The following set implementations use left-leaning red-black trees with distinct integer keys. They check every property after each update, including the stricter left-leaning rule. A sorted list alone cannot establish that a tree remains balanced.

### C++17

The tree owns its nodes. Insertion allocates a node, deletion releases it, and the destructor releases any remaining nodes. Rotations only reconnect existing nodes.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Maintain left-leaning red links and equal black heights.
class RB {
    struct Node {
        int key;
        bool red = true;
        Node* left = nullptr;
        Node* right = nullptr;

        explicit Node(int target_key) : key(target_key) {
        }
    };

    Node* root = nullptr;

    // Treat missing nodes as black.
    static bool is_red(const Node* current) {
        return current && current->red;
    }

    // Rotate left while transferring the original parent colour.
    static Node* rotate_left(Node* node) {
        Node* promoted = node->right;
        node->right = promoted->left;
        promoted->red = node->red;
        node->red = true;
        promoted->left = node;
        return promoted;
    }

    // Rotate right while transferring the original parent colour.
    static Node* rotate_right(Node* node) {
        Node* promoted = node->left;
        node->left = promoted->right;
        promoted->red = node->red;
        node->red = true;
        promoted->right = node;
        return promoted;
    }

    // Exchange parent and child colours without changing black counts.
    static void flip_colours(Node* node) {
~~~

~~~cpp-test
        assert(node && node->left && node->right);
~~~

~~~cpp-continue
        node->red = !node->red;
        node->left->red = !node->left->red;
        node->right->red = !node->right->red;
    }

    // Repair right-leaning links and consecutive red links after insertion.
    static Node* fix_after_insert(Node* node) {
        if (is_red(node->right) && !is_red(node->left)) {
            node = rotate_left(node);
        }
        if (is_red(node->left) && is_red(node->left->left)) {
            node = rotate_right(node);
        }
        if (is_red(node->left) && is_red(node->right)) {
            flip_colours(node);
        }
        return node;
    }

    // Restore the left-leaning invariants after deletion.
    static Node* fix_after_delete(Node* node) {
        if (is_red(node->right)) {
            node = rotate_left(node);
        }
        if (is_red(node->left) && is_red(node->left->left)) {
            node = rotate_right(node);
        }
        if (is_red(node->left) && is_red(node->right)) {
            flip_colours(node);
        }
        return node;
    }

    // Insert a red node, then repair on the return path.
    static Node* insert_node(Node* node, int target_key) {
        if (!node) {
            return new Node(target_key);
        }
        if (target_key < node->key) {
            node->left = insert_node(node->left, target_key);
        } else if (target_key > node->key) {
            node->right = insert_node(node->right, target_key);
        }
        return fix_after_insert(node);
    }

    // Move a red link left before descending for deletion.
    static Node* move_red_left(Node* node) {
        flip_colours(node);
        if (is_red(node->right->left)) {
            node->right = rotate_right(node->right);
            node = rotate_left(node);
            flip_colours(node);
        }
        return node;
    }

    // Move a red link right before descending for deletion.
    static Node* move_red_right(Node* node) {
        flip_colours(node);
        if (is_red(node->left->left)) {
            node = rotate_right(node);
            flip_colours(node);
        }
        return node;
    }

    static int minimum(const Node* node) {
        const Node* current = node;
        while (current->left) {
            current = current->left;
        }
        return current->key;
    }

    // Ensure the left child can lose a key safely.
    static Node* delete_min(Node* node) {
        if (!node->left) {
            delete node;
            return nullptr;
        }
        if (!is_red(node->left) && !is_red(node->left->left)) {
            node = move_red_left(node);
        }
        node->left = delete_min(node->left);
        return fix_after_delete(node);
    }

    // Prepare the descent, delete the key and rebalance.
    static Node* delete_node(Node* node, int target_key) {
        if (target_key < node->key) {
            if (!is_red(node->left) && !is_red(node->left->left)) {
                node = move_red_left(node);
            }
            node->left = delete_node(node->left, target_key);
        } else {
            if (is_red(node->left)) {
                node = rotate_right(node);
            }
            if (target_key == node->key && !node->right) {
                delete node;
                return nullptr;
            }
            if (!is_red(node->right) && !is_red(node->right->left)) {
                node = move_red_right(node);
            }
            if (target_key == node->key) {
                node->key = minimum(node->right);
                node->right = delete_min(node->right);
            } else {
                node->right = delete_node(node->right, target_key);
            }
        }
        return fix_after_delete(node);
    }

    static void clear(Node* node) {
        if (!node) {
            return;
        }
        clear(node->left);
        clear(node->right);
        delete node;
    }

    static void collect_keys(const Node* node, vector<int>& result) {
        if (!node) {
            return;
        }
        collect_keys(node->left, result);
        result.push_back(node->key);
        collect_keys(node->right, result);
    }
~~~

~~~cpp-test
    // Check ordering, red links and equal black heights.
    static int check(const Node* node, long long lower_key, long long upper_key) {
        if (!node) {
            return 1;
        }
        assert(lower_key < node->key && node->key < upper_key);
        assert(!is_red(node->right));
        assert(!node->red || (!is_red(node->left) && !is_red(node->right)));
        int a = check(node->left, lower_key, node->key),
            b = check(node->right, node->key, upper_key);
        assert(a == b);
        return a + !node->red;
    }
~~~

~~~cpp-continue
public:
    RB() = default;
    // Prevent two trees from owning the same nodes.
    RB(const RB&) = delete;
    RB& operator=(const RB&) = delete;

    ~RB() {
        clear(root);
    }

    bool contains(int target_key) const {
        const Node* current = root;
        while (current) {
            if (target_key == current->key) {
                return true;
            }
            if (target_key < current->key) {
                current = current->left;
            } else {
                current = current->right;
            }
        }
        return false;
    }

    void insert(int target_key) {
        root = insert_node(root, target_key);
        root->red = false;
    }

    void erase(int target_key) {
        if (!contains(target_key)) {
            return;
        }
        if (!is_red(root->left) && !is_red(root->right)) {
            root->red = true;
        }
        root = delete_node(root, target_key);
        if (root) {
            root->red = false;
        }
    }

    vector<int> keys() const {
        vector<int> result;
        collect_keys(root, result);
        return result;
    }
~~~

~~~cpp-test
    void validate() const {
        assert(!is_red(root));
        check(root, -(1LL << 60), 1LL << 60);
    }
~~~

~~~cpp-continue
};
~~~

~~~cpp-test
int main() {
    RB t;
    set<int> expected;
    mt19937 random_generator(23);
    for (int i = 0; i < 4000; ++i) {
        int target_key = int(random_generator() % 201) - 100;
        if (random_generator() % 2) {
            t.insert(target_key);
            expected.insert(target_key);
        } else {
            t.erase(target_key);
            expected.erase(target_key);
        }
        t.validate();
        assert(t.keys() == vector<int>(expected.begin(), expected.end()));
        assert(t.contains(target_key) == (expected.count(target_key) != 0));
    }
    for (int target_key : expected) {
        t.erase(target_key);
        t.validate();
    }
    assert(t.keys().empty());
    for (int i = 0; i < 200; ++i) {
        t.insert(i);
        t.validate();
    }
    for (int i = 199; i >= 0; --i) {
        t.erase(i);
        t.validate();
    }
    assert(t.keys().empty());
}
~~~

### Python

~~~python
# Maintain left-leaning red links and equal black heights.
class Node:
    def __init__(self, target_key):
        self.key = target_key
        self.red = True
        self.left = self.right = None


# Treat missing nodes as black.
def is_red(current):
    return current is not None and current.red


# Rotate left while transferring the original parent colour.
def rotate_left(node):
    promoted = node.right
    node.right = promoted.left
    promoted.red = node.red
    node.red = True
    promoted.left = node
    return promoted


# Rotate right while transferring the original parent colour.
def rotate_right(node):
    promoted = node.left
    node.left = promoted.right
    promoted.red = node.red
    node.red = True
    promoted.right = node
    return promoted


# Exchange parent and child colours without changing black counts.
def flip_colours(node):
    node.red = not node.red
    node.left.red = not node.left.red
    node.right.red = not node.right.red


# Repair right-leaning links and consecutive red links after insertion.
def fix_after_insert(node):
    if is_red(node.right) and not is_red(node.left):
        node = rotate_left(node)
    if is_red(node.left) and is_red(node.left.left):
        node = rotate_right(node)
    if is_red(node.left) and is_red(node.right):
        flip_colours(node)
    return node


# Restore the left-leaning invariants after deletion.
def fix_after_delete(node):
    if is_red(node.right):
        node = rotate_left(node)
    if is_red(node.left) and is_red(node.left.left):
        node = rotate_right(node)
    if is_red(node.left) and is_red(node.right):
        flip_colours(node)
    return node


# Insert a red node, then repair on the return path.
def insert_node(node, target_key):
    if node is None:
        return Node(target_key)
    if target_key < node.key:
        node.left = insert_node(node.left, target_key)
    elif target_key > node.key:
        node.right = insert_node(node.right, target_key)
    return fix_after_insert(node)


# Move a red link left before descending for deletion.
def move_red_left(node):
    flip_colours(node)
    if is_red(node.right.left):
        node.right = rotate_right(node.right)
        node = rotate_left(node)
        flip_colours(node)
    return node


# Move a red link right before descending for deletion.
def move_red_right(node):
    flip_colours(node)
    if is_red(node.left.left):
        node = rotate_right(node)
        flip_colours(node)
    return node


def minimum(node):
    while node.left is not None:
        node = node.left
    return node.key


# Ensure the left child can lose a key safely.
def delete_min(node):
    if node.left is None:
        return None
    if not is_red(node.left) and not is_red(node.left.left):
        node = move_red_left(node)
    node.left = delete_min(node.left)
    return fix_after_delete(node)


# Prepare the descent, delete the key and rebalance.
def delete_node(node, target_key):
    if target_key < node.key:
        if not is_red(node.left) and not is_red(node.left.left):
            node = move_red_left(node)
        node.left = delete_node(node.left, target_key)
    else:
        if is_red(node.left):
            node = rotate_right(node)
        if target_key == node.key and node.right is None:
            return None
        if not is_red(node.right) and not is_red(node.right.left):
            node = move_red_right(node)
        if target_key == node.key:
            node.key = minimum(node.right)
            node.right = delete_min(node.right)
        else:
            node.right = delete_node(node.right, target_key)
    return fix_after_delete(node)


class RB:
    def __init__(self):
        self.root = None

    def contains(self, target_key):
        current = self.root
        while current is not None:
            if target_key == current.key:
                return True
            if target_key < current.key:
                current = current.left
            else:
                current = current.right
        return False

    def insert(self, target_key):
        self.root = insert_node(self.root, target_key)
        self.root.red = False

    def erase(self, target_key):
        if not self.contains(target_key):
            return
        if not is_red(self.root.left) and not is_red(self.root.right):
            self.root.red = True
        self.root = delete_node(self.root, target_key)
        if self.root is not None:
            self.root.red = False

    def keys(self):
        result = []

        def collect_keys(current):
            if current is not None:
                collect_keys(current.left)
                result.append(current.key)
                collect_keys(current.right)

        collect_keys(self.root)
        return result
~~~

~~~python-test
    def validate(self):
        assert not is_red(self.root)

        # Check ordering, red links and equal black heights.
        def check(current, lower_key, upper_key):
            if current is None:
                return 1
            assert lower_key < current.key < upper_key
            assert not is_red(current.right)
            assert not current.red or (not is_red(current.left) and not is_red(current.right))
            a = check(current.left, lower_key, current.key)
            b = check(current.right, current.key, upper_key)
            assert a == b
            return a + (not current.red)

        check(self.root, float("-inf"), float("inf"))


import random

random_generator = random.Random(23)
t = RB()
expected = set()
for _ in range(4000):
    target_key = random_generator.randrange(-100, 101)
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
for i in range(200):
    t.insert(i)
    t.validate()
for i in range(199, -1, -1):
    t.erase(i)
    t.validate()
assert t.keys() == []
~~~

Continue to [Tree applications](/DSA-Guide/Trees/Applications/) for ordered collections and range queries.
