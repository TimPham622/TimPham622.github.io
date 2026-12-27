---
title: Array operations
order: 10
description: Understand array access, changes, searching, growing storage and the vector and list APIs.
---

Array operations read, search or change an indexed sequence.

## A. Positions and values

An index identifies a position; the value is what we store there.

An example to use can be to store five daily temperatures in an array called `A`. Let's just start with $0$ being 'Monday' and so on.

~~~array
{"values":[18,21,19,24,22],"highlight":[2],"caption":"The highlighted value is 19 at index 2."}
~~~

An **index** is the number of a position. Both C++ and Python start counting positions at 0. If there are $n$ values, the valid nonnegative indices run from 0 to $n-1$.

~~~pseudocode
A ← [18, 21, 19, 24, 22]
n ← LENGTH(A)
temperature ← A[2]
A[2] ← 20
~~~

This means that `A[2]` would produce 19.

If we replace that entry with 20 in the last instruction, the length would not change, and we haven't had to visit any of the entries before it.

::: note Valid indices
An empty array has no valid positions. The last position of a nonempty array is `LENGTH(A) - 1`. Python also permits negative indices such as `-1` for the last item; our shared pseudocode uses nonnegative indices.
:::

~~~context
{
  "title": "Random-access memory before silicon",
  "image": "core-memory",
  "caption": "A magnetic-core memory plane from an IBM mainframe, with ferrite rings arranged in a grid.",
  "paragraphs": [
    "Early computers stored bits in grids of tiny magnetic rings. Each ring could represent one bit through its magnetic state, and a particular bit could be selected without reading every preceding bit. Magnetic-core memory made random access practical before semiconductor memory became widespread."
  ],
  "reference": {
    "label": "Computer History Museum: the introduction of core memory",
    "url": "https://www.computerhistory.org/storageengine/whirlwind-computer-debuts-core-memory/"
  }
}
~~~

## B. Reading every value

To add all readings, visit every value. This is called traversal. 

A traversal would be useful for a function where it will apply an operation to each element in that array.

~~~pseudocode
FUNCTION total(A)
    result ← 0
    FOR EACH x IN A
        result ← result + x
    RETURN result
~~~

If we need the positions as well as the values, use an index. Use when the position of the element matters, such as updating an element.

~~~pseudocode
FOR i FROM 0 TO LENGTH(A) - 1
    READ A[i]
~~~

Each loop visits $n$ values. The time is $\Theta(n)$ and the extra working space is $\Theta(1)$.

## C. Searching

It's worth separating the two things we might know about an entry. If we know its position, we can go directly there. If all we know is its value, then without more information we'll have to check the entries until we find it.

::: example Linear search
Find 24 in `[18, 21, 19, 24, 22]`.

~~~pseudocode
FUNCTION find(A, target)
    FOR i FROM 0 TO LENGTH(A) - 1
        IF A[i] = target
            RETURN i
    RETURN NOT_FOUND
~~~

The first three values do not match; index 3 contains 24. Return 3.

~~~array
{"values":[18,21,19,24,22],"highlight":[3],"caption":"The search stops at index 3."}
~~~

Repeated values are allowed. The procedure returns the first match or a separate missing-result marker. An absent target requires checking all $n$ positions, so worst-case time is $\Theta(n)$.
:::

## D. Inserting and removing

Insertion and removal may require shifting other entries. Appending adds a new value at the end. Insertion elsewhere needs to make room by moving later values.

::: example Insertion
Insert 9 at index 1 in `[4, 7, 2]`.

~~~array
{"values":[4,7,2],"highlight":[1,2],"caption":"Move 7 and 2 one place right."}
~~~

I'd start at the right-hand end when making room for this new entry. 
* Move 2 to index 3 
* Then 7 to index 2
* Finally put 9 at index 1. 

Working from the right means we don't accidentally overwrite a value before we've moved it.

~~~array
{"values":[4,9,7,2],"highlight":[1],"caption":"After insertion."}
~~~

Removing index 1 reverses the process: move later values left.
:::

With length $n$, inserting at index $i$ moves $n-i$ existing entries if space is available. Removing index $i$ moves $n-i-1$ entries. Near the beginning this work grows with $n$; at the end no existing entries need to shift.

If order is unimportant, replace a value at a known index with the last value and remove the last position. Hash table buckets use this idea.

## E. Length and capacity

Length counts stored entries; capacity counts available slots.

::: definition Dynamic Array
A dynamic array is an indexed collection that automatically resizes its storage as needed when elements are added or removed.
:::

Doubling a dynamic array’s capacity when full reduces the frequency of reallocations. A fixed-size array has a fixed number of positions. A dynamic array can change length. C++ `vector` and Python `list` provide growing-sequence behaviour. Length counts the stored entries; capacity counts the room currently allocated for entries. Spare capacity lets most appends avoid a new allocation.

~~~tikz Three stored entries and two spare positions
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] at (0,0) {4};
\node[dsa cell,minimum width=1cm] at (1,0) {7};
\node[dsa cell,minimum width=1cm] at (2,0) {2};
\node[dsa cell,minimum width=1cm,dashed,fill=white] at (3,0) {};
\node[dsa cell,minimum width=1cm,dashed,fill=white] at (4,0) {};
\node[dsa index] at (1,.65) {stored entries};
\node[dsa index] at (3.5,.65) {spare room};
\node[dsa index] at (2,-.65) {capacity 5};
\end{tikzpicture}
~~~

When the array runs out of space, it needs a larger allocation. This requires moving the existing entries. Moving the existing entries makes a single append potentially cost $\Theta(n)$, but increasing capacity geometrically (essentially doubling) spreads this cost across many appends.

This introduces the concept of amortisation, which simply means spreading the cost of occasional expensive operations across many cheaper operations. This would mean an amortised $O(1)$ append time: a constant cost per operation over a long sequence, rather than a guarantee for each append.

Try the operations below. Compare a read or update with insertion and deletion, then append until the model needs more capacity.

~~~visualiser
dynamic-array
~~~

## F. Operation costs

An operation's cost depends on how many entries it touches.

Assume fixed-cost values or references and comparisons. Let $n$ be the length.

| Operation | Time |
| --- | --- |
| Length, read or replace a valid index | $\Theta(1)$ |
| Visit every value | $\Theta(n)$ |
| Search for a value | $O(n)$ worst case |
| Append | $O(1)$ amortised |
| Insert or remove near the beginning | $\Theta(n)$ worst case |
| Remove the last entry | $O(1)$ amortised |
| Copy the sequence | $\Theta(n)$ |

The sequence uses storage proportional to its allocated capacity. Under ordinary growth policies, append-only construction uses $O(n)$ storage. Deletions may leave spare room; Python objects referenced by the list can require additional storage.

## G. Standard library API

C++ vectors and Python lists provide common array operations.

| Operation | C++17 vector | Python `list` |
| --- | --- | --- |
| Create | `std::vector<int> a{4,7,2};` | `a = [4,7,2]` |
| Length | `a.size()` | `len(a)` |
| Empty? | `a.empty()` | `not a` |
| Read / replace | `a[i] / a[i] = x` | `a[i] / a[i] = x` |
| Append | `a.push_back(x)` | `a.append(x)` |
| Insert | `a.insert(a.begin()+i,x)` | `a.insert(i,x)` |
| Remove position | `a.erase(a.begin()+i)` | `a.pop(i)` |
| Remove last | `a.pop_back()` | `a.pop()` |
| Copy | `auto b = a;` | `b = a.copy()` |

Assume valid indices and a nonempty sequence before removal. Python `pop` returns the removed value; C++ `pop_back` does not. C++ `at(i)` checks bounds, unlike operator []; Python indexed access raises `IndexError` when out of range.

Python assignment $b = a$ makes both names refer to the same list. A shallow copy creates a separate outer list, but nested objects can still be shared. C++ `vector` assignment copies its elements according to their type.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Compare insertion, removal and independent copying.
int main() {
    std::vector<int> a{4, 7, 2};
    a.insert(a.begin() + 1, 9);
~~~

~~~cpp-test
    assert((a == std::vector<int>{4, 9, 7, 2}));
~~~

~~~cpp-continue
    a.erase(a.begin() + 1);
    a.push_back(8);
~~~

~~~cpp-test
    assert(a.size() == 4 && a.back() == 8);
~~~

~~~cpp-continue
    a.pop_back();
    auto b = a;
    b.at(0) = 10;
~~~

~~~cpp-test
    assert(a[0] == 4);
~~~

~~~cpp-continue
}
~~~

### Python

~~~python
# Compare insertion, removal and independent copying.
a = [4, 7, 2]
a.insert(1, 9)
~~~

~~~python-test
assert a == [4, 9, 7, 2]
~~~

~~~python-continue
removed = a.pop(1)
~~~

~~~python-test
assert removed == 9
~~~

~~~python-continue
a.append(8)
~~~

~~~python-test
assert len(a) == 4 and a[-1] == 8
~~~

~~~python-continue
a.pop()
b = a.copy()
b[0] = 10
~~~

~~~python-test
assert a[0] == 4
~~~

The [next lesson](/DSA-Guide/Arrays/Patterns/) uses positions to avoid repeating work.
