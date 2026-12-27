---
title: Red-black trees
order: 45
description: Understand colour rules, left-leaning red-black balancing, insertion, deletion and comparison with AVL trees.
---

The [AVL lesson](/DSA-Guide/Trees/AVL-Trees/) showed how we can maintain a binary search tree's balance by comparing the heights of its subtrees. A red-black tree keeps track of balance differently: instead of storing a height or balance factor, each node has a colour. The colours impose rules on the paths through the tree. These rules allow more variation in shape than an AVL tree, while still keeping its height logarithmic.

## A. Why colours help

The cost of searching a binary search tree depends on its height. Even when the keys are in the correct order, an ordinary BST can develop a long chain of nodes.

A red-black tree is a binary search tree in which each node is either red or black. We use the colours to control how many nodes can appear along different paths.

~~~tikz A red-black tree with two black actual nodes on every path from the root to a missing child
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

Trace the paths from the root to the nodes containing 2 and 12. The first visits 8, 4 and 2, while the second visits only 8 and 12. Both contain two black nodes. The red node allows one path to be longer without changing its black-node count.

Equal black counts alone would not be enough to keep the tree balanced. We could make a long chain of red nodes below a black root and still have one black actual node on each path. To prevent this, red nodes cannot have red children.

::: definition Red-black properties
- Every node is red or black.
- The root is black.
- Every missing child (`NONE`) is treated as black.
- A red node cannot have a red child.
- Every path from a given node to a missing child contains the same number of black nodes.
:::

Missing children are conceptual black leaves. We can represent them with the usual null pointers or references rather than allocating additional nodes. In the example above, all paths from 8 to a missing child have the same black count. The same must also be true when starting at any other node, such as 4.

~~~context
{
  "title": "Two colours and balanced trees",
  "paragraphs": [
    "In 1978, Leo Guibas and Robert Sedgewick published a framework that described balanced search trees using two colours. It related several balancing techniques and developed update algorithms that could rebalance trees while descending toward a leaf."
  ],
  "reference": {
    "label": "Guibas and Sedgewick: A dichromatic framework for balanced trees (1978)",
    "url": "https://sedgewick.io/wp-content/themes/sedgewick/papers/1978Dichromatic.pdf"
  }
}
~~~

## B. Height and the black-node count

We can now use the colour rules to see why the height of a red-black tree is logarithmic.

Let $b$ be the number of black actual (stored) nodes on a path from the root to a missing child. We include the root and exclude the missing child itself. The red-black properties ensure that this count is the same for every such path.

Since a red node cannot have a red child, there can be at most one red node after each black node on a path. A nonempty tree with a black root therefore has at most $2b$ actual nodes on any root-to-leaf path. Using our definition of height as the number of edges, we have

$$
h+1\le 2b.
$$

How large can $b$ be for a tree containing $n$ nodes? Consider the smallest tree that can have a particular black-node count. Each black node needs two branches with one fewer black node remaining. Red nodes add to the number of actual nodes without reducing the required black-node count below them.

~~~tikz The smallest trees with black-node counts of one and two have one and three actual nodes
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (s0n8) at (0,0) {8};
\node[rbblack] (s1n8) at (4.4,0) {8};
\node[rbblack] (s1n4) at (3.4,-1.2) {4};
\node[rbblack] (s1n12) at (5.4,-1.2) {12};
\draw[dsa edge] (s1n8)--(s1n4);
\draw[dsa edge] (s1n8)--(s1n12);
\node[dsa index] at (0,-1.85) {b = 1};
\node[dsa index] at (4.4,-1.85) {b = 2};
\end{tikzpicture}
~~~

~~~tikz A black-node count of three requires at least seven actual nodes
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (a) at (0,0) {8};
\node[rbblack] (b) at (-1.7,-1.2) {4};
\node[rbblack] (c) at (1.7,-1.2) {12};
\node[rbblack] (d) at (-2.5,-2.4) {2};
\node[rbblack] (e) at (-.9,-2.4) {6};
\node[rbblack] (f) at (.9,-2.4) {10};
\node[rbblack] (g) at (2.5,-2.4) {14};
\foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

The smallest possible tree for each $b$ is a perfect binary tree containing only black nodes. To see why, consider any subtree with black count $b$. If its root is black, both child subtrees need black count $b-1$. If its root is red, both child subtrees still need black count $b$. Such a red root cannot occur in a minimum-size subtree: either child by itself already has the required black count.

Starting with zero required black nodes, the minimum size is therefore

$$
N(0)=0,\qquad N(b)=1+2N(b-1)\quad (b\ge 1).
$$

This is the same doubling pattern we saw in the Tree structure lesson. Expanding the recurrence gives

$$
N(b)=1+2+4+\cdots+2^{b-1}=2^b-1
$$

for $b\ge 1$. Since a tree with $n$ nodes cannot contain fewer than this minimum,

$$
\begin{aligned}
n&\ge 2^b-1\\
n+1&\ge 2^b\\
\log_2(n+1)&\ge b.
\end{aligned}
$$

Combining this with the path length bound,

$$
h+1\le 2b\le 2\log_2(n+1).
$$

The height is therefore $O(\log n)$ for growing $n$. Searching a red-black tree uses the ordinary BST search algorithm; the colour rules are what keep its worst-case running time logarithmic. Insertions and deletions must preserve these rules to retain that guarantee.

## C. Rotating and recolouring

As in AVL trees, rotations change the shape of the tree without changing its inorder sequence. Red-black trees also adjust node colours during these rotations.

There are several ways to implement red-black balancing. Here we use a left-leaning red-black tree (LLRB), which has an additional rule: a red node must be a left child once an operation is complete. We can think of a black node and its red left child as a single group containing two ordered keys. The group still contributes just one black node to any path through it. This interpretation will help us understand both insertion and deletion.

~~~tikz A black node and its red left child represent a group of two ordered keys
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (a) at (0,0) {8};
\node[rbred] (b) at (-1,-1.2) {4};
\draw[dsa edge] (a)--(b);
\draw[dsa arrow] (1,-.55)--(2.1,-.55);
\node[dsa cell,minimum width=2cm] at (3.6,-.55) {4, 8};
\end{tikzpicture}
~~~

<!-- dsa-anchor: left-rotation -->

### Rotations

When a node has a red right child and no red left child, we can rotate left to make the red link lean left.

~~~tikz Rotate left so the red right child becomes the parent and the smaller key becomes its red left child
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

The promoted node takes the original parent's colour, and the original parent becomes red. This is important: if we changed the links without transferring the colours, we could change the black count of a path through the subtree.

<!-- dsa-anchor: right-rotation -->

Two consecutive red links on the left violate the rule against a red node having a red child. A right rotation at the top node changes the two links into red children of the same parent.

~~~tikz Right rotation changes consecutive red left links into two red children
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (s0n12) at (0,0) {12};
\node[rbred] (s0n8) at (-0.65,-1.1) {8};
\node[rbred] (s0n4) at (-1.3,-2.2) {4};
\node[rbblack] (s1n8) at (4.4,0) {8};
\node[rbred] (s1n4) at (3.4,-1.2) {4};
\node[rbred] (s1n12) at (5.4,-1.2) {12};
\draw[dsa edge] (s0n12)--(s0n8);
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa edge] (s1n8)--(s1n4);
\draw[dsa edge] (s1n8)--(s1n12);
\draw[dsa arrow] (1.65,-.55)--(2.75,-.55);
\node[dsa index] at (0,-2.85) {Before};
\node[dsa index] at (4.4,-2.85) {After};
\end{tikzpicture}
~~~

The promoted node again inherits the original parent's colour, and the original parent becomes red. We now have a temporary red right link, which the next operation can repair.

### Colour flip

If a black node has two red children, we can change the parent to red and both children to black. This is called a colour flip.

~~~tikz Flipping a black parent and its red children preserves one black node on each path through the group
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (s0n8) at (0,0) {8};
\node[rbred] (s0n4) at (-1,-1.2) {4};
\node[rbred] (s0n12) at (1,-1.2) {12};
\node[rbred] (s1n8) at (4.4,0) {8};
\node[rbblack] (s1n4) at (3.4,-1.2) {4};
\node[rbblack] (s1n12) at (5.4,-1.2) {12};
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa edge] (s0n8)--(s0n12);
\draw[dsa edge] (s1n8)--(s1n4);
\draw[dsa edge] (s1n8)--(s1n12);
\draw[dsa arrow] (1.65,-.55)--(2.75,-.55);
\node[dsa index] at (0,-1.85) {Before};
\node[dsa index] at (4.4,-1.85) {After};
\end{tikzpicture}
~~~

Every path through these three nodes still contains one black node, but that black node is now one level lower. The red parent may create another violation higher up the tree, so we continue checking as we return through the recursive calls.

A colour flip also works in reverse: a red parent with two black children becomes a black parent with two red children. This reverse operation will be useful during deletion. The following helper functions carry out the rotations and colour flips. We use `is_red` rather than directly reading a node's colour because a missing child must be treated as black.

~~~pseudocode
FUNCTION is_red(node)
    RETURN node ≠ NONE AND node.red

FUNCTION rotate_left(node)
    promoted ← node.right
    node.right ← promoted.left
    promoted.left ← node
    promoted.red ← node.red
    node.red ← TRUE
    RETURN promoted

FUNCTION rotate_right(node)
    promoted ← node.left
    node.left ← promoted.right
    promoted.right ← node
    promoted.red ← node.red
    node.red ← TRUE
    RETURN promoted

PROCEDURE flip_colours(node)
    node.red ← NOT node.red
    node.left.red ← NOT node.left.red
    node.right.red ← NOT node.right.red
~~~

The `AND` conditions use short-circuit evaluation, so `is_red(node)` does not read `node.red` when the node is missing. These helpers assume that the required children exist. We only use them in the colour configurations identified by the balancing algorithm. A rotation returns the new root of the subtree, so the caller must update its reference to that subtree.

## D. Insertion

We insert a new key using the ordinary BST insertion algorithm. The difference is that every new node is initially red.

Why red? Inserting a black node would increase the black count along just one path. A red leaf keeps the black count unchanged, although it may introduce a red right link or consecutive red links. We can repair these violations with the operations from the previous section.

<!-- dsa-anchor: inserting-4-8-and-12 -->

Suppose we start with an empty tree and insert the key 4. The new node is initially red, then becomes black because it is the root.

Inserting 8 then creates a red right child. A left rotation gives us a black 8 with a red left child containing 4.

~~~tikz Inserting 8 into the tree containing 4 creates a red right link; rotating left restores the left-leaning rule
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

Now insert 12. The black root has two red children, so we flip their colours. The root becomes red, and both children become black. At the end of the insertion, we make the root black again.

~~~tikz Inserting 12 creates two red children; a colour flip moves the red colour to the root
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (s0n8) at (0,0) {8};
\node[rbred] (s0n4) at (-1,-1.2) {4};
\node[rbred] (s0n12) at (1,-1.2) {12};
\node[rbred] (s1n8) at (4.4,0) {8};
\node[rbblack] (s1n4) at (3.4,-1.2) {4};
\node[rbblack] (s1n12) at (5.4,-1.2) {12};
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa edge] (s0n8)--(s0n12);
\draw[dsa edge] (s1n8)--(s1n4);
\draw[dsa edge] (s1n8)--(s1n12);
\draw[dsa arrow] (1.65,-.55)--(2.75,-.55);
\node[dsa index] at (0,-1.85) {After inserting 12};
\node[dsa index] at (4.4,-1.85) {After colour flip};
\end{tikzpicture}
~~~

~~~tikz The root is recoloured black at the end of insertion
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (s0n8) at (0,0) {8};
\node[rbblack] (s0n4) at (-1,-1.2) {4};
\node[rbblack] (s0n12) at (1,-1.2) {12};
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa edge] (s0n8)--(s0n12);
\node[dsa index] at (0,-1.85) {Final tree};
\end{tikzpicture}
~~~

### Insertion algorithm

We check the following conditions in order while returning from each recursive call.

~~~pseudocode
FUNCTION fix_after_insert(node)
    IF is_red(node.right) AND NOT is_red(node.left)
        node ← rotate_left(node)
    IF is_red(node.left) AND is_red(node.left.left)
        node ← rotate_right(node)
    IF is_red(node.left) AND is_red(node.right)
        flip_colours(node)
    RETURN node

FUNCTION insert_node(node, x)
    IF node = NONE
        RETURN new red node with key x
    IF x < node.key
        node.left ← insert_node(node.left, x)
    ELSE IF x > node.key
        node.right ← insert_node(node.right, x)
    RETURN fix_after_insert(node)

FUNCTION insert(root, x)
    root ← insert_node(root, x)
    root.red ← FALSE
    RETURN root
~~~

The separate `insert` function ensures that the root is black after all the local repairs. As in our earlier BST implementation, duplicate keys do not create new nodes.

Each call performs a constant amount of work apart from its recursive call. Since the height is logarithmic, insertion has $O(\log n)$ worst-case time and auxiliary space for the recursive call stack (constant for an empty tree).

## E. Deletion

Removing a node must also preserve the black-node count. If the node is a red leaf, removing it does not change the black count on any path.

~~~tikz Removing a red leaf leaves the black-node count unchanged
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (s0n8) at (0,0) {8};
\node[rbred] (s0n4) at (-1,-1.2) {4};
\node[rbblack] (s1n8) at (4.4,0) {8};
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa arrow] (1.65,-.55)--(2.75,-.55);
\node[dsa index] at (0,-1.85) {Before};
\node[dsa index] at (4.4,-1.85) {After};
\end{tikzpicture}
~~~

Removing a black leaf is different. If we remove it directly, the path through that leaf loses a black node while the other paths keep their original counts. We need to prepare that branch before removing the node.

In a left-leaning red-black tree, think of a black node with no red children as a group containing only one key. Before descending into such a group, the deletion algorithm tries to provide an extra red link. It can do this by combining groups through a colour flip or by borrowing from a neighbouring group through rotations.

<!-- dsa-anchor: combining-groups -->

### Combining and borrowing

Examine the tree from the end of the insertion example: black 8 with black children 4 and 12. We want to delete 4.

~~~tikz Temporarily recolouring the root red lowers the black count on every path equally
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

Since both children of the root are black, the algorithm first makes the root red. This reduces the black count of every path by one, so the counts remain equal.

We can now perform a reverse colour flip. The root becomes black and its children become red. The node containing 4 is now a red leaf that can be removed.

~~~tikz Flip the three colours, then remove the red leaf containing 4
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

Deleting 4 leaves a red right link. We fix it with a left rotation when returning from the recursive call.

~~~tikz A left rotation restores the left-leaning rule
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

| State | Black actual nodes on each path |
| --- | ---: |
| Original tree | 2 |
| Root temporarily red | 1 |
| After colour flip | 1 |
| After deleting 4 | 1 |
| After rotating left | 1 |

The final tree has a black root and a red left child. Its black count has decreased uniformly, rather than changing on just the path of the removed node.

<!-- dsa-anchor: borrowing-from-a-neighbouring-group -->

A colour flip alone is not always enough. Start with black root 8, black left child 4 and black right child 12. This time, 12 also has a red left child containing 10. We again want to remove 4. Both children of the root are black, so we first make the root red.

~~~tikz Preparing the root and flipping its colours before descending left
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbred] (s0n8) at (0,0) {8};
\node[rbblack] (s0n4) at (-1,-1.1) {4};
\node[rbblack] (s0n12) at (1,-1.1) {12};
\node[rbred] (s0n10) at (0.45,-2.2) {10};
\node[rbblack] (s1n8) at (4.4,0) {8};
\node[rbred] (s1n4) at (3.4,-1.1) {4};
\node[rbred] (s1n12) at (5.4,-1.1) {12};
\node[rbred] (s1n10) at (4.85,-2.2) {10};
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa edge] (s0n8)--(s0n12);
\draw[dsa edge] (s0n12)--(s0n10);
\draw[dsa edge] (s1n8)--(s1n4);
\draw[dsa edge] (s1n8)--(s1n12);
\draw[dsa edge] (s1n12)--(s1n10);
\draw[dsa arrow] (1.65,-.55)--(2.75,-.55);
\node[dsa index] at (0,-2.85) {After making root red};
\node[dsa index] at (4.4,-2.85) {After colour flip};
\end{tikzpicture}
~~~

After the root becomes red, we perform the same colour flip as before. But now 12 and 10 are both red, so we cannot simply continue down the left branch without further repair.

We rotate right at 12 and then left at 8. These rotations bring 10 to the top of the subtree.

~~~tikz The right rotation at 12 prepares 10 to become the new subtree root; the left rotation at 8 promotes it
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbblack] (s0n8) at (0,0) {8};
\node[rbred] (s0n4) at (-1,-1.1) {4};
\node[rbred] (s0n10) at (0.65,-1.1) {10};
\node[rbred] (s0n12) at (1.3,-2.2) {12};
\node[rbblack] (s1n10) at (4.4,0) {10};
\node[rbred] (s1n8) at (3.7,-1.1) {8};
\node[rbred] (s1n12) at (5.4,-1.1) {12};
\node[rbred] (s1n4) at (3.1,-2.2) {4};
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa edge] (s0n8)--(s0n10);
\draw[dsa edge] (s0n10)--(s0n12);
\draw[dsa edge] (s1n10)--(s1n8);
\draw[dsa edge] (s1n10)--(s1n12);
\draw[dsa edge] (s1n8)--(s1n4);
\draw[dsa arrow] (1.65,-.55)--(2.75,-.55);
\node[dsa index] at (0,-2.85) {Rotate right at 12};
\node[dsa index] at (4.4,-2.85) {Rotate left at 8};
\end{tikzpicture}
~~~

Flipping the colours at 10 gives us black 8 and 12, while 4 remains a red leaf. We can now remove 4, and after the recursive calls finish, make the root black.

~~~tikz After the second colour flip, remove red 4 and restore a black root
\begin{tikzpicture}
\tikzset{rbblack/.style={dsa node,fill=black!78,draw=black!80,text=white},rbred/.style={dsa node,fill=red!65!black,draw=red!55!black,text=white}}
\node[rbred] (s0n10) at (0,0) {10};
\node[rbblack] (s0n8) at (-0.7,-1.1) {8};
\node[rbblack] (s0n12) at (1,-1.1) {12};
\node[rbred] (s0n4) at (-1.3,-2.2) {4};
\node[rbblack] (s1n10) at (4.4,0) {10};
\node[rbblack] (s1n8) at (3.4,-1.2) {8};
\node[rbblack] (s1n12) at (5.4,-1.2) {12};
\draw[dsa edge] (s0n10)--(s0n8);
\draw[dsa edge] (s0n10)--(s0n12);
\draw[dsa edge] (s0n8)--(s0n4);
\draw[dsa edge] (s1n10)--(s1n8);
\draw[dsa edge] (s1n10)--(s1n12);
\draw[dsa arrow] (1.65,-.55)--(2.75,-.55);
\node[dsa index] at (0,-2.85) {After colour flip at 10};
\node[dsa index] at (4.4,-2.85) {Final tree};
\end{tikzpicture}
~~~

The intermediate states temporarily violate the red-link rules. The complete sequence prepares the left branch while keeping the black counts equal.

<!-- dsa-anchor: preparing-the-branch -->

### Preparing the branch and removing the key

The previous examples are both cases of `move_red_left`. It performs a colour flip and, if the right sibling has a red left child, borrows a key through the two rotations and another flip. The `move_red_right` helper has a similar purpose when descending right. Because red links lean left, its sequence of rotations is different.

~~~pseudocode
FUNCTION move_red_left(node)
    flip_colours(node)
    IF is_red(node.right.left)
        node.right ← rotate_right(node.right)
        node ← rotate_left(node)
        flip_colours(node)
    RETURN node

FUNCTION move_red_right(node)
    flip_colours(node)
    IF is_red(node.left.left)
        node ← rotate_right(node)
        flip_colours(node)
    RETURN node
~~~

These functions are used only when their required children exist. The deletion algorithm prepares a branch when both the child and its left child are black.

<!-- dsa-anchor: removing-the-key -->

The underlying BST deletion rule has not changed. If the key is at an internal node and there is a right subtree, we replace the key with its inorder successor, then delete that successor from the right subtree. The balancing helpers are needed while descending to the key and while returning from the recursive calls.

The return-path repair is similar to insertion repair. This version of the deletion algorithm rotates a red right child left even if the left child is red.

~~~pseudocode
FUNCTION fix_after_delete(node)
    IF is_red(node.right)
        node ← rotate_left(node)
    IF is_red(node.left) AND is_red(node.left.left)
        node ← rotate_right(node)
    IF is_red(node.left) AND is_red(node.right)
        flip_colours(node)
    RETURN node
~~~

We use the familiar `minimum` function to find the node containing the smallest key in a nonempty subtree. The following function removes that node. Under the colour rules used here, when we reach a node with no left child during this operation, there is no right child to reconnect.

~~~pseudocode
FUNCTION delete_min(node)
    IF node.left = NONE
        RETURN NONE
    IF NOT is_red(node.left) AND NOT is_red(node.left.left)
        node ← move_red_left(node)
    node.left ← delete_min(node.left)
    RETURN fix_after_delete(node)
~~~

For a general deletion, the key determines which direction we descend. If we are going right or have reached the key, a red left child is first rotated up when necessary. This allows the algorithm to continue towards a removable node. Rotations may change which key is at the top of the subtree, so we compare with the current key again after preparing the right branch.

~~~pseudocode
FUNCTION delete_node(node, x)
    IF x < node.key
        IF NOT is_red(node.left) AND NOT is_red(node.left.left)
            node ← move_red_left(node)
        node.left ← delete_node(node.left, x)
    ELSE
        IF is_red(node.left)
            node ← rotate_right(node)
        IF x = node.key AND node.right = NONE
            RETURN NONE
        IF NOT is_red(node.right) AND NOT is_red(node.right.left)
            node ← move_red_right(node)
        IF x = node.key
            node.key ← minimum(node.right).key
            node.right ← delete_min(node.right)
        ELSE
            node.right ← delete_node(node.right, x)
    RETURN fix_after_delete(node)
~~~

We use the ordinary BST `search` function first to confirm that the key exists. This ensures that the recursive deletion only descends along branches that contain the key being removed. As in our examples, we temporarily make a root with two black children red, then restore a black root at the end.

~~~pseudocode
FUNCTION erase(root, x)
    IF search(root, x) = NONE
        RETURN root
    IF NOT is_red(root.left) AND NOT is_red(root.right)
        root.red ← TRUE
    root ← delete_node(root, x)
    IF root ≠ NONE
        root.red ← FALSE
    RETURN root
~~~

Deletion performs constant work at each level, including the branch preparation and the return-path repairs. Searching for the key and, when necessary, locating and removing its successor also take logarithmic time. Deletion therefore has $O(\log n)$ worst-case time and auxiliary space for the recursive call stack.

The [University of San Francisco red-black tree visualisation](https://www.cs.usfca.edu/~galles/visualization/RedBlack.html) uses conventional red-black balancing. Its intermediate states may differ from the left-leaning traces above.

## F. AVL versus red-black trees

| Property | AVL | Red-black |
| --- | --- | --- |
| Balancing information | Subtree height or balance factor | One colour |
| Restriction | Child heights differ by at most one | Equal black counts; no consecutive red nodes |
| Search | $O(\log n)$ worst case | $O(\log n)$ worst case |
| Insert and delete | $O(\log n)$ worst case | $O(\log n)$ worst case |
| Shape | More strictly height-balanced | Allows more uneven branches |

An AVL tree imposes a stricter height condition, which can result in shorter search paths. Conventional red-black trees may require fewer rotations on some updates, but the left-leaning variant has its own rotation behaviour. Both provide the same asymptotic search and update bounds; the better choice depends on the implementation and workload.

~~~context
{"title":"Ordered maps in Java","paragraphs":["An ordered map keeps keys in order so a program can find the next key, the previous key or a range of matching entries. Java's TreeMap is documented as a red-black tree implementation with logarithmic costs for its principal operations.","C++ std::map and std::set offer similar ordered operations and logarithmic search and update guarantees. The C++ standard does not require a particular balancing algorithm."],"reference":{"label":"Java TreeMap documentation","url":"https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html"}}
~~~

## G. Implementations

The following implementations use distinct integer keys and the same functions as the pseudocode. As with our AVL implementation, insertions and deletions return the new root of the tree because a rotation may change it. Assign that return value back to `root`. Searching, finding the minimum and performing an inorder traversal use the ordinary BST algorithms. The balancing rules only change how we insert and remove keys.

Each tree stores $O(n)$ nodes. The recursive update algorithms use $O(\log n)$ auxiliary space for their call stacks for a nonempty tree. The tests check both ordering and colour properties after updates, rather than relying on sorted output alone. These checks take linear time and are separate from the normal operations.

### C++17

The tree's nodes are allocated with `new`. Deletion releases the removed node, and `clear` releases the remaining nodes when the tree is no longer needed. As in the earlier BST implementation, rotations only reconnect existing nodes.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int key;
    bool red = true;
    Node* left = nullptr;
    Node* right = nullptr;
};

// Missing children are black.
bool is_red(Node* node) {
    return node != nullptr && node->red;
}

Node* rotate_left(Node* node) {
    Node* promoted = node->right;
    node->right = promoted->left;
    promoted->left = node;
    promoted->red = node->red;
    node->red = true;
    return promoted;
}

Node* rotate_right(Node* node) {
    Node* promoted = node->left;
    node->left = promoted->right;
    promoted->right = node;
    promoted->red = node->red;
    node->red = true;
    return promoted;
}

void flip_colours(Node* node) {
    node->red = !node->red;
    node->left->red = !node->left->red;
    node->right->red = !node->right->red;
}

// Ordinary BST operations.
Node* search(Node* node, int x) {
    while (node && node->key != x) {
        if (x < node->key) {
            node = node->left;
        } else {
            node = node->right;
        }
    }
    return node;
}

Node* minimum(Node* node) {
    while (node->left) {
        node = node->left;
    }
    return node;
}

// Repair while returning from insertion.
Node* fix_after_insert(Node* node) {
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

Node* insert_node(Node* node, int x) {
    if (!node) {
        return new Node{x};
    }
    if (x < node->key) {
        node->left = insert_node(node->left, x);
    } else if (x > node->key) {
        node->right = insert_node(node->right, x);
    }
    return fix_after_insert(node);
}

Node* insert(Node* root, int x) {
    root = insert_node(root, x);
    root->red = false;
    return root;
}

// Prepare a branch before descending for deletion.
Node* move_red_left(Node* node) {
    flip_colours(node);
    if (is_red(node->right->left)) {
        node->right = rotate_right(node->right);
        node = rotate_left(node);
        flip_colours(node);
    }
    return node;
}

Node* move_red_right(Node* node) {
    flip_colours(node);
    if (is_red(node->left->left)) {
        node = rotate_right(node);
        flip_colours(node);
    }
    return node;
}

Node* fix_after_delete(Node* node) {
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

Node* delete_min(Node* node) {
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

Node* delete_node(Node* node, int x) {
    if (x < node->key) {
        if (!is_red(node->left) && !is_red(node->left->left)) {
            node = move_red_left(node);
        }
        node->left = delete_node(node->left, x);
    } else {
        if (is_red(node->left)) {
            node = rotate_right(node);
        }
        if (x == node->key && !node->right) {
            delete node;
            return nullptr;
        }
        if (!is_red(node->right) && !is_red(node->right->left)) {
            node = move_red_right(node);
        }
        if (x == node->key) {
            node->key = minimum(node->right)->key;
            node->right = delete_min(node->right);
        } else {
            node->right = delete_node(node->right, x);
        }
    }
    return fix_after_delete(node);
}

Node* erase(Node* root, int x) {
    if (!search(root, x)) {
        return root;
    }
    if (!is_red(root->left) && !is_red(root->right)) {
        root->red = true;
    }
    root = delete_node(root, x);
    if (root) {
        root->red = false;
    }
    return root;
}

// Read the keys in sorted order.
void inorder(Node* node, vector<int>& result) {
    if (!node) {
        return;
    }
    inorder(node->left, result);
    result.push_back(node->key);
    inorder(node->right, result);
}

// Release the remaining nodes.
void clear(Node* node) {
    if (!node) {
        return;
    }
    clear(node->left);
    clear(node->right);
    delete node;
}
~~~

~~~cpp-test
// Check key ordering, left-leaning red links and equal black counts.
int check(Node* node, long long lower, long long upper) {
    if (!node) {
        return 0;
    }
    assert(lower < node->key && node->key < upper);
    assert(!is_red(node->right));
    assert(!node->red || !is_red(node->left));
    int left = check(node->left, lower, node->key);
    int right = check(node->right, node->key, upper);
    assert(left == right);
    return left + !node->red;
}

void validate(Node* root, const set<int>& expected) {
    assert(!is_red(root));
    check(root, LLONG_MIN, LLONG_MAX);
    vector<int> result;
    inorder(root, result);
    assert(result == vector<int>(expected.begin(), expected.end()));
}

int main() {
    Node* root = nullptr;
    root = erase(root, 4);
    assert(!root);

    // Insertion and the combining-groups trace.
    root = insert(root, 4);
    root = insert(root, 8);
    assert(root->key == 8 && is_red(root->left));
    root = insert(root, 12);
    validate(root, {4, 8, 12});
    assert(root->key == 8 && !is_red(root->left) && !is_red(root->right));
    root = insert(root, 8);
    validate(root, {4, 8, 12});
    root = erase(root, 99);
    validate(root, {4, 8, 12});
    root = erase(root, 4);
    validate(root, {8, 12});
    assert(root->key == 12 && root->left->key == 8 && is_red(root->left));
    root = erase(root, 12);
    validate(root, {8});
    root = erase(root, 8);
    validate(root, {});

    // Borrowing from the right sibling.
    for (int x : {8, 4, 12, 10}) {
        root = insert(root, x);
    }
    validate(root, {4, 8, 10, 12});
    assert(root->key == 8 && root->right->left->key == 10);
    root = erase(root, 4);
    validate(root, {8, 10, 12});
    assert(root->key == 10 && !is_red(root->left) && !is_red(root->right));
    clear(root);
    root = nullptr;

    // Compare arbitrary updates with a standard set.
    set<int> expected;
    mt19937 rng(23);
    for (int i = 0; i < 4000; ++i) {
        int x = int(rng() % 201) - 100;
        if (rng() % 2) {
            root = insert(root, x);
            expected.insert(x);
        } else {
            root = erase(root, x);
            expected.erase(x);
        }
        validate(root, expected);
        assert((search(root, x) != nullptr) == (expected.count(x) != 0));
    }
    while (!expected.empty()) {
        int x = *expected.begin();
        root = erase(root, x);
        expected.erase(x);
        validate(root, expected);
    }

    // Sorted insertion and reverse-order deletion.
    for (int x = 0; x < 200; ++x) {
        root = insert(root, x);
        expected.insert(x);
        validate(root, expected);
    }
    for (int x = 199; x >= 0; --x) {
        root = erase(root, x);
        expected.erase(x);
        validate(root, expected);
    }
    assert(!root);
    clear(root);
}
~~~

### Python

The Python version follows the same function structure. Removed nodes become eligible for reclamation when no references to them remain.

~~~python
class Node:
    def __init__(self, key):
        self.key = key
        self.red = True
        self.left = None
        self.right = None


# Missing children are black.
def is_red(node):
    return node is not None and node.red


def rotate_left(node):
    promoted = node.right
    node.right = promoted.left
    promoted.left = node
    promoted.red = node.red
    node.red = True
    return promoted


def rotate_right(node):
    promoted = node.left
    node.left = promoted.right
    promoted.right = node
    promoted.red = node.red
    node.red = True
    return promoted


def flip_colours(node):
    node.red = not node.red
    node.left.red = not node.left.red
    node.right.red = not node.right.red


# Ordinary BST operations.
def search(node, x):
    while node is not None and node.key != x:
        if x < node.key:
            node = node.left
        else:
            node = node.right
    return node


def minimum(node):
    while node.left is not None:
        node = node.left
    return node


# Repair while returning from insertion.
def fix_after_insert(node):
    if is_red(node.right) and not is_red(node.left):
        node = rotate_left(node)
    if is_red(node.left) and is_red(node.left.left):
        node = rotate_right(node)
    if is_red(node.left) and is_red(node.right):
        flip_colours(node)
    return node


def insert_node(node, x):
    if node is None:
        return Node(x)
    if x < node.key:
        node.left = insert_node(node.left, x)
    elif x > node.key:
        node.right = insert_node(node.right, x)
    return fix_after_insert(node)


def insert(root, x):
    root = insert_node(root, x)
    root.red = False
    return root


# Prepare a branch before descending for deletion.
def move_red_left(node):
    flip_colours(node)
    if is_red(node.right.left):
        node.right = rotate_right(node.right)
        node = rotate_left(node)
        flip_colours(node)
    return node


def move_red_right(node):
    flip_colours(node)
    if is_red(node.left.left):
        node = rotate_right(node)
        flip_colours(node)
    return node


def fix_after_delete(node):
    if is_red(node.right):
        node = rotate_left(node)
    if is_red(node.left) and is_red(node.left.left):
        node = rotate_right(node)
    if is_red(node.left) and is_red(node.right):
        flip_colours(node)
    return node


def delete_min(node):
    if node.left is None:
        return None
    if not is_red(node.left) and not is_red(node.left.left):
        node = move_red_left(node)
    node.left = delete_min(node.left)
    return fix_after_delete(node)


def delete_node(node, x):
    if x < node.key:
        if not is_red(node.left) and not is_red(node.left.left):
            node = move_red_left(node)
        node.left = delete_node(node.left, x)
    else:
        if is_red(node.left):
            node = rotate_right(node)
        if x == node.key and node.right is None:
            return None
        if not is_red(node.right) and not is_red(node.right.left):
            node = move_red_right(node)
        if x == node.key:
            node.key = minimum(node.right).key
            node.right = delete_min(node.right)
        else:
            node.right = delete_node(node.right, x)
    return fix_after_delete(node)


def erase(root, x):
    if search(root, x) is None:
        return root
    if not is_red(root.left) and not is_red(root.right):
        root.red = True
    root = delete_node(root, x)
    if root is not None:
        root.red = False
    return root


# Read the keys in sorted order.
def inorder(node, result):
    if node is None:
        return
    inorder(node.left, result)
    result.append(node.key)
    inorder(node.right, result)
~~~

~~~python-test
# Check key ordering, left-leaning red links and equal black counts.
def check(node, lower, upper):
    if node is None:
        return 0
    assert lower < node.key < upper
    assert not is_red(node.right)
    assert not node.red or not is_red(node.left)
    left = check(node.left, lower, node.key)
    right = check(node.right, node.key, upper)
    assert left == right
    return left + (not node.red)


def validate(root, expected):
    assert not is_red(root)
    check(root, float("-inf"), float("inf"))
    result = []
    inorder(root, result)
    assert result == sorted(expected)


root = erase(None, 4)
assert root is None

# Insertion and the combining-groups trace.
root = insert(root, 4)
root = insert(root, 8)
assert root.key == 8 and is_red(root.left)
root = insert(root, 12)
validate(root, {4, 8, 12})
assert root.key == 8 and not is_red(root.left) and not is_red(root.right)
root = insert(root, 8)
validate(root, {4, 8, 12})
root = erase(root, 99)
validate(root, {4, 8, 12})
root = erase(root, 4)
validate(root, {8, 12})
assert root.key == 12 and root.left.key == 8 and is_red(root.left)
root = erase(root, 12)
validate(root, {8})
root = erase(root, 8)
validate(root, set())

# Borrowing from the right sibling.
for x in [8, 4, 12, 10]:
    root = insert(root, x)
validate(root, {4, 8, 10, 12})
assert root.key == 8 and root.right.left.key == 10
root = erase(root, 4)
validate(root, {8, 10, 12})
assert root.key == 10 and not is_red(root.left) and not is_red(root.right)
root = None

# Compare arbitrary updates with a standard set.
import random

rng = random.Random(23)
expected = set()
for _ in range(4000):
    x = rng.randrange(-100, 101)
    if rng.randrange(2):
        root = insert(root, x)
        expected.add(x)
    else:
        root = erase(root, x)
        expected.discard(x)
    validate(root, expected)
    assert (search(root, x) is not None) == (x in expected)

for x in sorted(expected):
    root = erase(root, x)
    expected.remove(x)
    validate(root, expected)

# Sorted insertion and reverse-order deletion.
for x in range(200):
    root = insert(root, x)
    expected.add(x)
    validate(root, expected)
for x in range(199, -1, -1):
    root = erase(root, x)
    expected.remove(x)
    validate(root, expected)
assert root is None
~~~

Continue to [Ordered collections](/DSA-Guide/Trees/Ordered-Collections/) for ordered collections and range queries.
