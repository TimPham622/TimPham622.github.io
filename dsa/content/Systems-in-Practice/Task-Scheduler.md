---
title: Task scheduler
order: 3
description: Use a dependency graph, hash maps and a priority queue to select the highest-priority runnable task.
---

In the previous systems, we combined data structures to support operations that would be inefficient using a single structure. Here, we combine a graph with a priority queue to determine the order in which tasks should be completed.

A computer needs to prepare some data, send a report and clean up old files. Sending the report may be the most urgent task, but it cannot be completed until the data has been prepared. Cleaning up the files is independent of both tasks.

Sorting the tasks by priority alone would ignore their dependencies. A topological ordering would respect their dependencies, but would not necessarily prioritise the most urgent tasks.

We want a scheduler that accounts for both.

## A. Defining the scheduling rule

A task is ready when all of its prerequisites have been completed. Our scheduler will always select the highest-priority task among those that are currently ready.

Each task has:

- A unique integer ID.
- An integer priority, where a larger value means greater urgency.
- Zero or more prerequisites that must be completed before it can run.

We represent a dependency as a pair $(u,v)$, meaning task $u$ must be completed before task $v$ can begin.

| Operation | Meaning |
| --- | --- |
| `SCHEDULE(tasks, dependencies)` | Return an execution order that respects dependencies and selects the highest-priority ready task at each step |

If two ready tasks have the same priority, we select the one with the smaller ID. This makes the scheduling order consistent regardless of the order in which the tasks were supplied.

Duplicate task IDs and dependencies involving unknown tasks are invalid inputs. If the dependencies contain a cycle, no valid execution order exists.

::: example Scheduling three tasks

| ID | Task | Priority | Prerequisites |
| --- | --- | ---: | --- |
| 1 | Prepare data | 1 | None |
| 2 | Send report | 9 | Task 1 |
| 3 | Clean files | 5 | None |

Although task 2 has the highest priority, it cannot run until task 1 has been completed.

Initially, only tasks 1 and 3 are ready.

| Step | Ready tasks before selection | Selected task | What changes |
| --- | --- | --- | --- |
| 1 | 1, 3 | 3 | No new tasks become ready |
| 2 | 1 | 1 | Task 2 becomes ready |
| 3 | 2 | 2 | All tasks are complete |

The resulting execution order is `[3, 1, 2]`.

At every step, we select the highest-priority task that is available to us, rather than the highest-priority task in the entire collection.

:::

For this implementation, we assume tasks are completed one at a time. We only calculate their execution order; we do not execute them, measure their duration or run them in parallel.

## B. Managing dependencies

As shown in [Graphs and graph searching](/DSA-Guide/Graphs/), we can use topological sorting to find an ordering that respects the dependencies in a directed acyclic graph (DAG). Our tasks form a directed graph. Each vertex represents a task, and each directed edge represents a dependency.

~~~tikz Task 1 must be completed before task 2, while task 3 is independent
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0) {1};
\node[dsa node] (b) at (3,0) {2};
\node[dsa node,dsa highlight] (c) at (1.5,-1.5) {3};
\draw[dsa arrow] (a)--(b);
\node[dsa index,above=4mm of a] {Ready};
\node[dsa index,above=4mm of b] {Blocked};
\node[dsa index,below=4mm of c] {Ready};
\end{tikzpicture}
~~~

Kahn's algorithm works as follows:

1. Calculate the in-degree of every vertex.
2. Add vertices with an in-degree of zero to a queue.
3. Remove a vertex from the queue and process its outgoing edges.
4. Decrease the in-degree of its neighbours, adding any that reach zero to the queue.

We can interpret these steps in terms of our scheduler.

| Graph terminology | Scheduling terminology |
| --- | --- |
| Vertex | Task |
| Directed edge | Dependency |
| Remaining in-degree | Number of outstanding prerequisite edges |
| Unprocessed vertex with zero remaining in-degree | Ready task |
| Processing a vertex | Completing a task |
| Topological ordering | Valid execution order |

When a task is completed, we decrease the remaining in-degree of every task that depends on it. Once a task's remaining in-degree reaches zero, all of its prerequisites have been completed and it becomes ready.

Kahn's algorithm already gives us the dependency behaviour we need. The only part we need to change is how we choose between multiple ready tasks.

~~~context
{
  "title": "Data-processing workflows",
  "paragraphs": [
    "Apache Airflow represents workflows as directed acyclic graphs of tasks. Dependencies determine when a task can run, and worker processes perform the work. A workflow can also specify retries and other execution conditions, so its dependency graph separates what the tasks do from how those tasks are coordinated."
  ],
  "reference": {
    "label": "Apache Airflow documentation: DAGs",
    "url": "https://airflow.apache.org/docs/apache-airflow/stable/concepts/dags.html"
  }
}
~~~

## C. Choosing the next task

In Kahn's algorithm, we used a FIFO queue to store vertices with no remaining incoming edges. This is sufficient when we only need to find a valid topological ordering.

However, our scheduler has an additional requirement: whenever several tasks are ready, we must select the one with the highest priority.

As described in [Priority queues](/DSA-Guide/Heaps/Priority-Queues/), a priority queue allows us to retrieve an item according to its priority rather than its arrival order. We can therefore replace the FIFO queue in Kahn's algorithm with a priority queue.

| Data structure | Purpose |
| --- | --- |
| Hash map | Retrieve a task's priority using its ID |
| Adjacency list | Find the tasks that depend on a completed task |
| Hash map of remaining in-degrees | Track outstanding prerequisites |
| Priority queue | Select the highest-priority ready task |

The priority queue contains only ready tasks. A blocked task is added as soon as its last prerequisite has been completed.

::: rule Scheduling invariant
At the start of each iteration, the priority queue contains every uncompleted task with zero remaining in-degree. It contains no blocked or completed tasks.
:::

~~~pseudocode
FUNCTION SCHEDULE(tasks, dependencies)
    VALIDATE unique task IDs and dependency endpoints

    BUILD adjacency list
    CALCULATE remaining in-degree of each task

    ready ← CREATE_PRIORITY_QUEUE()

    FOR EACH task
        IF remaining[task] = 0
            ready.INSERT(task)

    order ← []

    WHILE NOT ready.EMPTY()
        u ← ready.REMOVE_HIGHEST_PRIORITY()
        APPEND u TO order

        FOR EACH v IN adj[u]
            remaining[v] ← remaining[v] - 1

            IF remaining[v] = 0
                ready.INSERT(v)

    IF LENGTH(order) ≠ LENGTH(tasks)
        RETURN CYCLE_DETECTED

    RETURN order
~~~

The priority queue compares tasks by priority first, then by ID when their priorities are equal. Unlike sorting the tasks by priority at the beginning, this approach allows the available tasks to change as we progress through the schedule.

For example, suppose task 1 from our earlier example has priority 6 instead of 1. We would select task 1 before task 3. Completing task 1 makes task 2 ready, and its priority of 9 means it is selected next. The resulting order becomes `[1, 2, 3]`.

### Detecting dependency cycles

The same cycle detection property from Kahn's algorithm still applies.

Suppose task 1 depends on task 2, while task 2 also depends on task 1.

~~~tikz Two tasks waiting for each other
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {1};
\node[dsa node] (b) at (2.5,0) {2};
\draw[dsa arrow] (a) to[bend left=30] (b);
\draw[dsa arrow] (b) to[bend left=30] (a);
\node[dsa index,below=7mm of a] {Blocked};
\node[dsa index,below=7mm of b] {Blocked};
\end{tikzpicture}
~~~

Neither task can become ready because each is waiting for the other.

If the priority queue becomes empty before every task has been completed, the dependency graph contains a cycle and no valid execution order exists. This remains true even if some independent tasks were successfully completed before the scheduler became blocked. An empty task collection, however, has a valid empty execution order.

## D. What does the scheduler optimise?

As shown in [Greedy algorithms](/DSA-Guide/Greedy-Algorithms/), choosing the best available option at each step does not necessarily produce the best overall solution.

Our scheduler makes a greedy choice by selecting the highest-priority ready task. However, we have defined this behaviour as a scheduling rule rather than an optimisation problem.

Return to the original example. Task 1 has a lower priority than task 3, but completing task 1 would allow the urgent report to be sent sooner.

Our scheduler does not account for this. It only compares the priorities of tasks that are currently ready.

A more advanced scheduler might consider:

- How long each task takes to complete.
- The deadlines associated with each task.
- Which tasks would become available after completing a prerequisite.
- Whether multiple tasks can run simultaneously.

These requirements would change the scheduling problem itself and could require different algorithms.

For our implementation, we only need to produce a valid dependency order that follows the specified priority rule.

## E. Time and space complexity

Let $n$ be the number of tasks and $m$ the number of supplied dependency pairs.

We can analyse the scheduler using the complexities of the data structures we have already studied.

| Operation | Number of operations | Total time |
| --- | --- | --- |
| Build the graph and initialise task information | $O(n+m)$ | Expected amortised $O(n+m)$ |
| Insert tasks into the priority queue | At most $n$ | $O(n\log(n+1))$ |
| Remove tasks from the priority queue | At most $n$ | $O(n\log(n+1))$ |
| Process dependency edges | At most $m$ | Expected $O(m)$ |

Each task can enter the priority queue at most once, when its remaining in-degree reaches zero. Each task can also be removed at most once.

Under the usual hash table assumptions, this gives an expected amortised time complexity of

$$
O(m+n\log(n+1)).
$$

The space complexity is $O(n+m)$, including the graph, task information, priority queue and returned execution order.

Repeated dependency pairs are redundant, but our implementation handles them consistently: every supplied pair contributes to the initial in-degree and is processed when its source task is completed.

Ordinary Kahn's algorithm uses a FIFO queue and takes $O(n+m)$ time.

| Approach | Time complexity | Selection rule |
| --- | --- | --- |
| Kahn's algorithm with a FIFO queue | $O(n+m)$ | Earliest discovered ready task |
| Kahn's algorithm with a binary heap | Expected amortised $O(m+n\log(n+1))$ | Highest-priority ready task |

The additional heap operations cost more, but they allow us to satisfy a stronger scheduling requirement.

<!-- dsa-anchor: standard-library-containers -->

We can implement the scheduler using containers already provided by C++ and Python.

| Purpose | C++17 | Python |
| --- | --- | --- |
| Task information | `std::unordered_map` | `dict` |
| Adjacency lists | `std::vector` | `list` |
| Priority queue | `std::priority_queue` | `heapq` |

Python's `heapq` is a min-heap. We can store each task as a pair `(-priority, id)` so that a larger priority is selected first. When priorities are equal, the smaller ID is selected.

## F. Implementations

The implementations follow the same process as our modified version of Kahn's algorithm. We first construct the dependency graph, initialise the remaining in-degrees and add all initially ready tasks to the priority queue.

In C++, we define a comparison function to establish the priority and ID ordering. In Python, we achieve the same ordering using tuples of the form `(-priority, id)`.

Both implementations return the execution order when a valid schedule exists. C++ returns `std::nullopt` and Python returns `None` when a dependency cycle prevents all tasks from being completed. Invalid task IDs or dependency endpoints raise an exception.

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
