---
title: Stacks, queues and abstract data types
group: Data structures
order: 4
description: Introduce abstract data types, stacks, queues and deques through practical examples and standard library operations.
---

Stacks and queues restrict the order in which we remove items. They are usually introduced early in DSA guides because, like arrays, they provide a linear structure. Before we go into the first 'new' data structure you will learn, we will first understand why we are introducing ADTs, as this is important for understanding the limitations of underlying data structures and containers.

Back in the [Arrays chapter](/DSA-Guide/Arrays/), we could read or replace an entry wherever we liked, as well as insert or remove entries. However, for many of the problems we're about to look at, we won't need all these operations. Instead, we want to restrict the operations available to enforce a particular behaviour.


## A. Abstract data types

An abstract data type (ADT) describes the values a collection can store, the operations it supports, and what those operations mean, independently of how the data is stored. Think of a mathematical function. It is described by what it accepts and what it returns. We can evaluate it using a formula, a table or another equivalent method. An ADT works similarly: it describes the behaviour of its operations without specifying how they are carried out.

::: definition Abstract data type
An abstract data type (ADT) describes the values a collection can store, the operations it supports, and what those operations mean. It does not specify how the collection must be stored in memory.
:::

Suppose we want a collection that always gives us back the last item we added when we remove something. We could use an array and remove its last entry, or use linked nodes. As long as the behaviour remains the same, both implementations represent the same ADT. The interface, or API, tells us how to interact with the collection, while the implementation determines how those operations are carried out. The ordering rule of an ADT alone does not guarantee the time complexity of its operations.

So why would we want to restrict the operations available to us? Consider an undo function that allows us to remove an edit from anywhere in its history. Later edits might refer to text that no longer exists. Instead, we want to undo the most recent edit first. By restricting the order of removal, we establish a consistent behaviour that the rest of the program can rely on.

This is the behaviour that a stack provides.
## B. Stacks

A stack removes the most recently added item first, where it follows this rule: last in, first out (LIFO). Unlike an array, where we can access an entry at any index, a stack only allows us to directly access the most recently added item. We refer to this position as the top of the stack.

~~~tikz A stack with the most recently added item at the top
\begin{tikzpicture}
\node[dsa cell,minimum width=2cm] (a) at (0,0) {Edit A};
\node[dsa cell,minimum width=2cm] (b) at (0,.8) {Edit B};
\node[dsa cell,dsa highlight,minimum width=2cm] (c) at (0,1.6) {Edit C};
\node[right=8mm of c] (top) {Top};
\draw[dsa arrow] (top) -- (c);
\draw[dsa arrow] (-1.6,2.6) -- (-1.6,1.8) node[midway,left] {Push};
\draw[dsa arrow] (1.6,2.0) -- (1.6,2.8) node[midway,right] {Pop};
\end{tikzpicture}
~~~
Since a stack only allows us to add and remove items from the top, we can implement one using an array by treating its last entry as the top. This means we do not need to shift other entries when adding or removing an item. Although the underlying array allows us to access an item at any index, the stack ADT restricts which operations we can perform through its interface. This would be the best example of its distinction between a data structure, which determines how the items are organised, and an ADT, which defines how we are allowed to interact with them.

<!-- dsa-anchor: time-and-space-complexity -->
For a stack implemented using a dynamic array, the operations have the following time complexities:

| Operation | Meaning | Time complexity | Reason |
| --- | --- | --- | --- |
| `CREATE_STACK()` | Make an empty stack | $O(1)$ | Initialise an empty collection |
| `PUSH(x)` | Add $x$ to the top | Amortised $O(1)$ | Append an item, occasionally resizing the array |
| `POP()` | Remove and return the top item | $O(1)$ | Remove the last entry without shifting other items, assuming no resizing |
| `TOP()` | Read the top without removing it | $O(1)$ | Access the last entry directly |
| `EMPTY()` | Check whether the stack is empty | $O(1)$ | Check whether the stored size is zero |
| `SIZE()` | Count stored items | $O(1)$ | Return the stored size |

The space complexity is $O(n)$, where $n$ is the number of items stored, assuming the array's capacity remains proportional to its size.

Remember that a dynamic array is only one way to implement a stack. We could also use a linked list (which you'll learn about later!). Both implementations follow the same LIFO rule and support the same stack operations, but they differ in how these operations are carried out. This is why the time and space complexities depend on the underlying implementation rather than the ADT itself.

Now that we understand how a stack works and the cost of its operations, we can explore how these operations behave in practice. In our pseudocode, `POP()` removes and returns the top item, although some libraries separate reading from removal. Both `TOP()` and `POP()` require a nonempty stack, so we should check `EMPTY()` first whenever the stack might be empty. Use the visualiser below to experiment with these operations and observe how they affect the stack.

~~~visualiser
stack
~~~

::: example Stack order
Start with an empty stack, push 4, then 7, then 2. Read the top, remove one item, then read the top again.

| Operation | Stack, bottom to top | Result |
| --- | --- | --- |
| `PUSH(4)` | 4 | |
| `PUSH(7)` | 4, 7 | |
| `PUSH(2)` | 4, 7, 2 | |
| `TOP()` | 4, 7, 2 | 2 |
| `POP()` | 4, 7 | 2 |
| `TOP()` | 4, 7 | 7 |

Reading the top did not change the stack.
:::

### Undo history

Suppose a text editor begins with the word `CAT`. We append `S`, then append `!`. To undo these edits, we must remove `!` before removing `S`. Store each change as it occurs, then reverse the newest remaining change whenever the user requests undo.

~~~pseudocode
history ← CREATE_STACK()

PROCEDURE append_character(c)
    APPEND c TO document
    history.PUSH(c)

PROCEDURE undo()
    IF history.EMPTY()
        RETURN
    history.POP()
    REMOVE_LAST_CHARACTER(document)
~~~

This example permits only appending characters and undoing those additions. A real editor needs to store enough information to reverse different kinds of changes, including deletion and replacement. Redo can use a second stack; a new edit normally clears redo history. The ordering rule stays the same.

~~~context
{
  "title": "Undo in image editors",
  "paragraphs": [
    "In GIMP, Ctrl+Z reverses the latest image edit. The Undo History keeps earlier edits available; Redo restores an edit that was undone. Edits are undone in reverse order, just as a stack removes the last item added.",
    "The program keeps information about changes in memory and may remove older undo entries when its memory limit is reached."
  ],
  "image": "gimp",
  "caption": "The GIMP image editor, with a photograph open for editing.",
  "reference": {
    "label": "GIMP manual: undoing",
    "url": "https://docs.gimp.org/3.0/en/gimp-concepts-undo.html"
  }
}
~~~

### Matching brackets

Consider the expression ([$x$]). The closing square bracket must match the most recent opening bracket, not the earliest one. Keeping unmatched opening brackets in a stack makes that rule easy to follow.

| Character | Stack after processing |
| --- | --- |
| ( | ( |
| [ | (, [ |
| $x$ | (, [ |
| ] | ( |
| ) | empty |

At each closing bracket, compare it with the stack's top and remove the matching opening bracket. If the top has the wrong kind, the expression is invalid. A closing bracket when the stack is empty is also invalid. At the end, any opening brackets still present have not been matched. We implement the bracket-only version of this algorithm in the first worked problem.

~~~context
{"title":"Function calls","paragraphs":["Stacks are also used to manage function calls during program execution. When a function is called, a new entry is added to the call stack to keep track of information about that call, such as its local variables and where execution should resume. When the function returns, its entry is removed from the stack. This follows the same LIFO rule we have been discussing: the most recently called function must return before execution can resume in its caller.","This behaviour becomes particularly important when a function calls itself, a technique known as recursion. Each recursive call has its own entry on the call stack, allowing multiple calls to the same function to maintain their own local variables independently. In the next chapter, Recursion, we will explore how these entries accumulate on the call stack and how they are removed as recursive calls return. Unlike the stacks we have worked with in this chapter, the call stack is managed automatically by the language implementation."],"reference":{"label":"Python Tutor: visualise function calls","url":"https://pythontutor.com/visualize.html"}}
~~~

## C. Queues

A queue removes the earliest added item first, following a rule known as first in, first out (FIFO). Unlike a stack, where items are added and removed from the same end, a queue adds items at one end and removes them from the other. We refer to these positions as the rear (or back) and the front of the queue, respectively.

Consider a school canteen with one service counter. People join the back of the queue and are served from the front. The person who has been waiting the longest is served first, regardless of who joins the queue afterwards. The same behaviour applies to a printer that receives documents $A$, $B$ and $C$ in that order. Assuming all documents have equal priority, the printer should process $A$ first, followed by $B$ and then $C$. This is the opposite removal order to a stack.

The queue ADT restricts the operations we can perform to maintain this ordering, regardless of which underlying data structure we use to implement it.

~~~tikz A queue with A at the front and C at the back
\begin{tikzpicture}
\node[dsa cell,dsa highlight,minimum width=1.5cm] (a) at (0,0) {A};
\node[dsa cell,minimum width=1.5cm] (b) at (1.5,0) {B};
\node[dsa cell,minimum width=1.5cm] (c) at (3,0) {C};
\node[dsa index] at (0,.65) {Front};
\node[dsa index] at (3,.65) {Back};
\draw[dsa arrow] (-.8,0) -- (-2.1,0) node[midway,below] {Remove};
\draw[dsa arrow] (5.1,0) -- (3.8,0) node[midway,below] {Add};
\end{tikzpicture}
~~~

<!-- dsa-anchor: time-and-space-complexity-2 -->
For a queue implemented using a dynamic array, where items are added at the end and removed from the beginning, the operations have the following time complexities:

| Operation | Meaning | Time complexity | Reason |
| --- | --- | --- | --- |
| `CREATE_QUEUE()` | Make an empty queue | $O(1)$ | Initialise an empty collection |
| `ENQUEUE(x)` | Add $x$ to the rear | Amortised $O(1)$ | Append an item, occasionally resizing the array |
| `DEQUEUE()` | Remove and return the front item | $O(n)$ | Remove the first entry and shift the remaining items |
| `FRONT()` | Read the front item without removing it | $O(1)$ | Access the first entry directly |
| `EMPTY()` | Check whether the queue is empty | $O(1)$ | Check whether the stored size is zero |
| `SIZE()` | Count stored items | $O(1)$ | Return the stored size |

The space complexity is $O(n)$, where $n$ is the number of items stored, assuming the array's capacity remains proportional to its size. Unlike our array-based stack implementation, removing an item from the front of a queue requires shifting the remaining items. This makes `DEQUEUE()` less efficient as the queue grows.

However, this is a limitation of our implementation rather than the queue ADT itself. We can avoid shifting items by using a circular array or a linked list, allowing both insertion and removal to take amortised $O(1)$ time or better. In our pseudocode, `DEQUEUE()` removes and returns the front item, although some libraries separate reading from removal. Both `FRONT()` and `DEQUEUE()` require a nonempty queue, so we should check `EMPTY()` first whenever the queue might be empty.

~~~visualiser
queue
~~~

::: example Print jobs
Documents arrive in the order $A$, $B$, $C$. The printer finishes $A$ while document $D$ arrives.

| Event | Waiting queue, front to back |
| --- | --- |
| $A$, $B$ and $C$ arrive | $A$, $B$, $C$ |
| Printer takes $A$ | $B$, $C$ |
| $D$ arrives | $B$, $C$, $D$ |
| Printer takes $B$ | $C$, $D$ |

$D$ joins behind the documents already waiting. The queue stores waiting work, not the work currently being printed.
:::

~~~pseudocode
waiting ← CREATE_QUEUE()

PROCEDURE submit(job)
    waiting.ENQUEUE(job)

FUNCTION next_job()
    IF waiting.EMPTY()
        RETURN NOT_FOUND
    RETURN waiting.DEQUEUE()
~~~

~~~context
{
  "title": "Print queues",
  "paragraphs": [
    "When several people send documents to the same printer, the printing service holds the waiting jobs in a queue. A worker can take the next job while new documents arrive.",
    "CUPS, the printing system used on many Linux and Unix computers, manages waiting jobs and supports job priorities. Equal-priority jobs can be processed in arrival order; a higher-priority job can move ahead of waiting lower-priority jobs."
  ],
  "image": "printer",
  "caption": "A Lexmark T644 office laser printer, photographed in 2009.",
  "reference": {
    "label": "CUPS: printing and job priorities",
    "url": "https://www.cups.org/doc/options.html"
  }
}
~~~

## D. Double-ended queues

Sometimes we want to add or remove an item at either end. A double-ended queue, or deque (pronounced "deck"), allows us to add and remove items at either end. Unlike a stack or a queue, a deque does not enforce a single order of removal. Its operations include `PUSH_FRONT`, `PUSH_BACK`, `POP_FRONT`, `POP_BACK`, `FRONT`, `BACK`, `SIZE` and `EMPTY`.

Unlike a stack or a queue, a deque does not enforce a single order of removal.

A deque can behave like a stack if we add and remove items from the same end, or like a queue if we add items at one end and remove them from the other.
| Operation | Meaning | Time complexity |
| --- | --- | --- |
| `CREATE_DEQUE()` | Make an empty deque | $O(1)$ |
| `PUSH_FRONT(x)` | Add $x$ to the front | Amortised $O(1)$ |
| `PUSH_BACK(x)` | Add $x$ to the back | Amortised $O(1)$ |
| `POP_FRONT()` | Remove and return the front item | Amortised $O(1)$ |
| `POP_BACK()` | Remove and return the back item | Amortised $O(1)$ |
| `FRONT()` | Read the front item without removing it | $O(1)$ |
| `BACK()` | Read the back item without removing it | $O(1)$ |
| `EMPTY()` | Check whether the deque is empty | $O(1)$ |
| `SIZE()` | Count stored items | $O(1)$ |

These time complexities assume an efficient implementation using a resizable circular array. The space complexity is $O(n)$, assuming the allocated capacity remains proportional to the number of items stored.

Although a deque supports both stack and queue behaviour, we should generally choose the ADT that best represents the operations our problem requires. If we only need LIFO behaviour, using a stack makes the intended removal order clearer.

~~~array
{"values":[4,7,2],"highlight":[0,2],"caption":"A deque allows additions and removals at either end."}
~~~

A deque can act as a stack if we use only its back. It can act as a queue if we add at the back and remove at the front. In an algorithm, choose the smaller interface when it is enough; that makes the intended removal order easier to recognise.

~~~visualiser
deque
~~~

## E. Storage and operation costs

Throughout this chapter, we have seen how stacks, queues and deques restrict the operations we can perform on a collection. However, choosing an ADT does not necessarily determine how efficiently these operations are carried out.

Recall that we can efficiently implement a stack using a dynamic array because adding and removing the last item does not require shifting the remaining entries. The same approach is less efficient for a queue if we remove items from the beginning of the array.

Suppose we have a queue containing $n$ items. Removing the first item requires shifting the remaining $n-1$ items. If we repeat this until the queue is empty, the total number of shifts is

$$
(n-1)+(n-2)+\cdots+1+0=\frac{n(n-1)}{2}
$$

This gives us a time complexity of $O(n^2)$ just to empty the queue, even though we only perform $n$ removal operations. By choosing an implementation that supports efficient removal from the front, we can reduce the total time complexity to $O(n)$ without changing the behaviour of the queue ADT. Fortunately, standard libraries already provide suitable implementations of the ADTs we have discussed.

| ADT | C++ | Python |
| --- | --- | --- |
| Stack | `std::stack` | `list` |
| Queue | `std::queue` | `collections.deque` |
| Deque | `std::deque` | `collections.deque` |

These choices allow us to add and remove items in amortised $O(1)$ time at the ends required by each ADT. In Python, avoid using `list.pop(0)` to implement an efficient queue, as it requires shifting the remaining items. Instead, `collections.deque` provides efficient operations at both ends. Later, when we introduce linked lists, we will explore how a different way of organising data allows us to implement these same ADTs without shifting entries.

For now, when solving a problem, consider which behaviour the problem requires before choosing an underlying data structure that supports that behaviour efficiently.

## F. Standard library APIs

The standard libraries provide stack, queue and deque operations.

| Operation | C++ `stack` | Python `list` stack |
| --- | --- | --- |
| Create | `std::stack<int> s;` | `s = []` |
| Push | `s.push(x)` | `s.append(x)` |
| Top | `s.top()` | `s[-1]` |
| Pop | `s.pop()` | `s.pop()` |
| Empty / size | `s.empty() / s.size()` | `not s / len(s)` |

| Operation | C++ `queue` | Python `deque` |
| --- | --- | --- |
| Create | `std::queue<int> q;` | `q = deque()` |
| Enqueue | `q.push(x)` | `q.append(x)` |
| Front | `q.front()` | `q[0]` |
| Dequeue | `q.pop()` | `q.popleft()` |
| Empty / size | `q.empty() / q.size()` | `not q / len(q)` |

| Operation | C++ `deque` | Python `deque` |
| --- | --- | --- |
| Create | `std::deque<int> d;` | `d = deque()` |
| Add front / back | `d.push_front(x) / d.push_back(x)` | `d.appendleft(x) / d.append(x)` |
| Remove front / back | `d.pop_front() / d.pop_back()` | `d.popleft() / d.pop()` |
| Read front / back | `d.front() / d.back()` | `d[0] / d[-1]` |

C++ `pop` operations return no value; read the corresponding end first if the value is needed. Do not read or remove from an empty C++ container. Python raises `IndexError` for these operations on an empty list or deque. Import `deque` from `collections`.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Compare stack, queue and deque ordering.
int main() {
    std::stack<int> s;
    s.push(4);
    s.push(7);
    int last = s.top();
    s.pop();
~~~

~~~cpp-test
    assert(last == 7 && s.top() == 4);
~~~

~~~cpp-continue
    std::queue<int> q;
    q.push(4);
    q.push(7);
    int first = q.front();
    q.pop();
~~~

~~~cpp-test
    assert(first == 4 && q.front() == 7);
~~~

~~~cpp-continue
    std::deque<int> d;
    d.push_back(7);
    d.push_front(4);
    d.push_back(2);
~~~

~~~cpp-test
    assert(d.front() == 4 && d.back() == 2);
~~~

~~~cpp-continue
    d.pop_front();
    d.pop_back();
~~~

~~~cpp-test
    assert(d.size() == 1 && d.front() == 7);
~~~

~~~cpp-continue
}
~~~

### Python

~~~python
from collections import deque

# Compare stack, queue and deque ordering.
s = []
s.append(4)
s.append(7)
last = s.pop()
~~~

~~~python-test
assert last == 7 and s[-1] == 4
~~~

~~~python-continue
q = deque()
q.append(4)
q.append(7)
first = q.popleft()
~~~

~~~python-test
assert first == 4 and q[0] == 7
~~~

~~~python-continue
d = deque()
d.append(7)
d.appendleft(4)
d.append(2)
~~~

~~~python-test
assert d[0] == 4 and d[-1] == 2
~~~

~~~python-continue
d.popleft()
d.pop()
~~~

~~~python-test
assert len(d) == 1 and d[0] == 7
~~~

Further reference: [Python collections.deque](https://docs.python.org/3/library/collections.html#collections.deque), [C++ containers](https://en.cppreference.com/cpp/container).

## G. Worked problems

### 20. Valid Parentheses

[LeetCode 20 — Easy](https://leetcode.com/problems/valid-parentheses/)

Given a string containing only the three kinds of opening and closing brackets, determine whether every closing bracket matches its most recent unmatched opening bracket and no unmatched brackets remain.

::: solution Solution
Instead of storing opening brackets, store the closing bracket each opening bracket expects. For input {([])}, the stack changes as follows.

| Read | Stack, bottom to top |
| --- | --- |
| { | } |
| ( | }, ) |
| [ | }, ), ] |
| ] | }, ) |
| ) | } |
| } | empty |

Input ([)] fails at the first closing parenthesis, since the expected closing bracket at the top is ]. An empty stack before a closing bracket also means failure.

~~~pseudocode
FUNCTION valid(s)
    stack ← CREATE_STACK()
    FOR EACH c IN s
        IF c = '('
            stack.PUSH(')')
        ELSE IF c = '['
            stack.PUSH(']')
        ELSE IF c = '{'
            stack.PUSH('}')
        ELSE
            IF stack.EMPTY()
                RETURN false
            IF stack.POP() ≠ c
                RETURN false
    RETURN stack.EMPTY()
~~~

Each character is read at most once and causes at most one push or pop. For $n$ characters, time is $O(n)$, and extra storage is $O(n)$ because all characters might be openings.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Match each closing bracket with the latest unmatched opening.
class Solution {
public:
    bool isValid(std::string s) {
        std::stack<char> st;
        for (char c : s) {
            if (c == '(') {
                st.push(')');
            } else if (c == '[') {
                st.push(']');
            } else if (c == '{') {
                st.push('}');
            } else {
                if (st.empty() || st.top() != c) {
                    return false;
                }
                st.pop();
            }
        }
        return st.empty();
    }
};
~~~

Python

~~~python
# Match each closing bracket with the latest unmatched opening.
class Solution:
    def isValid(self, s: str) -> bool:
        st = []
        for c in s:
            if c == "(":
                st.append(")")
            elif c == "[":
                st.append("]")
            elif c == "{":
                st.append("}")
            elif not st or st.pop() != c:
                return False
        return not st
~~~
:::

### 682. Baseball Game

[LeetCode 682 — Easy](https://leetcode.com/problems/baseball-game/)

Maintain a record of scores. An integer adds that score; `C` cancels the latest score, `D` adds double the latest score, and `+` adds the sum of the two latest scores. Return the total of the final record. The input guarantees that the required earlier scores exist.

::: solution Solution
The operations always refer to the last one or two scores. Use the back of an array as a stack. Reading the second-from-last entry is convenient here, so we use a vector or list directly rather than a restricted stack adaptor.

| Operation | Score record |
| --- | --- |
| 4 | 4 |
| 3 | 4, 3 |
| + | 4, 3, 7 |
| `C` | 4, 3 |
| `D` | 4, 3, 6 |

The cancelled 7 no longer counts. The remaining scores total 13.

~~~pseudocode
FUNCTION score(operations)
    scores ← []
    FOR EACH op IN operations
        IF op = 'C'
            REMOVE_LAST(scores)
        ELSE IF op = 'D'
            APPEND 2 × LAST(scores) TO scores
        ELSE IF op = '+'
            n ← LENGTH(scores)
            APPEND scores[n-1] + scores[n-2] TO scores
        ELSE
            APPEND INTEGER(op) TO scores
    RETURN SUM(scores)
~~~

Each operation requires constant amortised work for the array operations. Summing the remaining record takes at most another $n$ visits for $n$ input operations. Time is $O(n)$ and auxiliary space is $O(n)$ under the fixed-size arithmetic model.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Keep previous scores to evaluate or undo operations.
class Solution {
public:
    int calPoints(std::vector<std::string>& operations) {
        std::vector<int> scores;
        for (const auto& op : operations) {
            if (op == "C") {
                scores.pop_back();
            } else if (op == "D") {
                scores.push_back(2 * scores.back());
            } else if (op == "+") {
                auto n = scores.size();
                scores.push_back(scores[n - 1] + scores[n - 2]);
            } else {
                scores.push_back(std::stoi(op));
            }
        }
        long long total = 0;
        for (int score : scores) {
            total += score;
        }
        return total;
    }
};
~~~

Python

~~~python
# Keep previous scores to evaluate or undo operations.
class Solution:
    def calPoints(self, operations: list[str]) -> int:
        scores = []
        for op in operations:
            if op == "C":
                scores.pop()
            elif op == "D":
                scores.append(2 * scores[-1])
            elif op == "+":
                scores.append(scores[-1] + scores[-2])
            else:
                scores.append(int(op))
        total = 0
        for score in scores:
            total += score
        return total
~~~
:::

### 933. Number of Recent Calls

[LeetCode 933 — Easy](https://leetcode.com/problems/number-of-recent-calls/)

Each call supplies a timestamp $t$ in milliseconds, strictly greater than the previous one. Count the calls in the inclusive interval from $t - 3000$ to $t$.

::: solution Solution
Because timestamps arrive in increasing order, the oldest timestamp is at the front of a queue. Once it is older than the lower endpoint, it will never belong to any later interval. Remove it.

| New timestamp | Earliest allowed | Remaining timestamps | Count |
| --- | --- | --- | --- |
| 100 | $-2900$ | 100 | 1 |
| 200 | $-2800$ | 100, 200 | 2 |
| 3100 | 100 | 100, 200, 3100 | 3 |
| 3201 | 201 | 3100, 3201 | 2 |

At timestamp 3100 the call at 100 is still allowed. Use a strict less-than comparison when removing old calls.

~~~pseudocode
q ← CREATE_QUEUE()

FUNCTION ping(t)
    q.ENQUEUE(t)
    WHILE NOT q.EMPTY() AND q.FRONT() < t - 3000
        q.DEQUEUE()
    RETURN q.SIZE()
~~~

One call can remove several old timestamps, so its individual cost need not be constant. Across $n$ calls, each timestamp is inserted once and removed at most once. There are at most $2n$ such operations, giving $O(1)$ amortised time per call. Extra space is proportional to the number of timestamps kept. Because this problem uses distinct integer milliseconds and an inclusive 3000 ms interval, at most 3001 timestamps can remain after a call.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Discard requests outside the inclusive time window.
class RecentCounter {
    std::queue<int> q;

public:
    RecentCounter() = default;

    int ping(int t) {
        q.push(t);
        while (!q.empty() && q.front() < t - 3000) {
            q.pop();
        }
        return static_cast<int>(q.size());
    }
};
~~~

Python

~~~python
from collections import deque


# Discard requests outside the inclusive time window.
class RecentCounter:
    def __init__(self):
        self.q = deque()

    def ping(self, t: int) -> int:
        self.q.append(t)
        while self.q and self.q[0] < t - 3000:
            self.q.popleft()
        return len(self.q)
~~~
:::

Stacks and queues select an item by its arrival order. The next lesson, [Monotonic stacks and queues](/DSA-Guide/Stacks-and-Queues/Monotonic-Structures/), develops ordered candidate structures for next-greater queries and moving maxima. Then [Recursion](/DSA-Guide/Recursion/) explores how stacks help us understand function calls. After that, [Node-based data structures](/DSA-Guide/Node-Based-Data-Structures/) shows an alternative way to implement those same operations using linked nodes. In [Hash Tables](/DSA-Guide/Hash-Tables/) we introduce maps and sets, whose operations select entries by their keys. Later, [priority queues](/DSA-Guide/Heaps/Priority-Queues/) select an item by its priority.
