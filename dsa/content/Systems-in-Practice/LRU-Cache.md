---
title: LRU cache
order: 1
description: Combine a hash map and a doubly linked list to keep recently used entries.
---

An LRU cache evicts the least recently used entry when it runs out of room.

Imagine a small cache with room for two web pages. You open page A and then page B. Next you return to A. Now page C arrives and there is no space left. Which page should go?

If we always remove the oldest *inserted* page, we would remove A. But you just used A. Page B is the one you have gone longest without using. That is the idea behind **least recently used**, or **LRU**, eviction.

We'll build a cache with integer keys and values. I'll limit the number of entries rather than the number of bytes, and leave out expiry times and persistent storage. What we need to work out is how to find a key and update its recency without going through the other entries.

## A. Behaviour before storage

Cache reads and writes update the order of use.

We need only two operations:

| Operation | Result | Effect on recency |
| --- | --- | --- |
| GET(key) | Stored value or missing | A successful read makes the entry most recent |
| PUT(key, value) | Store or replace a value | The inserted or updated entry becomes most recent |

When PUT introduces a new key into a full cache, remove the **least recently used** entry first or immediately after inserting the new entry. A failed GET does not change the ordering. Updating an existing key must not create a duplicate.

The C++ version reports a missing value using an optional result. The Python version returns `None`. We store integers, so `None` cannot be mistaken for a valid cached value.

::: example Three pages

Read the order below from **least recent** on the left to **most recent** on the right.

| Operation | Cache order | Explanation |
| --- | --- | --- |
| PUT(A, 10) | A | A is the only entry |
| PUT(B, 20) | A, B | B was used last |
| GET(A) | B, A | Reading A moves it to the right |
| PUT(C, 30) | A, C | B was the least recent, so B goes |
| GET(B) | A, C | A miss changes nothing |
| PUT(A, 11) | C, A | The value changes; no extra A appears |

Notice that recency measures **use**, not insertion time. We also need a clear rule for an empty cache and a capacity of zero: every GET misses, and PUT stores nothing.
:::

## B. Why one data structure is insufficient

A hash map finds entries; a linked list tracks recency.

I'd start with a hash map. Recall from [Hash tables](/DSA-Guide/Hash-Tables/) that we can find a key in expected constant time. That doesn't tell us which entry was used longest ago, though. We could give each entry a timestamp and search for the oldest one whenever we're out of space, but that costs $O(n)$ time for $n$ stored entries.

Now try a list ordered from least recent to most recent. Eviction is easy: remove the first entry. If we already have a reference to some node, we can move it to the end quickly. But finding a particular key by walking the list can still take $O(n)$ time.

So let each structure handle the part it does well:

- The **hash map** associates each key with its actual list node.
- The **doubly linked list** keeps the recency order. Its front is least recent; its back is most recent.

The map does not point to a copy of the entry. It points to the *same node* that is in the list. When that node moves, the map reference remains valid.

## C. The two links we must maintain

The map and linked list must refer to the same entries.

Each list node stores its key, value, previous node and next node. We will place two permanent, empty sentinel nodes at the ends, called **head** and **tail**. Real entries always sit between them.

Why include these apparently empty nodes? When the cache has no entries, head connects directly to tail. Inserting or removing the first or last real entry then uses exactly the same pointer changes as inserting or removing a middle entry. We do not need a different algorithm for every boundary.

For a node $x$, unlinking it connects its predecessor directly to its successor. Appending it connects it immediately before tail. Both operations change a fixed number of links. The map can then find $x$ without a list traversal.

~~~pseudocode
PROCEDURE UNLINK(x)
    x.prev.next ← x.next
    x.next.prev ← x.prev

PROCEDURE APPEND_MOST_RECENT(x)
    x.prev ← tail.prev
    x.next ← tail
    tail.prev.next ← x
    tail.prev ← x
~~~

::: rule Recency invariant
Every stored key appears **once** in the map and **once** in the linked list. The map points to that list node. From head to tail, real nodes run from least recently used to most recently used.
:::

## D. Put the operations together

Now work through GET. The map tells us whether the key exists. On a hit, unlink the known node and append that same node at the most-recent end. The value comes back to the caller.

PUT has two branches. If the key is already stored, change its value and move it to the end. Otherwise, insert a new node and add the map entry. If we have exceeded capacity, remove the first real node and erase that node's key from the map.

~~~pseudocode
FUNCTION GET(key)
    IF key not in nodes
        RETURN MISSING
    x ← nodes[key]
    UNLINK(x)
    APPEND_MOST_RECENT(x)
    RETURN x.value

PROCEDURE PUT(key, value)
    IF capacity = 0
        RETURN
    IF key in nodes
        x ← nodes[key]
        x.value ← value
        UNLINK(x)
        APPEND_MOST_RECENT(x)
        RETURN

    x ← NEW NODE(key, value)
    APPEND_MOST_RECENT(x)
    nodes[key] ← x

    IF number of stored keys > capacity
        oldest ← head.next
        UNLINK(oldest)
        REMOVE nodes[oldest.key]
        DESTROY oldest
~~~

The eviction order matters: we must erase the map entry for the evicted key. Otherwise, a later GET would find a pointer to an entry that is no longer part of the cache. In C++, that could be a dangling pointer.

## E. Cost and standard libraries

A map and doubly linked list allow expected constant-time cache operations.

Let $n$ be the number of stored entries and $k$ the capacity. A hash-map lookup is **expected** $O(1)$ under normal hashing assumptions. Unlinking and appending a known node each take $O(1)$. Consequently, GET takes expected $O(1)$ time and PUT takes expected amortised $O(1)$ time: an occasional hash-table resize can make one insertion slower, but its cost is spread across insertions. An individual hash lookup can still be worse in an adverse collision case.

The cache stores at most $k$ entries, so its entry storage is $O(k)$. That includes the nodes and map, but not the values' external storage.

C++ has `std::unordered_map` and `std::list`; Python has dictionaries and `collections.OrderedDict`. `OrderedDict` can implement LRU briefly, but here we will build the linked list ourselves so that we can see why the two structures fit together.

## F. Implementations

These are complete programs. Each uses the same sentinel-node algorithm and tests a cache hit, eviction, a missing key, an updated key and zero capacity. C++ owns and deletes its allocated nodes; copying the cache is disabled to avoid accidentally sharing them.

### C++17

~~~cpp
#include <cassert>
#include <cstddef>
#include <optional>
#include <unordered_map>

// Combine key lookup with a list ordered by recency.
class LRUCache {
    struct Node {
        int key;
        int value;
        Node* prev = nullptr;
        Node* next = nullptr;
    };

    std::size_t capacity;
    Node head{0, 0};
    Node tail{0, 0};
    std::unordered_map<int, Node*> nodes;

    // Detach a node without losing its neighbours.
    void unlink(Node* x) {
        x->prev->next = x->next;
        x->next->prev = x->prev;
    }

    // Place the most recently used node at the tail.
    void append(Node* x) {
        x->prev = tail.prev;
        x->next = &tail;
        tail.prev->next = x;
        tail.prev = x;
    }

public:
    explicit LRUCache(std::size_t limit) : capacity(limit) {
        head.next = &tail;
        tail.prev = &head;
    }

    LRUCache(const LRUCache&) = delete;
    LRUCache& operator=(const LRUCache&) = delete;

    ~LRUCache() {
        Node* x = head.next;
        while (x != &tail) {
            Node* next = x->next;
            delete x;
            x = next;
        }
    }

    // Move a hit to the most recent position.
    std::optional<int> get(int key) {
        auto it = nodes.find(key);
        if (it == nodes.end()) return std::nullopt;
        Node* x = it->second;
        unlink(x);
        append(x);
        return x->value;
    }

    // Update recency and evict the least recent entry.
    void put(int key, int value) {
        if (capacity == 0) return;
        auto it = nodes.find(key);
        if (it != nodes.end()) {
            Node* x = it->second;
            x->value = value;
            unlink(x);
            append(x);
            return;
        }

        Node* x = new Node{key, value};
        append(x);
        nodes[key] = x;

        if (nodes.size() > capacity) {
            Node* oldest = head.next;
            unlink(oldest);
            nodes.erase(oldest->key);
            delete oldest;
        }
    }
};

int main() {
    LRUCache cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    assert(cache.get(1) == 10);
    cache.put(3, 30);
    assert(!cache.get(2));
    assert(cache.get(3) == 30);
    cache.put(1, 11);
    assert(cache.get(1) == 11);
    cache.put(4, 40);
    assert(!cache.get(3));
    assert(cache.get(4) == 40);

    // A miss must not change which entry is evicted next.
    LRUCache misses(2);
    misses.put(0, 0);
    misses.put(1, -1);
    assert(!misses.get(99));
    misses.put(2, 2);
    assert(!misses.get(0));
    assert(misses.get(1) == -1);

    LRUCache single(1);
    single.put(0, 0);
    assert(single.get(0) == 0);
    single.put(0, -1);
    assert(single.get(0) == -1);
    single.put(1, 1);
    assert(!single.get(0));
    assert(single.get(1) == 1);

    LRUCache empty(0);
    empty.put(5, 50);
    assert(!empty.get(5));
}
~~~

### Python

~~~python
# Combine key lookup with a list ordered by recency.
class Node:
    def __init__(self, key=0, value=0):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None


class LRUCache:
    def __init__(self, capacity):
        if capacity < 0:
            raise ValueError("capacity must be non-negative")
        self.capacity = capacity
        self.nodes = {}
        self.head = Node()
        self.tail = Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    # Detach a node without losing its neighbours.
    def _unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    # Place the most recently used node at the tail.
    def _append(self, node):
        node.prev = self.tail.prev
        node.next = self.tail
        self.tail.prev.next = node
        self.tail.prev = node

    # Move a hit to the most recent position.
    def get(self, key):
        node = self.nodes.get(key)
        if node is None:
            return None
        self._unlink(node)
        self._append(node)
        return node.value

    # Update recency and evict the least recent entry.
    def put(self, key, value):
        if self.capacity == 0:
            return
        if key in self.nodes:
            node = self.nodes[key]
            node.value = value
            self._unlink(node)
            self._append(node)
            return

        node = Node(key, value)
        self._append(node)
        self.nodes[key] = node

        if len(self.nodes) > self.capacity:
            oldest = self.head.next
            self._unlink(oldest)
            del self.nodes[oldest.key]


cache = LRUCache(2)
cache.put(1, 10)
cache.put(2, 20)
assert cache.get(1) == 10
cache.put(3, 30)
assert cache.get(2) is None
assert cache.get(3) == 30
cache.put(1, 11)
assert cache.get(1) == 11
cache.put(4, 40)
assert cache.get(3) is None
assert cache.get(4) == 40

# A miss must not change which entry is evicted next.
misses = LRUCache(2)
misses.put(0, 0)
misses.put(1, -1)
assert misses.get(99) is None
misses.put(2, 2)
assert misses.get(0) is None
assert misses.get(1) == -1

single = LRUCache(1)
single.put(0, 0)
assert single.get(0) == 0
single.put(0, -1)
assert single.get(0) == -1
single.put(1, 1)
assert single.get(0) is None
assert single.get(1) == 1

empty = LRUCache(0)
empty.put(5, 50)
assert empty.get(5) is None
~~~

The essential idea is not the syntax of either language. It is this: **find the entry by key, move that exact entry to the most-recent end, and always remove the oldest entry from both structures together**.
