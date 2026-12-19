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

When following the implementation below, locate `move_left` and `move_right`, then `remove_min`, `remove` and `balance`. These implement the same operations as the pseudocode. The [University of San Francisco red-black tree visualisation](https://www.cs.usfca.edu/~galles/visualization/RedBlack.html) uses conventional red-black balancing, so use the traces above to study the exact left-leaning algorithm.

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

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Maintain left-leaning red links and equal black heights.
class RB {
    struct Node {
        int key; bool red=true;
        unique_ptr<Node> l,r;
        explicit Node(int x):key(x){}
    };
    using P=unique_ptr<Node>;
    P root;
    // Treat missing nodes as black.
    static bool red(const P& p){return p && p->red;}
    // Rotate left while transferring the original parent colour.
    static P left(P h){
        P x=move(h->r);
        h->r=move(x->l);
        x->red=h->red;h->red=true;
        x->l=move(h);
        return x;
    }
    // Rotate right while transferring the original parent colour.
    static P right(P h){
        P x=move(h->l);
        h->l=move(x->r);
        x->red=h->red;h->red=true;
        x->r=move(h);
        return x;
    }
    // Exchange parent and child colours without changing black counts.
    static void flip(P& h){
~~~

~~~cpp-test
        assert(h && h->l && h->r);
~~~

~~~cpp-continue
        h->red=!h->red;h->l->red=!h->l->red;h->r->red=!h->r->red;
    }
    // Repair right-leaning links and consecutive red links after insertion.
    static P fix(P h){
        if(red(h->r) && !red(h->l))h=left(move(h));
        if(red(h->l) && red(h->l->l))h=right(move(h));
        if(red(h->l) && red(h->r))flip(h);
        return h;
    }
    // Restore the left-leaning invariants after deletion.
    static P balance(P h){
        if(red(h->r))h=left(move(h));
        if(red(h->l) && red(h->l->l))h=right(move(h));
        if(red(h->l) && red(h->r))flip(h);
        return h;
    }
    // Insert a red node, then repair on the return path.
    static P add(P h,int x){
        if(!h)return make_unique<Node>(x);
        if(x<h->key)h->l=add(move(h->l),x);
        else if(x>h->key)h->r=add(move(h->r),x);
        return fix(move(h));
    }
    // Move a red link left before descending for deletion.
    static P move_left(P h){
        flip(h);
        if(red(h->r->l)){
            h->r=right(move(h->r));
            h=left(move(h));flip(h);
        }
        return h;
    }
    // Move a red link right before descending for deletion.
    static P move_right(P h){
        flip(h);
        if(red(h->l->l)){h=right(move(h));flip(h);}
        return h;
    }
    static int minimum(const P& h){
        const Node* p=h.get();
        while(p->l)p=p->l.get();
        return p->key;
    }
    // Ensure the left child can lose a key safely.
    static P remove_min(P h){
        if(!h->l)return nullptr;
        if(!red(h->l) && !red(h->l->l))h=move_left(move(h));
        h->l=remove_min(move(h->l));
        return balance(move(h));
    }
    // Prepare the descent, delete the key and rebalance.
    static P remove(P h,int x){
        if(x<h->key){
            if(!red(h->l) && !red(h->l->l))h=move_left(move(h));
            h->l=remove(move(h->l),x);
        }else{
            if(red(h->l))h=right(move(h));
            if(x==h->key && !h->r)return nullptr;
            if(!red(h->r) && !red(h->r->l))h=move_right(move(h));
            if(x==h->key){
                h->key=minimum(h->r);
                h->r=remove_min(move(h->r));
            }else h->r=remove(move(h->r),x);
        }
        return balance(move(h));
    }
    static void walk(const P& h,vector<int>& out){
        if(!h)return;
        walk(h->l,out);out.push_back(h->key);walk(h->r,out);
    }
~~~

~~~cpp-test
    // Check ordering, red links and equal black heights.
    static int check(const P& h,long long lo,long long hi){
        if(!h)return 1;
        assert(lo<h->key && h->key<hi);
        assert(!red(h->r));
        assert(!h->red || (!red(h->l) && !red(h->r)));
        int a=check(h->l,lo,h->key),b=check(h->r,h->key,hi);
        assert(a==b);return a+!h->red;
    }
~~~

~~~cpp-continue
public:
    bool contains(int x)const{
        const Node* p=root.get();
        while(p){
            if(x==p->key)return true;
            p=x<p->key?p->l.get():p->r.get();
        }
        return false;
    }
    void insert(int x){root=add(move(root),x);root->red=false;}
    void erase(int x){
        if(!contains(x))return;
        if(!red(root->l) && !red(root->r))root->red=true;
        root=remove(move(root),x);
        if(root)root->red=false;
    }
    vector<int> keys()const{vector<int> out;walk(root,out);return out;}
~~~

~~~cpp-test
    void validate()const{
        assert(!red(root));check(root,-(1LL<<60),1LL<<60);
    }
~~~

~~~cpp-continue
};
~~~

~~~cpp-test
int main(){
    RB t;set<int> expected;mt19937 rng(23);
    for(int i=0;i<4000;++i){
        int x=int(rng()%201)-100;
        if(rng()%2){t.insert(x);expected.insert(x);}
        else{t.erase(x);expected.erase(x);}
        t.validate();
        assert(t.keys()==vector<int>(expected.begin(),expected.end()));
        assert(t.contains(x)==(expected.count(x)!=0));
    }
    for(int x:expected){t.erase(x);t.validate();}
    assert(t.keys().empty());
    for(int i=0;i<200;++i){t.insert(i);t.validate();}
    for(int i=199;i>=0;--i){t.erase(i);t.validate();}
    assert(t.keys().empty());
}
~~~

### Python

~~~python
# Maintain left-leaning red links and equal black heights.
class Node:
    def __init__(self,x):
        self.key=x
        self.red=True
        self.l=self.r=None

# Treat missing nodes as black.
def red(p):
    return p is not None and p.red

# Rotate left while transferring the original parent colour.
def left(h):
    x=h.r
    h.r=x.l
    x.red,h.red=h.red,True
    x.l=h
    return x

# Rotate right while transferring the original parent colour.
def right(h):
    x=h.l
    h.l=x.r
    x.red,h.red=h.red,True
    x.r=h
    return x

# Exchange parent and child colours without changing black counts.
def flip(h):
    h.red=not h.red
    h.l.red=not h.l.red
    h.r.red=not h.r.red

# Repair right-leaning links and consecutive red links after insertion.
def fix(h):
    if red(h.r) and not red(h.l):
        h=left(h)
    if red(h.l) and red(h.l.l):
        h=right(h)
    if red(h.l) and red(h.r):
        flip(h)
    return h

# Restore the left-leaning invariants after deletion.
def balance(h):
    if red(h.r):
        h=left(h)
    if red(h.l) and red(h.l.l):
        h=right(h)
    if red(h.l) and red(h.r):
        flip(h)
    return h

# Insert a red node, then repair on the return path.
def add(h,x):
    if h is None:
        return Node(x)
    if x<h.key:
        h.l=add(h.l,x)
    elif x>h.key:
        h.r=add(h.r,x)
    return fix(h)

# Move a red link left before descending for deletion.
def move_left(h):
    flip(h)
    if red(h.r.l):
        h.r=right(h.r)
        h=left(h)
        flip(h)
    return h

# Move a red link right before descending for deletion.
def move_right(h):
    flip(h)
    if red(h.l.l):
        h=right(h)
        flip(h)
    return h

def minimum(h):
    while h.l is not None:
        h=h.l
    return h.key

# Ensure the left child can lose a key safely.
def remove_min(h):
    if h.l is None:
        return None
    if not red(h.l) and not red(h.l.l):
        h=move_left(h)
    h.l=remove_min(h.l)
    return balance(h)

# Prepare the descent, delete the key and rebalance.
def remove(h,x):
    if x<h.key:
        if not red(h.l) and not red(h.l.l):
            h=move_left(h)
        h.l=remove(h.l,x)
    else:
        if red(h.l):
            h=right(h)
        if x==h.key and h.r is None:
            return None
        if not red(h.r) and not red(h.r.l):
            h=move_right(h)
        if x==h.key:
            h.key=minimum(h.r)
            h.r=remove_min(h.r)
        else:
            h.r=remove(h.r,x)
    return balance(h)

class RB:
    def __init__(self):
        self.root=None

    def contains(self,x):
        p=self.root
        while p is not None:
            if x==p.key:
                return True
            if x < p.key:
                p = p.l
            else:
                p = p.r
        return False

    def insert(self,x):
        self.root=add(self.root,x)
        self.root.red=False

    def erase(self,x):
        if not self.contains(x):
            return
        if not red(self.root.l) and not red(self.root.r):
            self.root.red=True
        self.root=remove(self.root,x)
        if self.root is not None:
            self.root.red=False

    def keys(self):
        out=[]
        def walk(p):
            if p is not None:
                walk(p.l)
                out.append(p.key)
                walk(p.r)
        walk(self.root)
        return out

~~~

~~~python-test
    def validate(self):
        assert not red(self.root)
        # Check ordering, red links and equal black heights.
        def check(p,lo,hi):
            if p is None:
                return 1
            assert lo<p.key<hi
            assert not red(p.r)
            assert not p.red or (not red(p.l) and not red(p.r))
            a=check(p.l,lo,p.key)
            b=check(p.r,p.key,hi)
            assert a==b
            return a+(not p.red)
        check(self.root,float("-inf"),float("inf"))

import random
rng=random.Random(23)
t=RB()
expected=set()
for _ in range(4000):
    x=rng.randrange(-100,101)
    if rng.randrange(2):
        t.insert(x)
        expected.add(x)
    else:
        t.erase(x)
        expected.discard(x)
    t.validate()
    assert t.keys()==sorted(expected)
    assert t.contains(x)==(x in expected)
for x in expected:
    t.erase(x)
    t.validate()
assert t.keys()==[]
for i in range(200):
    t.insert(i)
    t.validate()
for i in range(199,-1,-1):
    t.erase(i)
    t.validate()
assert t.keys()==[]
~~~

Continue to [Tree applications](/DSA-Guide/Trees/Applications/) for ordered collections and range queries.
