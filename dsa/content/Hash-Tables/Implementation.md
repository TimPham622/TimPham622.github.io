---
title: Implementing hash tables
order: 30
description: Use the standard library API, then implement integer-key maps with separate chaining and linear probing.
---

Separate chaining and linear probing are two ways of resolving collisions in a hash map. Both implementations provide the same operations, despite organising their entries differently. The lesson also covers the standard library maps and sets that we normally use when solving problems.
## A. What our map must do

Both implementations store integer keys and integer values and provide the same operations.

| Operation | Behaviour |
| --- | --- |
| `put(key, value)` | Insert a new key or update its existing value |
| `get(key)` | Return the associated value, or indicate that the key is absent |
| `contains(key)` | Check whether a key exists |
| `remove(key)` | Remove a key and report whether it existed |
| `size()` | Return the number of stored keys |

A missing key returns `std::nullopt` in C++ and `None` in Python. We cannot use zero to represent a missing value because zero is itself a valid stored value. We use the modulo hash function. This makes the implementations easier to follow, although certain patterns of keys can produce many collisions.

<!-- dsa-anchor: checking-behaviour-before-writing-code -->

Consider how the map should behave when keys collide, an existing value changes, or a key is removed.

~~~pseudocode
table ← CREATE()
table.PUT(4, 31)
table.PUT(12, 42)
table.PUT(20, 17)
table.PUT(12, 0)
ASSERT table.SIZE() = 3
ASSERT table.GET(12) = 0
ASSERT table.REMOVE(4) = true
ASSERT table.GET(20) = 17
ASSERT table.REMOVE(4) = false
ASSERT table.CONTAINS(4) = false
~~~

The keys 4, 12 and 20 collide under the initial capacities used by our implementations. Updating key 12 must leave the size unchanged. Removing key 4 must not prevent us from finding key 20. `ASSERT` checks that a condition is true. If the condition is false, the test fails.

## B. Standard library API at a glance
Although we will implement our own hash maps to understand how they work, we would normally use the containers provided by the language's standard library.

C++ provides `unordered_map` and `unordered_set`, while Python provides `dict` and `set`. These containers already handle collisions, resizing and the underlying storage for us. The following tables show how to perform common map and set operations in both languages.

| Map operation | C++ `unordered_map` | Python `dict` |
| --- | --- | --- |
| Create | `unordered_map<K,V> m;` | `m = {}` |
| Insert or update | `m[k] = v;` | `m[k] = v` |
| Test membership | `m.find(k) != m.end()` | `k in m` |
| Read known key | `m.at(k)` | `m[k]` |
| Read with default | find, then choose default | `m.get(k, default)` |
| Remove if present | `m.erase(k)` | `m.pop(k, default)` |
| Size | `m.size()` | `len(m)` |
| Visit pairs | `for (const auto& [k,v] : m)` | `for k,v in m.items():` |

| Set operation | C++ `unordered_set` | Python `set` |
| --- | --- | --- |
| Create | `unordered_set<K> s;` | `s = set()` |
| Add | `s.insert(k)` | `s.add(k)` |
| Membership | `s.count(k) != 0` | `k in s` |
| Remove if present | `s.erase(k)` | `s.discard(k)` |
| Size | `s.size()` | `len(s)` |
| Visit keys | `for (const auto& k : s)` | `for k in s:` |

::: note Ordering
C++ `unordered_map` and `unordered_set` have no guaranteed sorted or insertion iteration order. Python `dict` preserves insertion order, while set does not promise an iteration order. `None` of these hash containers automatically sorts keys.
:::

Python keys must be hashable; for example, integers, strings and tuples of hashable elements are allowed, while ordinary lists are not. In C++, the selected key hash and equality functions must agree on equal keys. C++ `std::map` is a different, ordered associative container, and is entirely differnet to `std::unordered_map`. 

For example, a C++ `map` may list numeric keys in increasing order. An `unordered_map` does not promise that order. A Python `dict` remembers the order in which keys were added, but that is not the same as sorting them. If a problem asks only whether a key exists, the order is often irrelevant. Reference: [C++ unordered_map](https://en.cppreference.com/w/cpp/container/unordered_map), [C++ unordered_set](https://en.cppreference.com/w/cpp/container/unordered_set), [Python dictionary and set documentation](https://docs.python.org/3/library/stdtypes.html).

~~~context
{
  "title": "Why a string hash can change",
  "paragraphs": [
    "By default, Python adds an unpredictable salt to the hashes of strings and bytes. The hash of a given string is stable during one interpreter process but need not match its hash in a different process. This makes deliberately constructing many colliding keys more difficult; it is also a reason not to use Python’s ordinary hash values as permanent identifiers."
  ],
  "reference": {
    "label": "Python data model: __hash__",
    "url": "https://docs.python.org/3/reference/datamodel.html#object.__hash__"
  }
}
~~~

<!-- dsa-anchor: c-c-implementations -->

## C. Standard library examples

<!-- dsa-anchor: using-the-standard-library -->

C++17

Standard library containers let us use hash maps without managing buckets, probe sequences or resizing ourselves.

The following example demonstrates the common operations available in `unordered_map` and `unordered_set`.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    unordered_map<int, string> lockers;

    // Insert and update a key.
    lockers[12] = "A31";
    lockers[12] = "A50";

    // Check whether a key exists.
    auto it = lockers.find(12);
~~~

~~~cpp-test
    assert(it != lockers.end());
    assert(it->second == "A50");
    assert(lockers.find(19) == lockers.end());
    assert(lockers.size() == 1);
~~~

~~~cpp-continue
    // Visit each key-value pair.
    for (const auto& [key, value] : lockers) {
        cout << key << ": " << value << '\n';
    }

    lockers.erase(12);

    unordered_set<int> seen;

    // Adding an existing element does not create a duplicate.
    seen.insert(12);
    seen.insert(12);
~~~

~~~cpp-test
    assert(lockers.empty());
    assert(seen.size() == 1);
    assert(seen.count(12) != 0);
~~~

~~~cpp-continue
    seen.erase(12);
~~~

~~~cpp-test
    assert(seen.empty());
~~~

~~~cpp-continue
}
~~~

The standard library containers provide the map and set operations directly. When solving a problem, we can concentrate on what information needs to be stored rather than how the hash table manages that information.

<!-- dsa-anchor: using-the-standard-library-2 -->

Python

Python provides dictionaries and sets, so we do not normally need to implement the underlying hash table ourselves.

The following example performs the same operations as our C++ standard library example.

~~~python
lockers = {}

# Insert and update a key.
lockers[12] = "A31"
lockers[12] = "A50"
~~~

~~~python-test
assert lockers.get(12) == "A50"
assert 19 not in lockers
assert lockers.get(19, "missing") == "missing"
assert len(lockers) == 1
~~~

~~~python-continue
# Visit each key-value pair.
for key, value in lockers.items():
    print(key, value)

lockers.pop(12, None)

seen = set()

# Adding an existing element does not create a duplicate.
seen.add(12)
seen.add(12)
~~~

~~~python-test
assert not lockers
assert len(seen) == 1
assert 12 in seen
~~~

~~~python-continue
seen.discard(12)
~~~

~~~python-test
assert not seen
~~~


We have now seen how the same map ADT can be implemented using different collision resolution strategies. Although their underlying storage differs, both implementations provide the same behaviour to the rest of the program.

When solving problems, we normally use the standard library implementations.

<!-- dsa-anchor: d-python-implementations -->

## D. Implementations

### C++17

#### Separate chaining

Separate chaining stores entries with the same home index in a shared bucket. We can represent each bucket using a `vector` of key-value pairs, and the table itself using a `vector` of these buckets.
| Field or method | Purpose |
| --- | --- |
| `Entry` | Represents a key-value pair |
| `buckets` | Stores the array of buckets |
| `n` | Counts the number of stored keys |
| `home(key, m)` | Calculates the home index for a given capacity |
| `grow()` | Doubles the number of buckets and redistributes existing entries |

Since C++ can produce a negative remainder for negative keys, the `home` method adjusts the result to ensure that it is a valid array index. When we increase the capacity, we insert each existing entry directly into its new bucket. We do not need to check for duplicate keys during this process because the existing map already contains distinct keys.


~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Store colliding keys together in buckets.
class ChainedMap {
    using Entry = std::pair<int, int>;
    std::vector<std::vector<Entry>> buckets = std::vector<std::vector<Entry>>(4);
    std::size_t n = 0;

    static std::size_t home(int key, std::size_t m) {
        // Avoid overflow even for INT_MIN.
        long long r = static_cast<long long>(key) % static_cast<long long>(m);
        return static_cast<std::size_t>(r < 0 ? r + static_cast<long long>(m) : r);
    }

    // Rehash entries when the bucket count increases.
    void grow() {
        std::vector<std::vector<Entry>> fresh(buckets.size() * 2);
        for (const std::vector<Entry>& bucket : buckets) {
            for (const Entry& e : bucket) {
                fresh[home(e.first, fresh.size())].push_back(e);
            }
        }
        buckets.swap(fresh);
    }

public:
    std::size_t size() const {
        return n;
    }

    // Search only the bucket or probe sequence for this key.
    std::optional<int> get(int key) const {
        for (const Entry& e : buckets[home(key, buckets.size())]) {
            if (e.first == key) {
                return e.second;
            }
        }
        return std::nullopt;
    }

    bool contains(int key) const {
        return get(key).has_value();
    }

    // Replace an existing value without increasing size.
    void put(int key, int value) {
        for (Entry& e : buckets[home(key, buckets.size())]) {
            if (e.first == key) {
                e.second = value;
                return;
            }
        }
        if (n == buckets.size()) {
            grow();
        }
        buckets[home(key, buckets.size())].emplace_back(key, value);
        ++n;
    }

    // Remove the matching key without breaking lookup.
    bool remove(int key) {
        std::vector<Entry>& b = buckets[home(key, buckets.size())];
        for (std::size_t j = 0; j < b.size(); ++j) {
            if (b[j].first == key) {
                b[j] = b.back();
                b.pop_back();
                --n;
                return true;
            }
        }
        return false;
    }
};
~~~

#### Linear probing

Unlike separate chaining, linear probing stores at most one entry in each array position. Each slot therefore needs to record whether it is `EMPTY`, `LIVE` or `DELETED`. We distinguish the number of live entries from the number of positions that have been used. We need both counts to determine when the table should be rebuilt.

| Field or method | Purpose |
| --- | --- |
| `Slot` | Stores a slot's state, key and value |
| `slots` | Stores the array of slots |
| `n` | Counts live entries |
| `used` | Counts live entries and tombstones |
| `home(key, m)` | Calculates the home index |
| `locate(key)` | Finds an existing key or an available insertion position |
| `insert_at(i, key, value)` | Inserts an entry and updates the counters |
| `rebuild(capacity)` | Reinserts live entries into a fresh table |

The `locate` method returns a pair containing a boolean and an index. If the boolean is true, the index identifies the existing key. Otherwise, it identifies an available insertion position. Our rebuilding policy ensures that at most half the slots are used, so an empty slot is always available. When inserting into an empty slot, both `n` and `used` increase. When reusing a tombstone, only `n` increases because that position has already been used. Deletion decreases `n` but leaves `used` unchanged.


~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Probe consecutive slots until finding a key or empty slot.
class ProbingMap {
    enum State { EMPTY, LIVE, DELETED };

    struct Slot {
        State state = EMPTY;
        int key = 0;
        int value = 0;
    };

    std::vector<Slot> slots = std::vector<Slot>(8);
    std::size_t n = 0;    // Live entries
    std::size_t used = 0; // Live entries plus tombstones

    static std::size_t home(int key, std::size_t m) {
        long long r = static_cast<long long>(key) % static_cast<long long>(m);
        return static_cast<std::size_t>(r < 0 ? r + static_cast<long long>(m) : r);
    }

    // Returns (found, index). The table always has EMPTY slots.
    std::pair<bool, std::size_t> locate(int key) const {
        std::size_t m = slots.size();
        std::size_t first_deleted = m;
        std::size_t start = home(key, m);

        for (std::size_t t = 0; t < m; ++t) {
            std::size_t i = (start + t) % m;
            const Slot& s = slots[i];
            if (s.state == LIVE && s.key == key) {
                return {true, i};
            }
            if (s.state == DELETED && first_deleted == m) {
                first_deleted = i;
            }
            if (s.state == EMPTY) {
                return {false, first_deleted == m ? i : first_deleted};
            }
        }
        return {false, first_deleted};
    }

    // Distinguish live entries from previously used slots.
    void insert_at(std::size_t i, int key, int value) {
        if (slots[i].state == EMPTY) {
            ++used;
        }
        slots[i] = {LIVE, key, value};
        ++n;
    }

    // Reinsert live entries and discard tombstones.
    void rebuild(std::size_t capacity) {
        std::vector<Slot> old;
        old.swap(slots);
        slots = std::vector<Slot>(capacity);
        n = used = 0;
        for (const Slot& s : old) {
            if (s.state == LIVE) {
                insert_at(locate(s.key).second, s.key, s.value);
            }
        }
    }

public:
    std::size_t size() const {
        return n;
    }

    // Search only the bucket or probe sequence for this key.
    std::optional<int> get(int key) const {
        std::pair<bool, std::size_t> result = locate(key);
        bool found = result.first;
        std::size_t i = result.second;
        if (found) {
            return slots[i].value;
        }
        return std::nullopt;
    }

    bool contains(int key) const {
        return get(key).has_value();
    }

    // Replace an existing value without increasing size.
    void put(int key, int value) {
        std::pair<bool, std::size_t> result = locate(key);
        bool found = result.first;
        std::size_t i = result.second;
        if (found) {
            slots[i].value = value;
            return;
        }

        std::size_t m = slots.size();
        if (slots[i].state == EMPTY && used >= m / 2) {
            if (n + 1 <= m / 4) {
                rebuild(m);
            } else {
                rebuild(m * 2);
            }
            i = locate(key).second;
        }
        insert_at(i, key, value);
    }

    // Remove the matching key without breaking lookup.
    bool remove(int key) {
        std::pair<bool, std::size_t> result = locate(key);
        bool found = result.first;
        std::size_t i = result.second;
        if (!found) {
            return false;
        }
        slots[i].state = DELETED;
        --n;
        return true;
    }
};
~~~

### Python

The Python implementations follow the same designs as the C++ implementations, using lists and tuples to represent the underlying storage.

#### Separate chaining

We represent each entry as a tuple containing a key and its associated value. Each bucket is a list of these tuples, and the hash table itself is a list of buckets.

| Field or method | Purpose |
| --- | --- |
| `buckets` | Stores the list of buckets |
| `n` | Counts the number of stored keys |
| `_home(key)` | Calculates the home index |
| `_grow()` | Doubles the capacity and redistributes existing entries |

Unlike C++, Python's modulo operation produces a nonnegative remainder when the divisor is positive. We can therefore calculate the home index directly using `%`, even for negative keys. When creating the table, each bucket must be an independent list. The list comprehension `[[] for _ in range(4)]` creates four separate lists. Using `[[]] * 4` instead would create four references to the same list. Adding an entry to one bucket would then affect every bucket.

~~~python
class ChainedMap:
    def __init__(self):
        self.buckets = [[] for _ in range(4)]
        self.n = 0

    def size(self):
        return self.n

    def _home(self, key):
        return key % len(self.buckets)

    # Double the capacity and redistribute existing entries.
    def _grow(self):
        old = self.buckets
        self.buckets = [[] for _ in range(2 * len(old))]

        for bucket in old:
            for key, value in bucket:
                self.buckets[self._home(key)].append((key, value))

    # Search only the bucket associated with the key.
    def get(self, key):
        bucket = self.buckets[self._home(key)]

        for k, value in bucket:
            if k == key:
                return value

        return None

    def contains(self, key):
        return self.get(key) is not None

    # Update an existing entry or insert a new one.
    def put(self, key, value):
        bucket = self.buckets[self._home(key)]

        for j in range(len(bucket)):
            if bucket[j][0] == key:
                bucket[j] = (key, value)
                return

        if self.n == len(self.buckets):
            self._grow()

        self.buckets[self._home(key)].append((key, value))
        self.n += 1

    # Replace the removed entry with the final entry.
    def remove(self, key):
        bucket = self.buckets[self._home(key)]

        for j in range(len(bucket)):
            if bucket[j][0] == key:
                bucket[j] = bucket[-1]
                bucket.pop()
                self.n -= 1
                return True

        return False


# Create an empty map.
m = ChainedMap()
~~~

~~~python-test
assert m.size() == 0
assert m.get(4) is None
assert not m.contains(4)
~~~

~~~python-continue
# Insert three keys with the same home index.
m.put(4, 31)
m.put(12, 42)
m.put(20, 17)
~~~

~~~python-test
assert m.size() == 3
assert m.get(4) == 31
assert m.get(12) == 42
assert m.get(20) == 17
~~~

~~~python-continue
# Update an existing key.
m.put(12, 0)
~~~

~~~python-test
assert m.size() == 3
assert m.get(12) == 0
assert m.contains(12)
~~~

~~~python-continue
# Remove a key that shares a bucket with other keys.
removed = m.remove(4)
~~~

~~~python-test
assert removed
assert m.size() == 2
assert m.get(4) is None
assert not m.contains(4)
assert m.get(12) == 0
assert m.get(20) == 17
assert not m.remove(4)
~~~

~~~python-continue
# Insert a negative key.
m.put(-1, 50)
~~~

~~~python-test
assert m.get(-1) == 50
assert m.contains(-1)
~~~

~~~python-continue
# Insert enough entries to trigger resizing.
old_capacity = len(m.buckets)

for i in range(100, 200):
    m.put(i, i)
~~~

~~~python-test
assert len(m.buckets) > old_capacity

for i in range(100, 200):
    assert m.get(i) == i

assert m.get(-1) == 50
assert m.get(12) == 0
assert m.get(20) == 17
assert m.get(4) is None
~~~

`put` calculates the home index again before appending a new entry. If `_grow` has changed the capacity, the key may belong to a different bucket. During `_grow`, we append existing entries directly to their new buckets rather than calling `put`. These keys are already distinct, and redistributing them does not change the number of stored entries.

The tests check that collisions do not prevent us from retrieving individual keys, updating an existing value does not increase the size, and entries remain accessible after deletion and resizing.
#### Linear probing

Two unique objects distinguish the empty and deleted states from a live tuple. Python's modulo with a positive divisor already returns a nonnegative remainder.


~~~python
# Probe consecutive slots until finding a key or empty slot.
class ProbingMap:
    EMPTY = object()
    DELETED = object()

    def __init__(self):
        self.slots = [self.EMPTY] * 8
        self.n = 0
        self.used = 0

    def size(self):
        return self.n

    # Remember the first reusable tombstone while probing.
    def _locate(self, key):
        m = len(self.slots)
        first_deleted = None
        for t in range(m):
            i = (key % m + t) % m
            s = self.slots[i]
            if s is self.EMPTY:
                if first_deleted is None:
                    return False, i
                return False, first_deleted
            if s is self.DELETED:
                if first_deleted is None:
                    first_deleted = i
            elif s[0] == key:
                return True, i
        return False, first_deleted

    # Distinguish live entries from previously used slots.
    def _insert_at(self, i, key, value):
        if self.slots[i] is self.EMPTY:
            self.used += 1
        self.slots[i] = (key, value)
        self.n += 1

    # Reinsert live entries and discard tombstones.
    def _rebuild(self, capacity):
        old = self.slots
        self.slots = [self.EMPTY] * capacity
        self.n = self.used = 0
        for s in old:
            if s is not self.EMPTY and s is not self.DELETED:
                _, i = self._locate(s[0])
                self._insert_at(i, s[0], s[1])

    # Search only the bucket or probe sequence for this key.
    def get(self, key):
        found, i = self._locate(key)
        if found:
            return self.slots[i][1]
        return None

    def contains(self, key):
        return self.get(key) is not None

    # Replace an existing value without increasing size.
    def put(self, key, value):
        found, i = self._locate(key)
        if found:
            self.slots[i] = (key, value)
            return
        m = len(self.slots)
        if self.slots[i] is self.EMPTY and self.used >= m // 2:
            if self.n + 1 <= m // 4:
                self._rebuild(m)
            else:
                self._rebuild(2 * m)
            _, i = self._locate(key)
        self._insert_at(i, key, value)

    # Remove the matching key without breaking lookup.
    def remove(self, key):
        found, i = self._locate(key)
        if not found:
            return False
        self.slots[i] = self.DELETED
        self.n -= 1
        return True
~~~

## E. Choosing what to remember

When processing a sequence, we often need information about the values we have already encountered, as instead of repeatedly searching through those values, we can store the information needed to answer each lookup.

| Question | Structure | Key | Value |
| --- | --- | --- | --- |
| Have I seen this item? | Set | Item | — |
| How often has this item appeared? | Map | Item | Count |
| Where did this item appear? | Map | Item | Index |

The question determines what we store. If we only need to check membership, a set is sufficient. If we need additional information about each key, we use a map.

First examine these lookup patterns individually, then combine them with the sliding-window and prefix-sum techniques from the [Arrays chapter](/DSA-Guide/Arrays/).

Continue to [Hash table worked problems](/DSA-Guide/Hash-Tables/Applications/).
