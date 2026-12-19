---
title: Task scheduler
order: 3
description: Combine a dependency graph and a priority queue to choose the next runnable task.
---

A task scheduler chooses which ready task runs next.

Suppose a computer needs to prepare data, send a report and clean up some old files. The report is urgent, but it cannot be sent until the data has been prepared. Cleanup is independent of both jobs.

If I simply sort all tasks by urgency, I might try to send the report first and discover that its input does not exist. If I only follow dependencies, I may run a low-priority task while a more urgent ready task waits. We need to respect both rules at the same time.

I'll keep this scheduler fairly simple. We'll run the tasks one after another and return the order we chose, without running them in parallel, estimating durations, interrupting tasks or using a clock.

## A. Define the scheduling rule

A priority scheduler chooses the most urgent task whose dependencies are complete.

Represent each task by a unique integer ID and an integer priority. A larger priority means greater urgency. Each dependency is a pair before → after: before must finish before after can start.

We will provide one operation:

| Operation | Result | Missing or invalid case |
| --- | --- | --- |
| SCHEDULE(tasks, dependencies) | A valid execution order | No order exists if there is a dependency cycle |

An empty task list with no dependencies has a valid, empty result. Duplicate task IDs and dependencies that name unknown tasks are invalid input. For equal priorities, choose the smaller task ID first, making the output reproducible.

Pay attention to the word ready here. We can only call a task ready once all of its prerequisites have finished. The task with the highest priority in the input may not be ready at the moment we want to choose the next one.

::: example Three jobs

| ID | Task | Priority | Must wait for |
| --- | --- | --- | --- |
| 1 | Prepare data | 1 | Nothing |
| 2 | Send report | 9 | Task 1 |
| 3 | Clean files | 5 | Nothing |

Look at the initial state. Task 2 is the most urgent, but we can't run it yet. We're choosing between tasks 1 and 3, and of those two, task 3 has the higher priority.

| Step | Ready before choosing | Choose | What changes |
| --- | --- | --- | --- |
| 1 | 1, 3 | 3 | Nothing new becomes ready |
| 2 | 1 | 1 | Task 2 has no prerequisites left |
| 3 | 2 | 2 | All work is complete |

The schedule is 3, 1, 2. That is a valid dependency order, and at each step we chose the highest-priority task we were actually allowed to run.
:::

## B. Let the graph describe what is blocked

A directed graph records dependencies between tasks.

The dependency pairs form a [directed graph](/DSA-Guide/Representing-Connections/). An edge from task $u$ to task $v$ means that completing $u$ helps unlock $v$.

For every task, count how many incoming prerequisite edges it still has. This count is called its in-degree. A task with in-degree zero is ready.

Imagine removing a completed task from the graph. Every outgoing edge from that task disappears, so the in-degree of its dependent tasks decreases by one. If one of those counts reaches zero, a new task becomes ready.

This is the mechanism of Kahn's topological sorting algorithm, introduced in the [graph traversal worked problems](/DSA-Guide/Graphs/Applications/). Ordinary Kahn's algorithm uses a FIFO queue. We will replace that queue with a priority queue.

## C. Let the heap choose among ready tasks

A heap selects the highest-priority ready task.

We do not put every task in the heap. We put only tasks whose remaining in-degree is zero. A high-priority blocked task cannot jump the queue because it is not in that queue yet.

The priority queue stores a pair of priority and ID. The highest priority wins. If priorities are equal, the smaller ID wins. A binary heap handles insertion and removal without sorting the entire ready set after every completion.

We therefore maintain three pieces of information:

- A hash map from task ID to priority.
- An adjacency list and an in-degree count for the dependency graph.
- A priority queue of tasks that are currently ready.

::: rule Scheduling invariant
At the start of each iteration, the heap contains every unprocessed task with zero remaining prerequisites, and contains no blocked or completed task.
:::

~~~pseudocode
FUNCTION SCHEDULE(tasks, dependencies)
    VALIDATE unique task IDs and dependency endpoints
    BUILD outgoing neighbours and remaining in-degree
    ready ← MAX-PRIORITY QUEUE
    FOR EACH task
        IF remaining[task] = 0
            INSERT ready WITH (priority, smallest-ID tie-break)

    order ← EMPTY LIST
    WHILE ready is not empty
        u ← REMOVE HIGHEST PRIORITY READY TASK
        APPEND u TO order
        FOR EACH dependent v of u
            remaining[v] ← remaining[v] - 1
            IF remaining[v] = 0
                INSERT v INTO ready

    IF length(order) ≠ number of tasks
        RETURN CYCLE_DETECTED
    RETURN order
~~~

Notice why we count completed tasks at the end. A directed cycle such as $1 \to 2 \to 1$ leaves both tasks waiting for each other. Neither ever reaches in-degree zero. If the heap becomes empty before every task has run, no valid order exists.

## D. Priorities do not override dependencies

Here is a subtle distinction. This is not a globally optimal schedule by completion time. We have defined a local rule: among all currently ready tasks, run the one with highest priority. That rule is precise and easy to check, but it does not account for how long each task runs or whether completing a modest-priority task would unlock many urgent tasks later.

Suppose tasks 4 and 7 are both ready and both have priority 5. Our tie-breaker runs task 4 first, regardless of which task was listed first in the input. This gives the same result for the same IDs, priorities and dependencies.

Repeated dependency pairs are redundant. The implementations count and process them consistently, though a real application would normally reject or deduplicate such pairs.

## E. Cost and standard libraries

Scheduling cost depends on the number of tasks and dependencies.

Let $n$ be the number of tasks and $m$ the number of supplied dependency pairs. Building the graph takes expected amortised $O(n+m)$ time under the usual hash-table assumptions. Each task enters and leaves the heap once, for $O(n\log(n+1))$ total heap work. Processing all edges takes $O(m)$ time.

The combined bound is expected $O(n+m+n\log(n+1))$ time under those hash-table assumptions and $O(n+m)$ space, counting the graph, maps, heap and returned order. This is distinct from the $O(n+m)$ time of an unprioritised FIFO topological sort.

In C++, the essential containers are `std::unordered_map`, `std::vector` and `std::priority_queue`. In Python, they are `dict`, `list` and `heapq`. Python's `heapq` is a min-heap, so we insert a negative priority to make a larger original priority come out first.

## F. Implementations

Both programs accept a batch of tasks and dependency pairs. They return a list of task IDs or report a cycle. They also reject unknown dependency endpoints and duplicate task IDs. The test cases include a blocked high-priority task, equal priorities, an empty schedule and a cycle.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Schedule ready tasks by priority, respecting dependencies.
struct Ready {
    int priority;
    int id;
};

struct LowerPriority {
    bool operator()(const Ready& a, const Ready& b) const {
        if (a.priority != b.priority) {
            return a.priority < b.priority;
        }
        return a.id > b.id; // Smaller ID wins an equal-priority tie.
    }
};

// Track each task's remaining prerequisite count.
std::optional<std::vector<int>> schedule(const std::vector<std::pair<int, int>>& tasks,
                                         const std::vector<std::pair<int, int>>& dependencies) {
    std::unordered_map<int, int> priority;
    std::unordered_map<int, int> remaining;
    std::unordered_map<int, std::vector<int>> next;

    for (const std::pair<int, int>& task : tasks) {
        int id = task.first;
        int urgency = task.second;
        if (priority.count(id) != 0) {
            throw std::invalid_argument("duplicate task ID");
        }
        priority[id] = urgency;
        remaining[id] = 0;
    }

    for (const std::pair<int, int>& dependency : dependencies) {
        int before = dependency.first;
        int after = dependency.second;
        if (!priority.count(before) || !priority.count(after)) {
            throw std::invalid_argument("unknown dependency endpoint");
        }
        next[before].push_back(after);
        ++remaining[after];
    }

    std::priority_queue<Ready, std::vector<Ready>, LowerPriority> ready;
    for (const std::pair<int, int>& task : tasks) {
        int id = task.first;
        int urgency = task.second;
        if (remaining[id] == 0) {
            ready.push({urgency, id});
        }
    }

    std::vector<int> order;
    // Run the highest-priority task with no remaining dependencies.
    while (!ready.empty()) {
        int id = ready.top().id;
        ready.pop();
        order.push_back(id);

        // Release dependants only after their last prerequisite.
        for (int dependent : next[id]) {
            remaining[dependent]--;
            if (remaining[dependent] == 0) {
                ready.push({priority[dependent], dependent});
            }
        }
    }

    if (order.size() != tasks.size()) {
        return std::nullopt;
    }
    return order;
}
~~~

~~~cpp-test
int main() {
    auto result = schedule({{1, 1}, {2, 9}, {3, 5}}, {{1, 2}});
    assert(result && *result == (std::vector<int>{3, 1, 2}));

    auto ties = schedule({{7, 5}, {4, 5}}, {});
    assert(ties && *ties == (std::vector<int>{4, 7}));

    auto empty = schedule({}, {});
    assert(empty && empty->empty());

    auto cycle = schedule({{1, 4}, {2, 8}}, {{1, 2}, {2, 1}});
    assert(!cycle);

    auto join = schedule({{1, 3}, {2, 2}, {3, 9}}, {{1, 3}, {2, 3}, {1, 3}});
    assert(join && *join == (std::vector<int>{1, 2, 3}));
    assert(!schedule({{1, 5}, {2, 4}}, {{2, 2}}));

    bool rejected = false;
    try {
        schedule({{1, 1}, {1, 2}}, {});
    } catch (const std::invalid_argument&) {
        rejected = true;
    }
    assert(rejected);

    rejected = false;
    try {
        schedule({{1, 1}}, {{1, 99}});
    } catch (const std::invalid_argument&) {
        rejected = true;
    }
    assert(rejected);
}
~~~

### Python

~~~python
import heapq


# Track each task's remaining prerequisite count.
def schedule(tasks, dependencies):
    priority = {}
    remaining = {}
    next_tasks = {}

    for task_id, urgency in tasks:
        if task_id in priority:
            raise ValueError("duplicate task ID")
        priority[task_id] = urgency
        remaining[task_id] = 0
        next_tasks[task_id] = []

    for before, after in dependencies:
        if before not in priority or after not in priority:
            raise ValueError("unknown dependency endpoint")
        next_tasks[before].append(after)
        remaining[after] += 1

    ready = []
    for task_id, urgency in priority.items():
        if remaining[task_id] == 0:
            heapq.heappush(ready, (-urgency, task_id))

    order = []
    # Run the highest-priority task with no remaining dependencies.
    while ready:
        _, task_id = heapq.heappop(ready)
        order.append(task_id)

        # Release dependants only after their last prerequisite.
        for dependent in next_tasks[task_id]:
            remaining[dependent] -= 1
            if remaining[dependent] == 0:
                heapq.heappush(ready, (-priority[dependent], dependent))

    if len(order) != len(tasks):
        return None
    return order
~~~

~~~python-test
assert schedule([(1, 1), (2, 9), (3, 5)], [(1, 2)]) == [3, 1, 2]
assert schedule([(7, 5), (4, 5)], []) == [4, 7]
assert schedule([], []) == []
assert schedule([(1, 4), (2, 8)], [(1, 2), (2, 1)]) is None

assert schedule([(1, 3), (2, 2), (3, 9)], [(1, 3), (2, 3), (1, 3)]) == [1, 2, 3]
assert schedule([(1, 5), (2, 4)], [(2, 2)]) is None

try:
    schedule([(1, 1), (1, 2)], [])
    assert False, "duplicate task ID should fail"
except ValueError:
    pass

try:
    schedule([(1, 1)], [(1, 99)])
    assert False, "unknown dependency should fail"
except ValueError:
    pass
~~~

A scheduler works because it keeps the two rules separate. The graph decides whether a task is allowed to run; the heap decides which allowed task runs next.
