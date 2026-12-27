---
title: AVL trees
order: 40
description: Derive balancing, rotations and logarithmic height; implement AVL insertion and deletion.
---

An ordinary binary search tree can become tall as keys are inserted and removed. An AVL tree maintains an additional condition on its shape so that search paths remain short.

## A. Keeping paths short

### Measuring imbalance

An AVL tree is a binary search tree that checks the heights of its subtrees and repairs its shape when necessary. The structure is named after G. M. Adelson-Velsky and E. M. Landis, who introduced it in 1962.

We use the same height convention as in the Tree structure lesson:

- An empty subtree has height $-1$.
- A leaf has height 0.
- Every other node has height one greater than its taller child subtree.

For a node $p$,

$$
h(p)=1+\max(h(p.left),h(p.right)).
$$

To measure how unevenly the tree branches at a node, we calculate the difference between the heights of its two child subtrees.

::: definition Balance factor
The balance factor of a node $p$ is

$$
b(p)=h(p.left)-h(p.right).
$$

A positive balance factor means the left subtree is taller. A negative balance factor means the right subtree is taller.
:::

~~~tikz Three possible balance factors in an AVL tree
\begin{tikzpicture}
  \begin{scope}
    \node[dsa node,dsa highlight] (a) at (0,0) {20};
    \node[dsa node] (b) at (-.9,-1.2) {10};
    \draw[dsa edge] (a)--(b);

    \node[dsa index] at (0,-2.1) {$b=1$};
    \node[dsa index] at (0,-2.6) {Left-heavy};
  \end{scope}

  \begin{scope}[xshift=3.5cm]
    \node[dsa node,dsa highlight] (a) at (0,0) {20};
    \node[dsa node] (b) at (-.9,-1.2) {10};
    \node[dsa node] (c) at (.9,-1.2) {30};
    \draw[dsa edge] (a)--(b) (a)--(c);

    \node[dsa index] at (0,-2.1) {$b=0$};
    \node[dsa index] at (0,-2.6) {Equal heights};
  \end{scope}

  \begin{scope}[xshift=7cm]
    \node[dsa node,dsa highlight] (a) at (0,0) {20};
    \node[dsa node] (b) at (.9,-1.2) {30};
    \draw[dsa edge] (a)--(b);

    \node[dsa index] at (0,-2.1) {$b=-1$};
    \node[dsa index] at (0,-2.6) {Right-heavy};
  \end{scope}
\end{tikzpicture}
~~~

| Left height | Right height | Balance factor |
| ---: | ---: | ---: |
| 0 | $-1$ | 1 |
| 0 | 0 | 0 |
| $-1$ | 0 | $-1$ |

All three arrangements are permitted in an AVL tree.

::: definition AVL rule
A binary search tree is an AVL tree if, at every node $p$,

$$
|b(p)|\le 1.
$$

The heights of the two child subtrees may differ by at most one.
:::

<!-- dsa-anchor: detecting-an-imbalance -->

Insert 30, 20 and 10 into an ordinary binary search tree.

~~~tikz The root becomes unbalanced after inserting 10
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {30};
  \node[dsa node] (b) at (-1.2,-1.2) {20};
  \node[dsa node] (c) at (-2.4,-2.4) {10};

  \draw[dsa edge] (a)--(b) (b)--(c);

  \node[dsa index,right] at (.5,0) {$h=2,\ b=2$};
  \node[dsa index,right] at (-.7,-1.2) {$h=1,\ b=1$};
  \node[dsa index,right] at (-1.9,-2.4) {$h=0,\ b=0$};
\end{tikzpicture}
~~~

At node 30, the left subtree has height 1 and the right subtree has height $-1$.

Its balance factor is

$$
b(30)=1-(-1)=2.
$$

The AVL rule is violated at this node, even though the nodes below it remain balanced. We need to change the shape of the tree without changing the ordering of its keys.

<!-- dsa-anchor: storing-heights -->

Calculating a subtree's height by traversing all its nodes would make balance checks expensive. Instead, each AVL node stores its current height.

~~~pseudocode
NODE
    key
    left ← NONE
    right ← NONE
    height ← 0
~~~

We can then obtain a subtree's height directly.

~~~pseudocode
FUNCTION height_of(node)
    IF node = NONE
        RETURN -1

    RETURN node.height

FUNCTION balance_factor(node)
    RETURN height_of(node.left) - height_of(node.right)

PROCEDURE update_height(node)
    node.height ← 1 + MAX(
        height_of(node.left),
        height_of(node.right)
    )
~~~

Each of these operations takes constant time because it reads only the current node or its immediate children. When a subtree changes, we update the stored heights of its affected ancestors.

::: note Height rather than node count
The AVL rule compares subtree heights, not the number of nodes in each subtree. An AVL tree does not have to be complete or perfect, and its two subtrees do not have to contain equal numbers of nodes.
:::

~~~context
{
  "title": "The name AVL",
  "paragraphs": [
    "AVL trees take their name from Georgy Adelson-Velsky and Evgenii Landis, whose 1962 paper described a method of organising information in a balanced search tree. The method maintains balance as keys are added, rather than rebuilding the whole collection after each insertion."
  ],
  "reference": {
    "label": "Adelson-Velsky and Landis: An algorithm for organising information (1962)",
    "url": "https://www.mathnet.ru/php/archive.phtml?jrnid=dan&option_lang=eng&paperid=26964&wshow=paper"
  }
}
~~~

## B. Rotations

A rotation changes the connections between nodes without changing the sorted order of their keys. We can use rotations to shorten a heavy branch while preserving the binary search tree rule.

### Right rotation

Return to the unbalanced tree containing 30, 20 and 10 from the previous section.

The root is left-heavy. We can shorten its left branch by making 20 the new root.

~~~tikz A right rotation shortens the left branch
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

The original root, 30, becomes the right child of 20.

The inorder sequence remains

$$
10,\ 20,\ 30.
$$

The height decreases from 2 to 1, and every node now satisfies the AVL rule. This operation is called a right rotation.

<!-- dsa-anchor: rotating-entire-subtrees -->

In a larger tree, the node being promoted may already have a right subtree. We must preserve that subtree when changing the connections.

~~~tikz A right rotation transfers the middle subtree B
\begin{tikzpicture}
  \node[dsa node] (p) at (0,0) {$p$};
  \node[dsa node] (q) at (-1.3,-1.2) {$q$};
  \node[dsa cell] (a) at (-2.1,-2.4) {$A$};
  \node[dsa cell,dsa highlight] (b) at (-.5,-2.4) {$B$};
  \node[dsa cell] (c) at (1.3,-1.2) {$C$};

  \foreach \x/\y in {p/q,p/c,q/a,q/b}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa arrow] (1.8,-.6)--(3,-.6);

  \node[dsa node] (r) at (5,0) {$q$};
  \node[dsa cell] (d) at (3.7,-1.2) {$A$};
  \node[dsa node] (s) at (6.3,-1.2) {$p$};
  \node[dsa cell,dsa highlight] (e) at (5.5,-2.4) {$B$};
  \node[dsa cell] (f) at (7.1,-2.4) {$C$};

  \foreach \x/\y in {r/d,r/s,s/e,s/f}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

The rectangles represent entire subtrees, any of which may be empty.

Before the rotation, the binary search tree rule gives the following restrictions.

| Subtree | Restrictions on its keys |
| --- | --- |
| $A$ | Smaller than $q.key$ |
| $B$ | Greater than $q.key$ but smaller than $p.key$ |
| $C$ | Greater than $p.key$ |

When $q$ becomes the new root, $p$ becomes its right child. The middle subtree $B$ contains keys smaller than $p.key$, so it becomes the left subtree of $p$.

The inorder sequence before and after the rotation is

$$
A,\ q,\ B,\ p,\ C.
$$

The connections change, but the ordering of the keys does not.

~~~pseudocode
FUNCTION rotate_right(p)
    q ← p.left

    p.left ← q.right
    q.right ← p

    update_height(p)
    update_height(q)

    RETURN q
~~~

The function returns $q$ because it is now the root of the rotated subtree.

<!-- dsa-anchor: left-rotation -->

### Left rotation and height updates

A left rotation is the symmetric operation. It promotes the right child instead of the left child.

~~~tikz A left rotation shortens the right branch
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {10};
  \node[dsa node] (b) at (.9,-1.1) {20};
  \node[dsa node] (c) at (1.8,-2.2) {30};

  \draw[dsa edge] (a)--(b) (b)--(c);
  \draw[dsa arrow] (2.3,-1)--(3.5,-1);

  \node[dsa node,dsa highlight] (d) at (5.5,0) {20};
  \node[dsa node] (e) at (4.3,-1.2) {10};
  \node[dsa node] (f) at (6.7,-1.2) {30};

  \draw[dsa edge] (d)--(e) (d)--(f);
\end{tikzpicture}
~~~

In the general case, the promoted node's left subtree must move into the original root's right position.

~~~tikz A left rotation transfers the middle subtree B
\begin{tikzpicture}
  \node[dsa node] (p) at (0,0) {$p$};
  \node[dsa cell] (a) at (-1.3,-1.2) {$A$};
  \node[dsa node] (q) at (1.3,-1.2) {$q$};
  \node[dsa cell,dsa highlight] (b) at (.5,-2.4) {$B$};
  \node[dsa cell] (c) at (2.1,-2.4) {$C$};

  \foreach \x/\y in {p/a,p/q,q/b,q/c}{
    \draw[dsa edge] (\x)--(\y);
  }

  \draw[dsa arrow] (2.6,-.6)--(3.8,-.6);

  \node[dsa node] (r) at (6,0) {$q$};
  \node[dsa node] (s) at (4.7,-1.2) {$p$};
  \node[dsa cell] (d) at (3.9,-2.4) {$A$};
  \node[dsa cell,dsa highlight] (e) at (5.5,-2.4) {$B$};
  \node[dsa cell] (f) at (7.3,-1.2) {$C$};

  \foreach \x/\y in {r/s,r/f,s/d,s/e}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

The inorder sequence remains

$$
A,\ p,\ B,\ q,\ C.
$$

~~~pseudocode
FUNCTION rotate_left(p)
    q ← p.right

    p.right ← q.left
    q.left ← p

    update_height(p)
    update_height(q)

    RETURN q
~~~

<!-- dsa-anchor: updating-heights-after-a-rotation -->

In both rotation functions, we update the original root $p$ before updating the promoted node $q$. After the rotation, $p$ is a child of $q$. The new height of $q$ therefore depends on the updated height of $p$.

Updating them in the opposite order could leave an incorrect stored height. Each rotation changes a fixed number of child references and recomputes two stored heights. A rotation therefore takes $\Theta(1)$ time and $\Theta(1)$ auxiliary space, regardless of the sizes of the subtrees involved. As with ordinary BST insertion and deletion, we must assign the returned subtree root.

~~~pseudocode
root ← rotate_right(root)
~~~

The same principle applies when rotating a subtree below the root.

## C. Four imbalance cases

We now know how to perform a rotation. The remaining question is which rotation to use.

When a node becomes unbalanced, we examine two balance factors:

- The balance factor of the unbalanced node.
- The balance factor of its taller child.

Together, these tell us which direction the heavy branch extends.

<!-- dsa-anchor: single-rotations -->

### Choosing and combining rotations

If the heavy branch continues in the same direction, a single rotation is sufficient.

~~~tikz Left-left and right-right imbalances
\begin{tikzpicture}
  \begin{scope}
    \node[dsa node,dsa highlight] (a) at (0,0) {30};
    \node[dsa node] (b) at (-1,-1.2) {20};
    \node[dsa node] (c) at (-2,-2.4) {10};

    \draw[dsa edge] (a)--(b) (b)--(c);

    \node[dsa index] at (-1,-3.2) {Left-left};
    \node[dsa index] at (-1,-3.7) {Rotate right};
  \end{scope}

  \begin{scope}[xshift=3cm]
    \node[dsa node,dsa highlight] (a) at (0,0) {10};
    \node[dsa node] (b) at (1,-1.2) {20};
    \node[dsa node] (c) at (2,-2.4) {30};

    \draw[dsa edge] (a)--(b) (b)--(c);

    \node[dsa index] at (1,-3.2) {Right-right};
    \node[dsa index] at (1,-3.7) {Rotate left};
  \end{scope}
\end{tikzpicture}
~~~

In the left-left case, the root is left-heavy and its left child is not right-heavy. We perform a right rotation at the root. In the right-right case, the root is right-heavy and its right child is not left-heavy. We perform a left rotation at the root. These are the two rotations introduced in the previous section.

<!-- dsa-anchor: the-left-right-case -->

Suppose we insert 30, 10 and 20 in that order. The root becomes left-heavy, but its left child is right-heavy. The heavy branch changes direction.

~~~tikz A single right rotation does not repair a left-right imbalance
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {30};
  \node[dsa node] (b) at (-1,-1.2) {10};
  \node[dsa node] (c) at (-.3,-2.4) {20};

  \draw[dsa edge] (a)--(b) (b)--(c);

  \draw[dsa arrow] (.8,-.8)--(2.2,-.8);

  \node[dsa node,dsa highlight] (d) at (3.5,0) {10};
  \node[dsa node] (e) at (4.5,-1.2) {30};
  \node[dsa node] (f) at (3.8,-2.4) {20};

  \draw[dsa edge] (d)--(e) (e)--(f);

  \node[dsa index] at (0,-3.2) {Left-heavy};
  \node[dsa index] at (4,-3.2) {Right-heavy};
\end{tikzpicture}
~~~

A right rotation at the root merely moves the imbalance to the other side. We first need to straighten the heavy branch by performing a left rotation at its left child. The resulting tree is a left-left case, which we already know how to repair.

~~~tikz Repairing a left-right imbalance using two rotations
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {30};
  \node[dsa node] (b) at (-.8,-1.1) {10};
  \node[dsa node,dsa highlight] (c) at (0,-2.2) {20};

  \draw[dsa edge] (a)--(b) (b)--(c);
  \draw[dsa arrow] (.7,-.8)--(1.6,-.8);

  \node[dsa node] (d) at (3,0) {30};
  \node[dsa node,dsa highlight] (e) at (2.2,-1.1) {20};
  \node[dsa node] (f) at (1.4,-2.2) {10};

  \draw[dsa edge] (d)--(e) (e)--(f);
  \draw[dsa arrow] (3.7,-.8)--(4.6,-.8);

  \node[dsa node,dsa highlight] (g) at (6,0) {20};
  \node[dsa node] (h) at (5.1,-1.1) {10};
  \node[dsa node] (i) at (6.9,-1.1) {30};

  \draw[dsa edge] (g)--(h) (g)--(i);

  \node[dsa index] at (0,-3) {Left-right};
  \node[dsa index] at (2.5,-3) {Left-left};
  \node[dsa index] at (6,-3) {Balanced};
\end{tikzpicture}
~~~

The repair consists of a left rotation at the child followed by a right rotation at the root.

<!-- dsa-anchor: the-right-left-case -->

The right-left case is the symmetric situation. The root is right-heavy, but its right child is left-heavy.

~~~tikz Repairing a right-left imbalance using two rotations
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {10};
  \node[dsa node] (b) at (.8,-1.1) {30};
  \node[dsa node,dsa highlight] (c) at (0,-2.2) {20};

  \draw[dsa edge] (a)--(b) (b)--(c);
  \draw[dsa arrow] (1.2,-.8)--(2.1,-.8);

  \node[dsa node] (d) at (3,0) {10};
  \node[dsa node,dsa highlight] (e) at (3.8,-1.1) {20};
  \node[dsa node] (f) at (4.6,-2.2) {30};

  \draw[dsa edge] (d)--(e) (e)--(f);
  \draw[dsa arrow] (5,-.8)--(5.9,-.8);

  \node[dsa node,dsa highlight] (g) at (7.5,0) {20};
  \node[dsa node] (h) at (6.6,-1.1) {10};
  \node[dsa node] (i) at (8.4,-1.1) {30};

  \draw[dsa edge] (g)--(h) (g)--(i);

  \node[dsa index] at (.4,-3) {Right-left};
  \node[dsa index] at (3.8,-3) {Right-right};
  \node[dsa index] at (7.5,-3) {Balanced};
\end{tikzpicture}
~~~

We first rotate the right child to the right. This converts the imbalance into a right-right case. We then perform a left rotation at the root.

<!-- dsa-anchor: choosing-the-repair -->

We can express the four cases using the balance factors of the current node and its taller child.

| Case | Current balance | Taller child's balance | Repair |
| --- | --- | --- | --- |
| Left-left | $b(p)>1$ | $b(p.left)\ge 0$ | Rotate right |
| Left-right | $b(p)>1$ | $b(p.left)<0$ | Rotate child left, then rotate right |
| Right-right | $b(p)<-1$ | $b(p.right)\le 0$ | Rotate left |
| Right-left | $b(p)<-1$ | $b(p.right)>0$ | Rotate child right, then rotate left |

A taller child with balance factor zero belongs to a single-rotation case. This can occur after deletion.

<!-- dsa-anchor: combining-the-repairs -->

The four cases can be combined into one function.

~~~pseudocode
FUNCTION rebalance(node)
    update_height(node)
    b ← balance_factor(node)

    IF b > 1
        IF balance_factor(node.left) < 0
            node.left ← rotate_left(node.left)

        RETURN rotate_right(node)

    IF b < -1
        IF balance_factor(node.right) > 0
            node.right ← rotate_right(node.right)

        RETURN rotate_left(node)

    RETURN node
~~~

The function assumes that both child subtrees already satisfy the AVL rule and that the current imbalance arose from an ordinary AVL insertion or deletion. If the current node is already balanced, we simply return it after updating its height. Otherwise, we perform the appropriate single or double rotation and return the new subtree root. Since the function performs at most two rotations, it takes constant time.


## D. Insertion and deletion

An AVL tree follows the same ordering rule as an ordinary binary search tree. We therefore use the same algorithms to locate insertion positions and remove keys. The additional work happens when the recursive calls return. At each affected ancestor, we update its height and repair any imbalance.

### Insertion

Consider the following AVL tree.

~~~tikz An AVL tree before inserting 5
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {30};
  \node[dsa node] (b) at (-1.5,-1.2) {20};
  \node[dsa node] (c) at (1.5,-1.2) {40};
  \node[dsa node] (d) at (-2.3,-2.4) {10};

  \foreach \x/\y in {a/b,a/c,b/d}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

We insert 5 using the ordinary BST insertion algorithm. It becomes the left child of 10.

~~~tikz Inserting 5 increases the heights along the search path
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {30};
  \node[dsa node,dsa highlight] (b) at (-1.5,-1.2) {20};
  \node[dsa node] (c) at (1.5,-1.2) {40};
  \node[dsa node] (d) at (-2.3,-2.4) {10};
  \node[dsa node,dsa highlight] (e) at (-3.1,-3.6) {5};

  \foreach \x/\y in {a/b,a/c,b/d,d/e}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index,right] at (-1,-1.2) {$b=2$};
  \node[dsa index,right] at (-1.8,-2.4) {$b=1$};
  \node[dsa index,right] at (-2.6,-3.6) {$b=0$};
\end{tikzpicture}
~~~

As the recursive calls return, we check the affected nodes from the bottom upwards.

| Node | Balance factor | Action |
| --- | ---: | --- |
| 5 | 0 | New leaf |
| 10 | 1 | Update height |
| 20 | 2 | Rotate right |

Node 20 is the first unbalanced ancestor encountered on the return path.

A right rotation makes 10 the new root of that subtree.

~~~tikz Rebalancing the subtree rooted at 20
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {30};
  \node[dsa node,dsa highlight] (b) at (-1.5,-1.2) {10};
  \node[dsa node] (c) at (1.5,-1.2) {40};
  \node[dsa node] (d) at (-2.3,-2.4) {5};
  \node[dsa node] (e) at (-.7,-2.4) {20};

  \foreach \x/\y in {a/b,a/c,b/d,b/e}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index,right] at (.5,0) {$b=1$};
  \node[dsa index,right] at (-1,-1.2) {$b=0$};
\end{tikzpicture}
~~~

The recursive call returns the new subtree root, which becomes the left child of 30. We then check node 30. It remains balanced, so no further rotation is needed.

<!-- dsa-anchor: avl-insertion-algorithm -->

Start with the ordinary BST insertion algorithm.

The only additional operation is the call to `rebalance` before returning the subtree root.

~~~pseudocode
FUNCTION insert(node, x)
    IF node = NONE
        RETURN NEW NODE(x)

    IF x < node.key
        node.left ← insert(node.left, x)
    ELSE IF x > node.key
        node.right ← insert(node.right, x)

    RETURN rebalance(node)
~~~

A newly created node has height 0. For an existing node, `rebalance` updates its stored height and performs a rotation if necessary. After an insertion, repairing the first unbalanced ancestor restores that subtree to its height before the insertion. The ancestors above it therefore do not need further rotations, although our recursive algorithm still checks them.

### Deletion

Deletion follows the same principle, but removing a node can shorten a subtree.

Start with the following AVL tree.

~~~tikz An AVL tree before deleting 40
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {30};
  \node[dsa node] (b) at (-1.5,-1.2) {20};
  \node[dsa node,dsa highlight] (c) at (1.5,-1.2) {40};
  \node[dsa node] (d) at (-2.3,-2.4) {10};
  \node[dsa node] (e) at (-.7,-2.4) {25};

  \foreach \x/\y in {a/b,a/c,b/d,b/e}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

Removing 40 leaves the right subtree of 30 empty. The left subtree still has height 1, so the balance factor of 30 becomes 2. Its left child has balance factor 0. This is a single right-rotation case.

~~~tikz Deletion creates an imbalance which is repaired by a right rotation
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {30};
  \node[dsa node] (b) at (-1.3,-1.2) {20};
  \node[dsa node] (c) at (-2.1,-2.4) {10};
  \node[dsa node] (d) at (-.5,-2.4) {25};

  \foreach \x/\y in {a/b,b/c,b/d}{
    \draw[dsa edge] (\x)--(\y);
  }

  \node[dsa index,right] at (.5,0) {$b=2$};

  \draw[dsa arrow] (1,-1)--(2.5,-1);

  \node[dsa node,dsa highlight] (e) at (4.5,0) {20};
  \node[dsa node] (f) at (3.2,-1.2) {10};
  \node[dsa node] (g) at (5.8,-1.2) {30};
  \node[dsa node] (h) at (5,-2.4) {25};

  \foreach \x/\y in {e/f,e/g,g/h}{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

The taller child did not need to lean left for the right rotation to work. This is why the single-rotation conditions include a child balance factor of zero.

<!-- dsa-anchor: avl-deletion-algorithm -->

The three deletion cases remain the same as in an ordinary binary search tree.

~~~pseudocode
FUNCTION erase(node, x)
    IF node = NONE
        RETURN NONE

    IF x < node.key
        node.left ← erase(node.left, x)

    ELSE IF x > node.key
        node.right ← erase(node.right, x)

    ELSE
        IF node.left = NONE
            RETURN node.right

        IF node.right = NONE
            RETURN node.left

        successor ← minimum(node.right)
        node.key ← successor.key
        node.right ← erase(node.right, successor.key)

    RETURN rebalance(node)
~~~

The `minimum` function is unchanged from the ordinary BST implementation.

When removing a node with zero or one child, the returned replacement subtree is already balanced. The ancestors still need to be checked because their child subtrees may have become shorter. Unlike insertion, a deletion repair can reduce the height of the repaired subtree. This can create another imbalance at its parent. Deletion may therefore require rotations at several ancestors.

<!-- dsa-anchor: comparing-insertion-and-deletion -->

| Operation | Ordinary BST work | Additional AVL work |
| --- | --- | --- |
| Search | Follow a search path | None |
| Insertion | Insert a new leaf | Update heights and repair the first imbalance if necessary |
| Deletion | Remove or replace a node | Update heights and repair affected ancestors |

Both update algorithms use the same `rebalance` function.

The caller must always assign the returned subtree root.

~~~pseudocode
root ← insert(root, x)
root ← erase(root, x)
~~~

A rotation can change the root even when the original root node is not removed.

## E. Why height stays logarithmic

The AVL rule prevents the two child subtrees of any node from having very different heights.

The height bound follows from the minimum number of nodes an AVL tree needs at each height.

<!-- dsa-anchor: the-smallest-avl-trees -->

### Deriving the height bound

A perfect binary tree contains the maximum possible number of nodes for its height.

To bound the height of an AVL tree, determine the minimum number of nodes needed for a given height.

~~~tikz Minimum-sized AVL trees of heights 0, 1 and 2
\begin{tikzpicture}
  \begin{scope}
    \node[dsa node] (a) at (0,0) {};

    \node[dsa index] at (0,-3.2) {Height 0};
    \node[dsa index] at (0,-3.7) {1 node};
  \end{scope}

  \begin{scope}[xshift=3cm]
    \node[dsa node] (a) at (0,0) {};
    \node[dsa node] (b) at (-.9,-1.2) {};

    \draw[dsa edge] (a)--(b);

    \node[dsa index] at (0,-3.2) {Height 1};
    \node[dsa index] at (0,-3.7) {2 nodes};
  \end{scope}

  \begin{scope}[xshift=6.5cm]
    \node[dsa node] (a) at (0,0) {};
    \node[dsa node] (b) at (-1.2,-1.2) {};
    \node[dsa node] (c) at (1.2,-1.2) {};
    \node[dsa node] (d) at (-1.8,-2.4) {};

    \foreach \x/\y in {a/b,a/c,b/d}{
      \draw[dsa edge] (\x)--(\y);
    }

    \node[dsa index] at (0,-3.2) {Height 2};
    \node[dsa index] at (0,-3.7) {4 nodes};
  \end{scope}
\end{tikzpicture}
~~~

A tree of height 0 needs only one node. A tree of height 1 needs a root and at least one child. A tree of height 2 cannot consist of a chain of three nodes because its root would have a balance factor of 2. It needs an additional node in its shorter subtree.

<!-- dsa-anchor: deriving-a-recurrence -->

Let $N(h)$ denote the minimum number of nodes in an AVL tree of height $h$.

Our base cases are

$$
N(-1)=0
$$

and

$$
N(0)=1.
$$

For a tree to have height $h$, its taller child subtree must have height $h-1$. The AVL rule allows the shorter child subtree to have height $h-2$, but no smaller.

~~~tikz The smallest AVL tree of height h contains two smaller AVL trees
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (r) at (0,0) {};

  \node[dsa cell,minimum width=2.5cm,minimum height=1.5cm]
    (l) at (-2,-1.8) {$N(h-1)$};

  \node[dsa cell,minimum width=2.5cm,minimum height=1.5cm]
    (s) at (2,-1.8) {$N(h-2)$};

  \draw[dsa edge] (r)--(l) (r)--(s);

  \node[dsa index] at (-2,-3) {Height $h-1$};
  \node[dsa index] at (2,-3) {Height $h-2$};
\end{tikzpicture}
~~~

To minimise the number of nodes, we choose the smallest permitted AVL tree for each child subtree.

Counting the root and both subtrees gives

$$
N(h)=1+N(h-1)+N(h-2).
$$

This recurrence applies for $h\ge 1$. It expresses the minimum number of nodes at one height in terms of the minimum numbers at the two preceding heights.

| Height $h$ | Minimum nodes $N(h)$ |
| ---: | ---: |
| $-1$ | 0 |
| 0 | 1 |
| 1 | 2 |
| 2 | 4 |
| 3 | 7 |
| 4 | 12 |
| 5 | 20 |
| 6 | 33 |

The recurrence resembles the Fibonacci recurrence because each term depends on the previous two terms.

<!-- dsa-anchor: from-node-count-to-height -->

We do not need an exact formula for $N(h)$ to establish logarithmic height.

Since the minimum number of nodes increases with height,

$$
N(h-1)\ge N(h-2).
$$

Substituting this into the recurrence gives

$$
N(h)\ge 1+2N(h-2).
$$

Adding one to both sides,

$$
N(h)+1\ge 2(N(h-2)+1).
$$

This tells us that increasing the height by two at least doubles the quantity $N(h)+1$. We can repeatedly apply this inequality until reaching one of the base cases.

For $h\ge 0$,

$$
N(h)+1\ge 2^{\lfloor h/2\rfloor}.
$$

An AVL tree containing $n$ nodes must contain at least the minimum number required for its height.

Therefore,

$$
n+1\ge 2^{\lfloor h/2\rfloor}.
$$

Taking base-2 logarithms gives

$$
\lfloor h/2\rfloor\le \log_2(n+1).
$$

Hence,

$$
h<2\log_2(n+1)+2.
$$

The height of an AVL tree is therefore

$$
h=O(\log(n+1)).
$$

The minimum number of nodes grows exponentially with height. Consequently, the maximum possible height grows only logarithmically with the number of nodes.

<!-- dsa-anchor: comparing-tree-shapes -->

### Tree shapes and operation costs

| Tree | Height |
| --- | --- |
| Complete binary tree | $\lfloor\log_2 n\rfloor$ |
| Ordinary BST | Can reach $n-1$ |
| AVL tree | Guaranteed $O(\log(n+1))$ |

An AVL tree does not need the exact shape of a complete binary tree to achieve logarithmic height. Its local balance rule is sufficient.

<!-- dsa-anchor: operation-costs -->

Search follows a single path through the tree. Insertion and deletion also follow search paths, with a constant amount of additional work at each affected ancestor to update heights and perform rotations. Since the height is logarithmic, these operations have the following worst-case costs.

| Operation | Ordinary BST | AVL tree |
| --- | --- | --- |
| Search | $O(n)$ | $O(\log(n+1))$ |
| Insertion | $O(n)$ | $O(\log(n+1))$ |
| Deletion | $O(n)$ | $O(\log(n+1))$ |
| Inorder traversal | $\Theta(n)$ | $\Theta(n)$ |
| Node storage | $\Theta(n)$ | $\Theta(n)$ |

Recursive AVL insertion and deletion require $O(\log(n+1))$ auxiliary space for their call stacks. Each node stores one additional height value. This increases the storage required per node by a constant amount, so total node storage remains $\Theta(n)$. The benefit of AVL balancing is a worst-case guarantee on search paths, regardless of the order in which keys are inserted or removed.

Try inserting 30, 10 and 20 using [VisuAlgo AVL](https://visualgo.net/en/avl) or [David Galles' AVL visualiser](https://www.cs.usfca.edu/~galles/visualization/AVLtree.html).
## F. Implementations

An AVL tree extends the ordinary binary search tree implementation. Each node stores an additional height value, and we introduce functions for checking balance and performing rotations. The search, minimum and traversal algorithms remain unchanged.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
    int height = 0;
};

int height_of(Node* node) {
    if (node == nullptr) {
        return -1;
    }

    return node->height;
}

int balance_factor(Node* node) {
    return height_of(node->left) - height_of(node->right);
}

void update_height(Node* node) {
    node->height = 1 + max(
        height_of(node->left),
        height_of(node->right)
    );
}

Node* rotate_right(Node* p) {
    Node* q = p->left;

    p->left = q->right;
    q->right = p;

    update_height(p);
    update_height(q);

    return q;
}

Node* rotate_left(Node* p) {
    Node* q = p->right;

    p->right = q->left;
    q->left = p;

    update_height(p);
    update_height(q);

    return q;
}

Node* rebalance(Node* node) {
    update_height(node);
    int b = balance_factor(node);

    if (b > 1) {
        if (balance_factor(node->left) < 0) {
            node->left = rotate_left(node->left);
        }

        return rotate_right(node);
    }

    if (b < -1) {
        if (balance_factor(node->right) > 0) {
            node->right = rotate_right(node->right);
        }

        return rotate_left(node);
    }

    return node;
}

Node* search(Node* node, int x) {
    while (node != nullptr) {
        if (x == node->key) {
            return node;
        }

        if (x < node->key) {
            node = node->left;
        } else {
            node = node->right;
        }
    }

    return nullptr;
}

Node* minimum(Node* node) {
    while (node->left != nullptr) {
        node = node->left;
    }

    return node;
}

Node* insert(Node* node, int x) {
    if (node == nullptr) {
        return new Node{x};
    }

    if (x < node->key) {
        node->left = insert(node->left, x);
    } else if (x > node->key) {
        node->right = insert(node->right, x);
    }

    return rebalance(node);
}

Node* erase(Node* node, int x) {
    if (node == nullptr) {
        return nullptr;
    }

    if (x < node->key) {
        node->left = erase(node->left, x);

    } else if (x > node->key) {
        node->right = erase(node->right, x);

    } else {
        if (node->left == nullptr) {
            Node* child = node->right;
            delete node;
            return child;
        }

        if (node->right == nullptr) {
            Node* child = node->left;
            delete node;
            return child;
        }

        Node* successor = minimum(node->right);
        node->key = successor->key;
        node->right = erase(node->right, successor->key);
    }

    return rebalance(node);
}

void inorder(Node* node, vector<int>& result) {
    if (node == nullptr) {
        return;
    }

    inorder(node->left, result);
    result.push_back(node->key);
    inorder(node->right, result);
}

void clear(Node* node) {
    if (node == nullptr) {
        return;
    }

    clear(node->left);
    clear(node->right);
    delete node;
}
~~~

~~~cpp-test
// Independently check ordering, height and balance.
int validate(Node* node, long long low, long long high) {
    if (node == nullptr) {
        return -1;
    }

    assert(low < node->key && node->key < high);

    int left_height = validate(node->left, low, node->key);
    int right_height = validate(node->right, node->key, high);

    assert(abs(left_height - right_height) <= 1);

    int actual_height = 1 + max(left_height, right_height);

    assert(node->height == actual_height);

    return actual_height;
}

int main() {
    // Test all four insertion imbalance cases.
    vector<vector<int>> cases = {
        {30, 20, 10},
        {10, 20, 30},
        {30, 10, 20},
        {10, 30, 20}
    };

    for (const auto& keys : cases) {
        Node* root = nullptr;

        for (int x : keys) {
            root = insert(root, x);
            validate(root, LLONG_MIN, LLONG_MAX);
        }

        assert(root->key == 20);
        assert(root->left->key == 10);
        assert(root->right->key == 30);
        assert(root->height == 1);

        clear(root);
    }

    // Test the deletion example.
    Node* root = nullptr;

    for (int x : {30, 20, 40, 10, 25}) {
        root = insert(root, x);
    }

    root = erase(root, 40);

    assert(root->key == 20);
    assert(search(root, 40) == nullptr);

    validate(root, LLONG_MIN, LLONG_MAX);

    vector<int> result;
    inorder(root, result);
    assert((result == vector<int>{10, 20, 25, 30}));

    // Test duplicate insertion and missing-key deletion.
    root = insert(root, 25);
    root = erase(root, 99);

    result.clear();
    inorder(root, result);
    assert((result == vector<int>{10, 20, 25, 30}));

    validate(root, LLONG_MIN, LLONG_MAX);

    clear(root);
    root = nullptr;

    // Compare many updates against a standard set.
    set<int> expected;
    mt19937 generator(23);

    for (int i = 0; i < 1000; ++i) {
        int x = static_cast<int>(generator() % 101) - 50;

        if (generator() % 2) {
            root = insert(root, x);
            expected.insert(x);
        } else {
            root = erase(root, x);
            expected.erase(x);
        }

        validate(root, LLONG_MIN, LLONG_MAX);

        result.clear();
        inorder(root, result);

        assert(result == vector<int>(
            expected.begin(), expected.end()
        ));

        assert((search(root, x) != nullptr) ==
               (expected.count(x) != 0));
    }

    for (int x : expected) {
        root = erase(root, x);
        validate(root, LLONG_MIN, LLONG_MAX);
    }

    assert(root == nullptr);
}
~~~

The insertion and deletion functions are almost identical to those from the ordinary BST lesson. Instead of returning the original subtree root directly, they return the result of `rebalance`. As before, C++ requires us to release removed nodes explicitly. Rotations themselves do not allocate or delete nodes; they only change child references and stored heights.

### Python

~~~python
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


def update_height(node):
    node.height = 1 + max(
        height_of(node.left),
        height_of(node.right)
    )


def rotate_right(p):
    q = p.left

    p.left = q.right
    q.right = p

    update_height(p)
    update_height(q)

    return q


def rotate_left(p):
    q = p.right

    p.right = q.left
    q.left = p

    update_height(p)
    update_height(q)

    return q


def rebalance(node):
    update_height(node)
    b = balance_factor(node)

    if b > 1:
        if balance_factor(node.left) < 0:
            node.left = rotate_left(node.left)

        return rotate_right(node)

    if b < -1:
        if balance_factor(node.right) > 0:
            node.right = rotate_right(node.right)

        return rotate_left(node)

    return node


def search(node, x):
    while node is not None:
        if x == node.key:
            return node

        if x < node.key:
            node = node.left
        else:
            node = node.right

    return None


def minimum(node):
    while node.left is not None:
        node = node.left

    return node


def insert(node, x):
    if node is None:
        return Node(x)

    if x < node.key:
        node.left = insert(node.left, x)
    elif x > node.key:
        node.right = insert(node.right, x)

    return rebalance(node)


def erase(node, x):
    if node is None:
        return None

    if x < node.key:
        node.left = erase(node.left, x)

    elif x > node.key:
        node.right = erase(node.right, x)

    else:
        if node.left is None:
            return node.right

        if node.right is None:
            return node.left

        successor = minimum(node.right)
        node.key = successor.key
        node.right = erase(node.right, successor.key)

    return rebalance(node)


def inorder(node, result):
    if node is None:
        return

    inorder(node.left, result)
    result.append(node.key)
    inorder(node.right, result)
~~~

~~~python-test
import random


# Independently check ordering, height and balance.
def validate(node, low=None, high=None):
    if node is None:
        return -1

    if low is not None:
        assert low < node.key

    if high is not None:
        assert node.key < high

    left_height = validate(node.left, low, node.key)
    right_height = validate(node.right, node.key, high)

    assert abs(left_height - right_height) <= 1

    actual_height = 1 + max(left_height, right_height)

    assert node.height == actual_height

    return actual_height


# Test all four insertion imbalance cases.
cases = [
    [30, 20, 10],
    [10, 20, 30],
    [30, 10, 20],
    [10, 30, 20]
]

for keys in cases:
    root = None

    for x in keys:
        root = insert(root, x)
        validate(root)

    assert root.key == 20
    assert root.left.key == 10
    assert root.right.key == 30
    assert root.height == 1


# Test the deletion example.
root = None

for x in [30, 20, 40, 10, 25]:
    root = insert(root, x)

root = erase(root, 40)

assert root.key == 20
assert search(root, 40) is None

validate(root)

result = []
inorder(root, result)
assert result == [10, 20, 25, 30]


# Test duplicate insertion and missing-key deletion.
root = insert(root, 25)
root = erase(root, 99)

result = []
inorder(root, result)
assert result == [10, 20, 25, 30]

validate(root)


# Compare many updates against a standard set.
root = None
expected = set()
generator = random.Random(23)

for _ in range(1000):
    x = generator.randrange(-50, 51)

    if generator.randrange(2):
        root = insert(root, x)
        expected.add(x)
    else:
        root = erase(root, x)
        expected.discard(x)

    validate(root)

    result = []
    inorder(root, result)

    assert result == sorted(expected)
    assert (search(root, x) is not None) == (x in expected)

for x in expected:
    root = erase(root, x)
    validate(root)

assert root is None
~~~

<!-- dsa-anchor: checking-the-avl-rule -->

An inorder traversal can confirm that the tree contains the expected keys in sorted order. However, an ordinary unbalanced binary search tree can produce exactly the same result.

We must also check that:

- Every node satisfies the binary search tree rule.
- Every stored height matches the actual subtree height.
- Every node satisfies the AVL balance rule.

The `validate` function performs these checks independently of the update algorithms. It visits every node and therefore takes $\Theta(n)$ time. It is used for testing only and is not part of the normal insertion or deletion process.

<!-- dsa-anchor: from-bsts-to-avl-trees -->

The ordinary binary search tree maintains an ordering invariant. An AVL tree maintains that same ordering invariant together with a height-balance invariant. Rotations allow us to repair the second invariant without violating the first. In the [next lesson](/DSA-Guide/Trees/Red-Black-Trees/), we will study red-black trees, which guarantee logarithmic height using colour rules rather than explicit subtree heights.