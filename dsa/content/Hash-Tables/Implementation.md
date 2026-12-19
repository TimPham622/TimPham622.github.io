---
title: Implementing hash tables
order: 30
description: Implement integer-key maps with separate chaining and linear probing, then learn the concise standard library API.
---

We can implement a hash map using chaining or probing.

## A. What our map must do

Both map implementations must support lookup, insertion, updates and removal.

Picture two ways of filing the same student register. With chaining, a labelled drawer can hold several folders. With probing, if the drawer is full we follow a rule for checking other drawers. Either way, I'd still check the full student ID before returning a record. The drawer number alone doesn't identify the student.

Both of our teaching maps store integer keys and integer values. They support put, get, contains, remove and size. A missing key returns an optional result in C++ and `None` in Python (`None` is not a permitted stored value in the teaching map). Zero and negative values are valid.

An optional result is a result that may contain an integer or may say "no value". This is important because the value 0 could be stored under a key. Returning 0 for a missing key would not let us tell whether the key exists. In these teaching maps, we use a distinct missing result instead.

We've already worked out the operations in pseudocode in the collision lesson. As we turn those into C++ and Python, we still need to look for an existing key before inserting, handle deletion properly and recalculate indices when the capacity changes.

We use the simple modulo hash from the earlier lesson. It is easy to calculate by hand, but certain input patterns can make many keys land in the same bucket. It is a teaching function, not a guarantee of fast lookup for every input. The capacity is positive and assumed to fit within ordinary signed machine limits. These maps do not shrink, preserve insertion order, or implement the full general-purpose map API. Iteration is demonstrated using standard libraries.

### Checking behaviour before writing code

I'd test this by inserting some keys that collide, updating one that's already there, and then removing a key on a probe path. Afterwards, we need to be able to find the other keys.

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

With the initial capacities used below, these keys collide in both implementations. The test also distinguishes a stored zero from a missing key.

The word ASSERT means "check that this condition is true". If the condition is false, the test should fail. The first three insertions store three different keys. The next insertion changes the value of key 12 to zero without changing the number of keys. Removing key 4 must not prevent us from finding key 20, which is another key with the same starting position. Finally, trying to remove key 4 again should report that it is absent.

## B. Standard library API at a glance

For interview problems, use the existing library unless asked to build the data structure itself. The following is a quick reference rather than a new derivation. The C++ examples target C++17.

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

::: note Missing keys and ordering
C++ `unordered_map`'s square brackets insert a default-initialised value when the key is absent. Use find or at for a lookup that should not insert. In Python, reading a missing dict key with square brackets raises `KeyError`; get permits a default. A default may also be a stored value, so use membership when that distinction matters.

C++ `unordered_map` and `unordered_set` have no guaranteed sorted or insertion iteration order. Python `dict` preserves insertion order, while set does not promise an iteration order. `None` of these hash containers automatically sorts keys.
:::

Python keys must be hashable; for example, integers, strings and tuples of hashable elements are allowed, while ordinary lists are not. In C++, the selected key hash and equality functions must agree on equal keys.

C++ `std::map` is a different, ordered associative container. Do not confuse it with `std::unordered_map`. In this chapter we discuss the hash-table-backed types.

For example, a C++ `map` may list numeric keys in increasing order. An `unordered_map` does not promise that order. A Python `dict` remembers the order in which keys were added, but that is not the same as sorting them. If a problem asks only whether a key exists, the order is often irrelevant.

Reference: [C++ unordered_map](https://en.cppreference.com/w/cpp/container/unordered_map), [C++ unordered_set](https://en.cppreference.com/w/cpp/container/unordered_set), [Python dictionary and set documentation](https://docs.python.org/3/library/stdtypes.html).

Before reading the code, connect the fields in both classes to the earlier diagrams. The chaining map stores a list of buckets and a count of keys. The probing map stores an array of slots, a count of live entries and a count of used positions. Both calculate the home index from the key and current capacity; both calculate it again after a rebuild. The methods named get and remove use the same search rules as put.

The C++ and Python sections are independent implementations of the same design. You can read just the one that matches your preferred language.

## C. C++ implementations

The C++ implementations store integer keys and values.

### Separate chaining

Each bucket is a vector of pairs. We use an optional integer to represent absence. The signed remainder is normalised because C++ remainder can be negative for negative keys.

A vector is an array that can grow. Each pair stores the original key and its value. The outer vector contains one inner vector per bucket. The variable $n$ counts entries, not buckets. When grow creates a new outer vector, every entry is assigned to a new bucket using the new number of buckets. There is no need to call put during this rebuild, because the keys are already distinct.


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

### Linear probing

A slot records whether it is empty, live or deleted. The locate method returns a boolean and an index; used counts both live entries and tombstones. Rebuilds only reinsert live records.

A boolean is a value that is either true or false. The first part of locate's result is true when the key exists. The index then tells us where it is. When false, the index tells us where a new entry can go. The helper `insert_at` updates the two counters: reusing a deleted slot increases $n$ but not used, while filling a never-used slot increases both. A rebuild resets both counters and inserts every still-present entry into the fresh array.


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
            rebuild(n + 1 <= m / 4 ? m : m * 2);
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

### Using the standard library

The following examples implement the [array patterns with maps](/DSA-Guide/Hash-Tables/Understanding-Hash-Tables/#g-array-patterns-with-maps) using a standard hash map. The C++ string version counts bytes and the Python version counts Unicode code points. Both also demonstrate basic map and set operations.


Here is a complete program demonstrating the practical API.


~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Keep one count per character in the current window.
int longest_unique(const string& s) {
    unordered_map<char, int> counts;
    int left = 0;
    int best = 0;
    for (int right = 0; right < s.size(); right++) {
        char letter = s[right];
        counts[letter]++;
        while (counts[letter] > 1) {
            counts[s[left]]--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}

// Look up earlier prefixes with the required sum.
long long count_sum(const vector<int>& a, long long target) {
    unordered_map<long long, long long> frequency;
    frequency[0] = 1;
    long long prefix = 0;
    long long answer = 0;
    for (int value : a) {
        prefix += value;
        answer += frequency[prefix - target];
        frequency[prefix]++;
    }
    return answer;
}

// Compare map and set operations using standard containers.
int main() {
~~~

~~~cpp-test
    assert(longest_unique("abca") == 3);
    assert(longest_unique("") == 0);
    assert(count_sum({1, -1, 1}, 1) == 3);
    assert(count_sum({0, 0}, 0) == 3);
~~~

~~~cpp-continue
    std::unordered_map<int, std::string> lockers;
    lockers[12] = "A31";
    lockers.insert_or_assign(12, "A50");

    std::unordered_map<int, std::string>::iterator it = lockers.find(12);
~~~

~~~cpp-test
    assert(it != lockers.end() && it->second == "A50");
    assert(lockers.find(19) == lockers.end());
    assert(lockers.size() == 1);
~~~

~~~cpp-continue
    for (const std::pair<const int, std::string>& entry : lockers) {
        std::cout << entry.first << ": " << entry.second << '\n';
~~~

~~~cpp-test
        assert(entry.first == 12 && entry.second == "A50");
~~~

~~~cpp-continue
    }
    lockers.erase(12);

    std::unordered_set<int> seen;
    seen.insert(12);
    seen.insert(12);
~~~

~~~cpp-test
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

## D. Python implementations

The Python implementations follow the same collision strategies.

### Separate chaining

Each bucket must be a separate list. A list comprehension creates independent buckets. Do not repeat one mutable empty list to make all buckets share it.


~~~python
# Store colliding keys together in buckets.
class ChainedMap:
    def __init__(self):
        self.buckets = []
        for i in range(4):
            self.buckets.append([])
        self.n = 0

    def size(self):
        return self.n

    def _home(self, key):
        return key % len(self.buckets)

    # Rehash entries when the bucket count increases.
    def _grow(self):
        old = self.buckets
        self.buckets = []
        for i in range(2 * len(old)):
            self.buckets.append([])
        for bucket in old:
            for key, value in bucket:
                self.buckets[self._home(key)].append((key, value))

    # Search only the bucket or probe sequence for this key.
    def get(self, key):
        for k, value in self.buckets[self._home(key)]:
            if k == key:
                return value
        return None

    def contains(self, key):
        return self.get(key) is not None

    # Replace an existing value without increasing size.
    def put(self, key, value):
        b = self.buckets[self._home(key)]
        for j in range(len(b)):
            if b[j][0] == key:
                b[j] = (key, value)
                return
        if self.n == len(self.buckets):
            self._grow()
        self.buckets[self._home(key)].append((key, value))
        self.n += 1

    # Remove the matching key without breaking lookup.
    def remove(self, key):
        b = self.buckets[self._home(key)]
        for j in range(len(b)):
            if b[j][0] == key:
                b[j] = b[-1]
                b.pop()
                self.n -= 1
                return True
        return False
~~~

### Linear probing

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

### Using the standard library


~~~python
# Keep one count per character in the current window.
def longest_unique(s):
    counts = {}
    left = 0
    best = 0
    for right in range(len(s)):
        letter = s[right]
        if letter not in counts:
            counts[letter] = 0
        counts[letter] += 1
        while counts[letter] > 1:
            counts[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best


# Look up earlier prefixes with the required sum.
def count_sum(a, target):
    frequency = {0: 1}
    prefix = 0
    answer = 0
    for value in a:
        prefix += value
        answer += frequency.get(prefix - target, 0)
        if prefix not in frequency:
            frequency[prefix] = 0
        frequency[prefix] += 1
    return answer
~~~

~~~python-test
assert longest_unique("abca") == 3
assert longest_unique("") == 0
assert count_sum([1, -1, 1], 1) == 3
assert count_sum([0, 0], 0) == 3
~~~

~~~python-continue
# Compare dictionary and set operations.
lockers = {}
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
for key, value in lockers.items():
    print(key, value)
~~~

~~~python-test
    assert (key, value) == (12, "A50")
~~~

~~~python-continue
lockers.pop(12, None)

seen = set()
seen.add(12)
seen.add(12)
~~~

~~~python-test
assert len(seen) == 1
assert 12 in seen
~~~

~~~python-continue
seen.discard(12)
~~~

~~~python-test
assert not seen
~~~

You will rarely need to build a hash table yourself in an interview unless implementation is the question. Once the underlying operations are familiar, you can concentrate on choosing the right keys and values. The [next lesson](/DSA-Guide/Hash-Tables/Interview-Applications/) develops that skill.
