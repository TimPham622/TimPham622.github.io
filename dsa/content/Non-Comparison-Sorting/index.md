---
title: Non-comparison sorting
group: Algorithms
order: 16
---

Non-comparison sorts use properties of keys to determine their order.


So far we've worked out the order by comparing entries. If we're given integers within a small range, we can do something different: use those values as indices themselves. We'll make use of that extra information here.

## A. Counting sort

Counting sort uses frequencies to place integer keys in order.

A frequency table records how many observations have each possible value. When the possible values are small integers, the row labels themselves can be used as counter indices. Reading the rows from smallest to largest and writing each value its recorded number of times reconstructs the sorted data. There is no need to compare every pair of observations. The method depends on the number of possible labels: a huge range with only a few observations may waste considerable space.

When we're sorting records rather than just numbers, we can use cumulative frequencies to work out where each group ends in the output. That's why we'll need prefix sums of the frequencies for the stable version.

Say we've got `[3,1,2,1,0]`, with all the values between 0 and 3. I'll make four counters. Whenever we read a 1, we increment counter 1, and when we read a 3, we increment counter 3.

~~~array
{"values":[1,2,1,1],"highlight":[1],"caption":"Counts for keys 0 through 3. Key 1 occurs twice."}
~~~

Read the counts from smallest key to largest, emitting each key as many times as it appears. The answer is `[0,1,1,2,3]`. For integer values alone this is enough. To sort records stably, compute cumulative end positions. The count of keys at most $k$ tells us how many output positions must be filled by keys no greater than $k$. Read the original records backwards, place each at the last unused position for its key, then reduce that position. The backwards scan preserves the original order within ties.

~~~pseudocode
count ← k zeros
FOR EACH key IN a
    count[key] ← count[key]+1
FOR i FROM 1 TO k-1
    count[i] ← count[i]+count[i-1]
out ← array of LENGTH(a)
FOR i FROM LENGTH(a)-1 DOWN TO 0
    key ← a[i]
    count[key] ← count[key]-1
    out[count[key]] ← a[i]
RETURN out
~~~

Here $k$ is the number of possible integer values, not the number of entries. Reading $n$ keys, filling $k$ counters and producing $n$ output entries takes $\Theta(n+k)$ time and $O(k)$ working storage beyond the output. A range of billions of keys would require billions of counters, even if we have only a few entries. For negative keys subtract the minimum key to obtain indices.

~~~context
{
  "title": "Pixel brightness counts",
  "paragraphs": [
    "An eight-bit greyscale image has 256 possible brightness values. To find how often each brightness occurs, software can keep 256 counters and use each pixel value as an index. This produces a histogram.",
    "The counting stage of counting sort works the same way. A histogram retains the frequencies without having to emit a sorted sequence of pixels. OpenCV provides this operation through calcHist."
  ],
  "image": "gimp",
  "caption": "GIMP image editing window, with an open photograph.",
  "reference": {
    "label": "OpenCV: histogram calculation",
    "url": "https://docs.opencv.org/4.x/d8/dbc/tutorial_histogram_calculation.html"
  }
}
~~~

## B. Radix sort

Radix sort orders keys one digit or group of digits at a time.

Decimal place value tells us that the tens digit matters more than the units digit when comparing two-digit numbers. If two numbers have the same tens digit, their units digits decide their order. Radix sort builds that relationship one digit at a time. Sort by units first, then by tens without disturbing units order among equal tens. Each stable pass preserves the information needed to break ties in the next pass.

For nonnegative integers with many digits, sorting by one digit at a time avoids a counter for every possible number. Consider `[170,45,75,90,2,802]`. Sort stably by the units digit, then tens, then hundreds. Missing leading digits count as zero.

| Pass | Result |
| --- | --- |
| Units | 170,90,2,802,45,75 |
| Tens | 2,802,45,170,75,90 |
| Hundreds | 2,45,75,90,170,802 |

Why must each pass be stable? After the units pass, entries with the same tens digit must remain in units order when sorting by tens. Otherwise the second pass could destroy the information established by the first. By induction, after $d$ passes the entries are ordered by their lowest $d$ digits.

~~~pseudocode
place ← 1
WHILE maximum_key / place ≥ 1
    STABLY COUNTING_SORT records by FLOOR(key/place) MOD 10
    place ← place × 10
~~~

For $d$ digits and base $b$, each stable pass takes $O(n+b)$ time. Total time is $O(d(n+b))$ with $O(n+b)$ working storage for intermediate arrays. This is useful for fixed-width integer keys. Our implementation uses decimal digits and nonnegative input only.

## C. Bucket sort

Bucket sort distributes values into ordered ranges and sorts within each range.

Grouping continuous observations into class intervals is common when constructing a histogram. If the intervals do not overlap, every observation in an earlier class is smaller than every observation in a later class. Bucket sort uses that property to separate a large sorting task into several smaller tasks. The frequency of each class determines the remaining work. A data set concentrated in one interval does not benefit from the division.

Suppose we know that $n$ numbers lie in $[0,1)$. Divide the interval into $n$ equal-width buckets. A value $x$ goes in bucket $\operatorname{floor}(nx)$. Sort each bucket separately, then concatenate buckets in increasing order. Values in an earlier bucket cannot be greater than values in a later bucket.

~~~pseudocode
buckets ← n independent empty lists
FOR EACH x IN a
    APPEND x TO buckets[FLOOR(n*x)]
FOR EACH bucket IN increasing index order
    INSERTION_SORT(bucket)
    APPEND bucket TO out
RETURN out
~~~

If values are independently spread uniformly through the interval, the expected total work of sorting small buckets is linear: each bucket receives about one value on average, and the expected sum of squared bucket sizes is $O(n)$. More precisely, count ordered pairs that land in the same bucket: each pair has probability $1/n$, giving expected $O(n)$ such pairs. If all entries land in one bucket, insertion sort costs quadratic time. The buckets and output require linear storage. Real distributions matter.

## D. Choosing a sort

The key distribution determines whether a non-comparison sort is worthwhile.

A comparison algorithm needs enough comparisons to distinguish the $n!$ possible orderings of $n$ distinct keys. Each yes/no comparison has two outcomes; after $c$ comparisons there can be at most $2^c$ outcome sequences. Thus a worst-case lower bound is $\log_2 (n!)$, which grows as $\Theta(n\log n)$. For the lower bound, the last half of the factors in $n!$ are at least $n/2$. Counting and radix sorting can avoid this limit because they use key values as indices rather than learning order only through comparisons.

| Algorithm | Useful condition | Time |
| --- | --- | --- |
| Counting | Small integer range $k$ | $\Theta(n+k)$ |
| Radix | $d$ digits, base $b$ | $O(d(n+b))$ |
| Bucket | Values spread evenly | Expected $O(n)$, worst $O(n^2)$ |

Try [VisuAlgo sorting](https://visualgo.net/en/sorting).

## E. Implementations

Counting sort returns integer values (the stable placement rule is used); radix sorts nonnegative 32-bit integers. Bucket sort assumes finite values in $[0,1)$. Empty inputs return empty arrays.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Use cumulative counts to place equal keys stably.
vector<int> counting(const vector<int>& values, int k) {
    vector<int> c(k), out(values.size());
    for (int x : values) {
        ++c[x];
    }
    for (int i = 1; i < k; ++i) {
        c[i] += c[i - 1];
    }
    for (int i = int(values.size()) - 1; i >= 0; --i) {
        out[--c[values[i]]] = values[i];
    }
    return out;
}

// Sort stably by successive digits, least significant first.
vector<int> radix(vector<int> values) {
    if (values.empty()) {
        return values;
    }
    int mx = *max_element(values.begin(), values.end());
    for (long long p = 1; p <= mx; p *= 10) {
        vector<int> c(10), out(values.size());
        for (int x : values) {
            ++c[(x / p) % 10];
        }
        for (int i = 1; i < 10; ++i) {
            c[i] += c[i - 1];
        }
        for (int i = int(values.size()) - 1; i >= 0; --i) {
            out[--c[(values[i] / p) % 10]] = values[i];
        }
        values.swap(out);
    }
    return values;
}

// Distribute values into buckets, then sort each bucket.
vector<double> bucket(const vector<double>& values) {
    int n = values.size();
    vector<vector<double>> b(n);
    for (double x : values) {
        b[min(n - 1, int(n * x))].push_back(x);
    }
    vector<double> out;
    for (vector<double>& row : b) {
        for (int i = 1; i < int(row.size()); ++i) {
            double x = row[i];
            int j = i;
            while (j > 0 && row[j - 1] > x) {
                row[j] = row[j - 1];
                --j;
            }
            row[j] = x;
        }
        out.insert(out.end(), row.begin(), row.end());
    }
    return out;
}
~~~

~~~cpp-test
int main() {
    assert((counting({3, 1, 2, 1, 0}, 4) == vector<int>{0, 1, 1, 2, 3}));
    assert(counting({}, 0).empty());
    assert((radix({170, 45, 75, 90, 2, 802}) == vector<int>{2, 45, 75, 90, 170, 802}));
    assert((radix({0, 2147483647, 0}) == vector<int>{0, 0, 2147483647}));
    assert(bucket({}).empty());
    assert((bucket({.7, .1, .3, .1}) == vector<double>{.1, .1, .3, .7}));
}
~~~

### Python
~~~python
# Use cumulative counts to place equal keys stably.
def counting(values, k):
    c = [0] * k
    out = [0] * len(values)
    for x in values:
        c[x] += 1
    for i in range(1, k):
        c[i] += c[i - 1]
    for x in reversed(values):
        c[x] -= 1
        out[c[x]] = x
    return out


# Sort stably by successive digits, least significant first.
def radix(values):
    values = values.copy()
    p = 1
    maximum = max(values, default=0)
    while p <= maximum:
        c = [0] * 10
        out = [0] * len(values)
        for x in values:
            c[x // p % 10] += 1
        for i in range(1, 10):
            c[i] += c[i - 1]
        for x in reversed(values):
            digit = x // p % 10
            c[digit] -= 1
            out[c[digit]] = x
        values = out
        p *= 10
    return values


# Distribute values into buckets, then sort each bucket.
def bucket(values):
    n = len(values)
    b = []
    for i in range(n):
        b.append([])
    for x in values:
        b[min(n - 1, int(n * x))].append(x)
    out = []
    for row in b:
        for i in range(1, len(row)):
            x, j = row[i], i
            while j > 0 and row[j - 1] > x:
                row[j] = row[j - 1]
                j -= 1
            row[j] = x
        out.extend(row)
    return out
~~~

~~~python-test
assert counting([3, 1, 2, 1, 0], 4) == [0, 1, 1, 2, 3]
assert counting([], 0) == []
assert radix([170, 45, 75, 90, 2, 802]) == [2, 45, 75, 90, 170, 802]
assert radix([0, 2147483647, 0]) == [0, 0, 2147483647]
assert bucket([]) == []
assert bucket([0.7, 0.1, 0.3, 0.1]) == [0.1, 0.1, 0.3, 0.7]
~~~


