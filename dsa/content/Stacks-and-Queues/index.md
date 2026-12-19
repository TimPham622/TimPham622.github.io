---
title: Stacks, queues and abstract data types
group: Data structures
order: 4
description: Introduce abstract data types, stacks, queues and deques through practical examples and standard library operations.
---

Stacks and queues restrict the order in which we remove items.

Imagine a text editor that must undo its most recent change, and a printer that must process the oldest waiting document first. Both programs store a collection of items, but they need different rules for deciding which item to remove. An array can store either collection. The difference is in the operations we allow.

## A. Abstract data types

An abstract data type describes behaviour independently of storage.

A mathematics function is described by what it accepts and what it returns. We can evaluate it using a formula, a table or a different equivalent method. A data type's public operations play a similar role: they describe the permitted behaviour. A stack can be implemented with an array or linked nodes; whichever representation we choose, removing an entry must return the most recently added one.

Back in the [Arrays chapter](/DSA-Guide/Arrays/), we could read or replace an entry wherever we liked, and insert or remove entries. For many of the problems we're about to look at, we won't need all those operations.

::: definition Abstract data type
An abstract data type (ADT) describes the values a collection can store, the operations it supports, and what those operations mean. It does not specify how the collection must be stored in memory.
:::

Suppose I want a collection that always gives me back the last item I added when I remove something. I could keep an array and take its last entry, or use a completely different way of storing the items. As long as the behaviour is the same, both implementations represent the same ADT.

The interface, or API, tells us how to use the collection. The implementation tells us how the operations are carried out. A complexity guarantee requires knowing the implementation; an ADT's ordering rule alone does not guarantee fast operations.

There's a reason to restrict the operations we allow. Imagine an undo function that could remove an edit from anywhere in its history. Later edits might refer to text that no longer exists. With a clear rule about the order of removal, the rest of the program can rely on that behaviour.

## B. Stacks

A stack removes the most recently added item first.

When working backwards through a chain of algebraic substitutions, we undo the last substitution first. The intermediate statements are nested: we cannot return to the earlier problem until the current one is resolved. A stack records that order. Imagine writing each unfinished substitution on a separate slip, placing it on top of the previous slip and removing the top one when the answer is ready. This idea will explain the call stack in Recursion.

Imagine placing books in a pile. The newest book sits at the top and can be removed first. A stack follows this rule: last in, first out (LIFO).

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

| Operation | Meaning |
| --- | --- |
| `CREATE_STACK()` | Make an empty stack |
| `PUSH(x)` | Add $x$ to the top |
| POP() | Remove and return the top item |
| TOP() | Read the top without removing it |
| EMPTY() | Check whether the stack is empty |
| SIZE() | Count stored items |

In pseudocode we use POP to return the removed item. Some libraries separate reading from removal. TOP and POP require a nonempty stack; check EMPTY first when the stack might be empty.

~~~visualiser
stack
~~~

::: example Stack order
Start with an empty stack, push 4, then 7, then 2. Read the top, remove one item, then read the top again.

| Operation | Stack, bottom to top | Result |
| --- | --- | --- |
| PUSH(4) | 4 | |
| PUSH(7) | 4, 7 | |
| PUSH(2) | 4, 7, 2 | |
| TOP() | 4, 7, 2 | 2 |
| POP() | 4, 7 | 2 |
| TOP() | 4, 7 | 7 |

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
{"title":"Function calls","paragraphs":["When one function calls another, the newer call finishes before execution resumes in the waiting caller. The language implementation keeps track of unfinished calls in last-in, first-out order.","The next chapter, Recursion, shows how function calls keep separate local variables and return values to their callers. The call stack is managed by the language rather than a container we maintain ourselves."],"reference":{"label":"Python Tutor: visualise function calls","url":"https://pythontutor.com/visualize.html"}}
~~~

## C. Queues

A queue removes the earliest added item first.

At a school canteen with one service counter, people normally join the back of the line and are served from the front. The rule is about arrival order rather than the identity of the person. If arrivals outpace service for a while, the queue grows; if service outpaces arrivals, it shrinks. Time-series data can record that waiting count, but the queue itself must also remember which person is next.

A printer receives document A, then $B$, then $C$. If every document has equal importance, it should print A first. This is the opposite removal order to a stack.

A queue follows first in, first out (FIFO). Add new items at the back, and remove the oldest waiting item from the front.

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

| Operation | Meaning |
| --- | --- |
| `CREATE_QUEUE()` | Make an empty queue |
| `ENQUEUE(x)` | Add $x$ at the back |
| DEQUEUE() | Remove and return the front item |
| FRONT() | Read the front without removing it |
| EMPTY() | Check whether the queue is empty |
| SIZE() | Count waiting items |

The queue is empty when there are no waiting items. FRONT and DEQUEUE require a nonempty queue.

~~~visualiser
queue
~~~

::: example Print jobs
Documents arrive in the order A, $B$, $C$. The printer finishes A while document $D$ arrives.

| Event | Waiting queue, front to back |
| --- | --- |
| A, $B$ and $C$ arrive | A, $B$, $C$ |
| Printer takes A | $B$, $C$ |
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

Sometimes we want to add or remove an item at either end. A deque, pronounced deck, is a double-ended queue. Its operations include `PUSH_FRONT`, `PUSH_BACK`, `POP_FRONT`, `POP_BACK`, `FRONT`, `BACK`, `SIZE` and `EMPTY`.

~~~array
{"values":[4,7,2],"highlight":[0,2],"caption":"A deque allows additions and removals at either end."}
~~~

A deque can act as a stack if we use only its back. It can act as a queue if we add at the back and remove at the front. In an algorithm, choose the smaller interface when it is enough; that makes the intended removal order easier to recognise.

~~~visualiser
deque
~~~

## E. Storage and operation costs

We can use a growing array as a stack because appending and removing its last item require no shifting of the other entries. Appending may occasionally require a larger allocation, so the cost is amortised constant time.

A queue needs a different approach. If we remove index 0 of an ordinary array, every later entry must move one position left. Repeating this for all $n$ entries would perform

$$
(n-1)+(n-2)+\cdots+1+0=\frac{n(n-1)}2
$$

moves. That is quadratic work just to empty the queue. We instead use a container designed for adding and removing at opposite ends, such as a deque. We will rely on standard libraries here. In the later [Node-based data structures chapter](/DSA-Guide/Node-Based-Data-Structures/), we will see how connecting separate nodes allows a queue to add at one end and remove at the other without shifting entries. The ADT operations and FIFO behaviour will remain the same.

| Operation | C++ default stack/queue or deque | Python `list` stack or deque |
| --- | --- | --- |
| Add | $O(1)$ | $O(1)$ amortised for list; $O(1)$ for deque |
| Remove | $O(1)$ | $O(1)$ amortised for list; $O(1)$ for deque |
| Read permitted end | $O(1)$ | $O(1)$ |
| Size / empty | $O(1)$ | $O(1)$ |

These bounds assume fixed-cost values or references, and the default C++ `stack` and queue backed by `std::deque`. With $n$ stored items, entry storage is proportional to $n$, apart from spare storage and library overhead. A Python `list` may retain some extra capacity. Avoid using Python `list.pop(0)` for an efficient FIFO queue.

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
| 100 | -2900 | 100 | 1 |
| 200 | -2800 | 100, 200 | 2 |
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
