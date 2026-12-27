---
title: Non-comparison sorting
group: Algorithms
order: 160
description: Understand how counting sort, radix sort and bucket sort use information about keys to reduce sorting work.
---

In [Efficient sorting and selection](/DSA-Guide/Efficient-Sorting/), we established that comparison-based sorting requires $\Omega(n\log n)$ comparisons in the worst case. However, that lower bound assumes that comparisons are our only way of determining the relative order of keys. If we already know that every key is an integer between 0 and 100, we could use those integers directly as array indices, rather than repeatedly comparing them. Counting sort and radix sort use this idea. Bucket sort uses information about the range and distribution of values to reduce the number of comparisons needed.

## A. Counting sort

Direct addressing uses keys as array indices, as shown in [Hash tables](/DSA-Guide/Hash-Tables/). Counting sort applies the same idea to sorting. Instead of comparing entries to determine their relative order, we count how many times each possible key occurs.

<!-- dsa-anchor: counting-frequencies -->

### Counting frequencies and records

Consider the following array.

~~~array
{"values":[3,1,2,1,0],"caption":"Every key belongs to the range [0,3]."}
~~~

There are four possible keys, so we create an array of four counters.

~~~array
{"values":[0,0,0,0],"caption":"Each index represents a possible key."}
~~~

Read each entry and increment the corresponding counter.

| Key read | Counter array |
| --- | --- |
| Initial | `[0,0,0,0]` |
| 3 | `[0,0,0,1]` |
| 1 | `[0,1,0,1]` |
| 2 | `[0,1,1,1]` |
| 1 | `[0,2,1,1]` |
| 0 | `[1,2,1,1]` |

~~~array
{"values":[1,2,1,1],"highlight":[1],"caption":"Key 1 occurs twice. Every other key occurs once."}
~~~

The counter array is a frequency table. To reconstruct the sorted array, visit the counters in increasing index order and write each key as many times as it occurs.

~~~array
{"values":[0,1,1,2,3],"caption":"The reconstructed sorted array."}
~~~

~~~pseudocode
FUNCTION counting_sort_values(a,k)
    count ← array of k zeros

    FOR EACH x IN a
        count[x] ← count[x] + 1

    out ← []

    FOR key FROM 0 TO k-1
        REPEAT count[key] TIMES
            APPEND key TO out

    RETURN out
~~~

Here $k$ is the number of possible keys, while $n$ is the number of entries being sorted. This version is sufficient when sorting integer values alone. However, it does not preserve the original records when the integers are only their sorting keys.

<!-- dsa-anchor: sorting-records -->

Start with entries that contain both an identifier and an integer key.

| Record | Key |
| --- | ---: |
| $A$ | 2 |
| $B$ | 1 |
| $C$ | 2 |
| $D$ | 0 |
| $E$ | 1 |

We want to rearrange the records by their keys.

The frequency array is

~~~array
{"values":[1,2,2],"caption":"Frequencies for keys 0, 1 and 2."}
~~~

These frequencies tell us how many positions each group needs, but not directly where those positions are. We can determine the positions using prefix sums.

<!-- dsa-anchor: cumulative-frequencies -->

A prefix sum records the cumulative total up to a particular position.

For the frequency array, define

$$
C[j]=\sum_{i=0}^{j}\operatorname{count}[i].
$$

This gives the number of entries whose keys are at most $j$.

~~~tikz Converting frequencies into cumulative frequencies
\begin{tikzpicture}
  \node[anchor=east,font=\small] at (-.8,0) {Frequency};

  \foreach \i/\v in {0/1,1/2,2/2}{
    \node[dsa cell] at (\i,0) {\v};
    \node[dsa index] at (\i,.65) {\i};
  }

  \draw[dsa arrow] (1,-.45)--(1,-1.05);

  \node[anchor=east,font=\small] at (-.8,-1.6) {Cumulative};

  \foreach \i/\v in {0/1,1/3,2/5}{
    \node[dsa cell,dsa highlight] at (\i,-1.6) {\v};
  }
\end{tikzpicture}
~~~

| Key | Frequency | Cumulative frequency | Output range |
| ---: | ---: | ---: | --- |
| 0 | 1 | 1 | $[0,1)$ |
| 1 | 2 | 3 | $[1,3)$ |
| 2 | 2 | 5 | $[3,5)$ |

The cumulative frequency of each key gives the exclusive endpoint of its group in the sorted array.

~~~tikz Output positions determined by cumulative frequencies
\begin{tikzpicture}
  \foreach \i in {0,...,4}{
    \node[dsa cell] at (\i,0) {};
    \node[dsa index] at (\i,-.65) {\i};
  }

  \draw[dsa edge] (-.4,.65)--(.4,.65);
  \node[above,font=\small] at (0,.65) {Key 0};

  \draw[dsa edge] (.6,.65)--(2.4,.65);
  \node[above,font=\small] at (1.5,.65) {Key 1};

  \draw[dsa edge] (2.6,.65)--(4.4,.65);
  \node[above,font=\small] at (3.5,.65) {Key 2};
\end{tikzpicture}
~~~

We now know exactly which output positions belong to each key.

### Stable placement

Read the original records from right to left.

For each record:

1. Find the cumulative position associated with its key.
2. Decrease that position by one.
3. Place the record at the resulting index.

::: example Placing records using cumulative frequencies

The original records are

~~~tikz Records with repeated keys
\begin{tikzpicture}
  \foreach \i/\v in {0/A:2,1/B:1,2/C:2,3/D:0,4/E:1}{
    \node[dsa cell,minimum width=.9cm] at (\i,0) {\v};
  }
\end{tikzpicture}
~~~

The cumulative frequency array initially contains `[1,3,5]`.

| Record read | Output index | Updated positions | Output |
| --- | ---: | --- | --- |
| `E:1` | 2 | `[1,2,5]` | `[-,-,E,-,-]` |
| `D:0` | 0 | `[0,2,5]` | `[D,-,E,-,-]` |
| `C:2` | 4 | `[0,2,4]` | `[D,-,E,-,C]` |
| `B:1` | 1 | `[0,1,4]` | `[D,B,E,-,C]` |
| `A:2` | 3 | `[0,1,3]` | `[D,B,E,A,C]` |

The resulting records are

~~~tikz Stable counting sort result
\begin{tikzpicture}
  \node[dsa cell,minimum width=.9cm] at (0,0) {D:0};
  \node[dsa cell,dsa highlight,minimum width=.9cm] at (1,0) {B:1};
  \node[dsa cell,dsa highlight,minimum width=.9cm] at (2,0) {E:1};
  \node[dsa cell,minimum width=.9cm] at (3,0) {A:2};
  \node[dsa cell,minimum width=.9cm] at (4,0) {C:2};
\end{tikzpicture}
~~~

$B$ remains before $E$, and $A$ remains before $C$. The relative order of records with equal keys has been preserved.
:::

Why do we read backwards?

The last occurrence of a key must occupy the last position in its group. Earlier occurrences then fill the preceding positions. Scanning forwards while filling positions backwards would reverse the order of equal keys.

<!-- dsa-anchor: the-stable-algorithm -->

~~~pseudocode
FUNCTION counting_sort(a,k,key)
    count ← array of k zeros

    FOR EACH record IN a
        j ← key(record)
        count[j] ← count[j] + 1

    FOR j FROM 1 TO k-1
        count[j] ← count[j] + count[j-1]

    out ← array of LENGTH(a)

    FOR i FROM LENGTH(a)-1 DOWN TO 0
        j ← key(a[i])
        count[j] ← count[j] - 1
        out[count[j]] ← a[i]

    RETURN out
~~~

The function `key(record)` determines the integer used to order each record. This separates the record being moved from the key used to determine its position. Radix sort uses the same distinction.

<!-- dsa-anchor: counting-the-work -->

### Complexity and key range

| Stage | Time |
| --- | --- |
| Initialise counters | $\Theta(k)$ |
| Count frequencies | $\Theta(n)$ |
| Compute cumulative frequencies | $\Theta(k)$ |
| Place records | $\Theta(n)$ |

The total time complexity is

$$
\Theta(n+k).
$$

The stable implementation requires $O(k)$ auxiliary space beyond its $O(n)$ output array. Including the output, the additional storage is $O(n+k)$.

<!-- dsa-anchor: the-range-of-keys -->

Counting sort is most useful when the range of possible keys is small.

| Input keys | Number of counters needed |
| --- | ---: |
| Integers from 0 to 9 | 10 |
| Marks from 0 to 100 | 101 |
| Eight-bit brightness values | 256 |
| Integers from 0 to 999,999,999 | 1,000,000,000 |

The number of counters depends on the range of possible keys, rather than how many different keys actually occur. Negative keys can also be supported by shifting the range.

For keys between $L$ and $U$, use

$$
\operatorname{index}(x)=x-L.
$$

The required number of counters is

$$
k=U-L+1.
$$

Counting sort becomes unsuitable when this range is very large relative to the input.

~~~context
{
  "title": "Pixel brightness counts",
  "paragraphs": [
    "An eight-bit greyscale image has 256 possible brightness values. Software can count the occurrences of each brightness by using the pixel values as counter indices.",
    "This produces a histogram, which is the same frequency table constructed during the first stage of counting sort. Image processing software can use this information without reconstructing a sorted sequence of pixels."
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

Counting sort becomes expensive when integer keys can have many possible values. However, an individual decimal digit has only ten possible values. Radix sort uses this smaller range by sorting keys one digit at a time.

<!-- dsa-anchor: place-value -->

### Radix sort and stability

Consider the number 375.

Its decimal representation is

$$
375=3\times10^2+7\times10^1+5\times10^0.
$$

We can extract individual digits using integer division and modulo.

~~~tikz Decimal place values
\begin{tikzpicture}
  \node[dsa cell] at (0,0) {3};
  \node[dsa cell] at (1.5,0) {7};
  \node[dsa cell] at (3,0) {5};

  \node[above,font=\small] at (0,.5) {Hundreds};
  \node[above,font=\small] at (1.5,.5) {Tens};
  \node[above,font=\small] at (3,.5) {Units};

  \node[below] at (0,-.5) {$10^2$};
  \node[below] at (1.5,-.5) {$10^1$};
  \node[below] at (3,-.5) {$10^0$};
\end{tikzpicture}
~~~

For a place value $p$, the corresponding decimal digit is

$$
\operatorname{digit}(x,p)
=
\left\lfloor\frac{x}{p}\right\rfloor\bmod 10.
$$

| Place value $p$ | Calculation | Digit |
| ---: | --- | ---: |
| 1 | $375\bmod10$ | 5 |
| 10 | $37\bmod10$ | 7 |
| 100 | $3\bmod10$ | 3 |

Every extracted digit belongs to the range $[0,9]$. We can therefore use counting sort with just ten counters for each digit.

<!-- dsa-anchor: sorting-from-the-least-significant-digit -->

Consider the following array.

~~~array
{"values":[170,45,75,90,2,802]}
~~~

Treat shorter numbers as having leading zeros.

~~~tikz Aligning decimal digits
\begin{tikzpicture}
  \node[font=\small] at (0,.8) {Hundreds};
  \node[font=\small] at (1.5,.8) {Tens};
  \node[font=\small] at (3,.8) {Units};

  \foreach \r/\a/\b/\c in {
    0/1/7/0,
    1/0/4/5,
    2/0/7/5,
    3/0/9/0,
    4/0/0/2,
    5/8/0/2
  }{
    \node[dsa cell] at (0,-.65*\r) {\a};
    \node[dsa cell] at (1.5,-.65*\r) {\b};
    \node[dsa cell,dsa highlight] at (3,-.65*\r) {\c};
  }
\end{tikzpicture}
~~~

Begin by sorting stably according to the units digit.

~~~array
{"values":[170,90,2,802,45,75],"caption":"After sorting by units."}
~~~

Next, sort stably according to the tens digit.

~~~array
{"values":[2,802,45,170,75,90],"caption":"After sorting by tens."}
~~~

Finally, sort stably according to the hundreds digit.

~~~array
{"values":[2,45,75,90,170,802],"caption":"After sorting by hundreds."}
~~~

The entire array is now sorted. This is called least significant digit radix sort, or LSD radix sort.

<!-- dsa-anchor: why-stability-matters -->

Compare 170 and 75. Their tens digits are both 7, but their units digits differ. After the units pass, 170 appears before 75 because its units digit is smaller. When sorting by tens, these entries have equal digit keys. A stable sorting pass preserves their existing relative order.

~~~tikz Stability preserves the ordering of previously processed digits
\begin{tikzpicture}
  \node[anchor=east,font=\small] at (-.7,0) {After units};

  \node[dsa cell] at (0,0) {1};
  \node[dsa cell] at (.7,0) {7};
  \node[dsa cell,dsa highlight] at (1.4,0) {0};

  \node[dsa cell] at (2.8,0) {0};
  \node[dsa cell] at (3.5,0) {7};
  \node[dsa cell,dsa highlight] at (4.2,0) {5};

  \draw[dsa arrow] (2.1,-.5)--(2.1,-1.2);

  \node[anchor=east,font=\small] at (-.7,-1.8) {After tens};

  \node[dsa cell] at (0,-1.8) {1};
  \node[dsa cell,dsa highlight] at (.7,-1.8) {7};
  \node[dsa cell] at (1.4,-1.8) {0};

  \node[dsa cell] at (2.8,-1.8) {0};
  \node[dsa cell,dsa highlight] at (3.5,-1.8) {7};
  \node[dsa cell] at (4.2,-1.8) {5};

  \node[font=\small] at (2.1,-2.6)
    {Equal tens digits preserve units order};
\end{tikzpicture}
~~~

The entries are now ordered by their lowest two digits. More generally, after processing $j$ digits, the entries are ordered by their lowest $j$ digits. The next stable pass orders them by the next digit while preserving the ordering already established among equal digits. By induction, after processing every digit, the complete keys are sorted.

<!-- dsa-anchor: the-algorithm -->

~~~pseudocode
FUNCTION radix_sort(a)
    IF a is empty
        RETURN a

    maximum ← MAXIMUM(a)
    place ← 1

    WHILE place ≤ maximum
        a ← counting_sort(
            a,
            10,
            key(x) = FLOOR(x/place) MOD 10
        )

        place ← place × 10

    RETURN a
~~~

Each pass uses the stable counting sort developed in Section A. Only the key function changes. Instead of using the complete integer as the counter index, we use one of its digits.

### Counting the work

For a base $b$, there are $b$ possible digits.

Each counting sort pass therefore takes

$$
\Theta(n+b)
$$

time.

If we perform $d$ digit passes, the total time is

$$
\Theta(n+d(n+b)).
$$

The initial linear term accounts for finding the maximum key and preparing the input.

For $d\ge1$, this simplifies to

$$
\Theta(d(n+b)).
$$

The intermediate arrays can be discarded after each pass, so the peak additional storage is $O(n+b)$. For decimal digits, $b=10$. When the number of digits is bounded by a constant, the running time is linear in $n$.

::: note
Radix sort does not have linear running time independently of the key representation. If the number of digits grows, the number of passes grows with it. The implementation in this chapter assumes nonnegative integer keys.
:::

~~~context
{
  "title": "Sorting without comparing cards",
  "image": "punch-card-sorter",
  "caption": "An IBM 080 punched-card sorter, with numbered receiving compartments for the cards.",
  "paragraphs": [
    "An electromechanical punched-card sorter read a selected position on each card and directed it to the corresponding receiving compartment. By gathering the cards in compartment order and repeating the process from the least significant digit towards the most significant digit, operators could sort numeric keys without pairwise comparisons."
  ],
  "reference": {
    "label": "IBM: An introduction to punched-card data processing",
    "url": "https://bitsavers.computerhistory.org/pdf/ibm/punchedCard/Training/F20-0074_An_Introduction_to_IBM_Punched_Card_Data_Processing.pdf#page=14"
  }
}
~~~

## C. Bucket sort

Counting sort assigns each possible integer key its own counter. Bucket sort instead divides a range of values into smaller intervals. Each interval contains a collection of entries that can be sorted independently.

<!-- dsa-anchor: dividing-the-range -->

### Distributing and sorting buckets

Suppose all input values belong to the interval $[0,1)$. Divide this interval into $n$ equal-width buckets.

~~~tikz Dividing the interval into five buckets
\begin{tikzpicture}
  \draw[dsa arrow] (-.3,0)--(5.5,0);

  \foreach \i/\v in {0/0,1/0.2,2/0.4,3/0.6,4/0.8,5/1}{
    \draw[dsa edge] (\i,-.15)--(\i,.15);
    \node[below,font=\small] at (\i,-.2) {\v};
  }

  \foreach \i in {0,...,4}{
    \node[above,font=\small] at (\i+.5,.3) {$B_{\i}$};
  }
\end{tikzpicture}
~~~

For $n$ buckets, the width of each interval is

$$
\frac{1}{n}.
$$

A value $x$ belongs to bucket

$$
\operatorname{bucket}(x)=\lfloor nx\rfloor.
$$

Because $0\le x<1$, the resulting index belongs to $[0,n)$.

<!-- dsa-anchor: distributing-the-values -->

Consider five values.

~~~array
{"values":[0.72,0.12,0.35,0.08,0.64]}
~~~

We create five buckets.

| Value | Bucket index |
| ---: | ---: |
| 0.72 | 3 |
| 0.12 | 0 |
| 0.35 | 1 |
| 0.08 | 0 |
| 0.64 | 3 |

~~~tikz Values distributed into ordered buckets
\begin{tikzpicture}
  \foreach \i in {0,...,4}{
    \node[dsa cell,minimum width=1.4cm,minimum height=2.1cm]
      at (1.65*\i,0) {};
    \node[above,font=\small] at (1.65*\i,1.1) {$B_{\i}$};
  }

  \node[dsa cell,minimum width=1cm] at (0,.45) {0.12};
  \node[dsa cell,minimum width=1cm] at (0,-.35) {0.08};

  \node[dsa cell,minimum width=1cm] at (1.65,.45) {0.35};

  \node[dsa cell,minimum width=1cm] at (4.95,.45) {0.72};
  \node[dsa cell,minimum width=1cm] at (4.95,-.35) {0.64};
\end{tikzpicture}
~~~

Every value in an earlier bucket is smaller than every value in a later bucket. We therefore only need to establish the ordering within each bucket.

<!-- dsa-anchor: sorting-the-buckets -->

Use insertion sort to sort each bucket independently. Insertion sort is appropriate here because we expect individual buckets to contain relatively few entries.

~~~tikz Sorting each bucket independently
\begin{tikzpicture}
  \foreach \i in {0,...,4}{
    \node[dsa cell,minimum width=1.4cm,minimum height=2.1cm]
      at (1.65*\i,0) {};
    \node[above,font=\small] at (1.65*\i,1.1) {$B_{\i}$};
  }

  \node[dsa cell,dsa highlight,minimum width=1cm] at (0,.45) {0.08};
  \node[dsa cell,dsa highlight,minimum width=1cm] at (0,-.35) {0.12};

  \node[dsa cell,minimum width=1cm] at (1.65,.45) {0.35};

  \node[dsa cell,dsa highlight,minimum width=1cm] at (4.95,.45) {0.64};
  \node[dsa cell,dsa highlight,minimum width=1cm] at (4.95,-.35) {0.72};
\end{tikzpicture}
~~~

Finally, concatenate the buckets in increasing index order.

~~~array
{"values":[0.08,0.12,0.35,0.64,0.72],"caption":"The concatenated buckets form a sorted array."}
~~~

No merging step is required because the bucket intervals already establish the ordering between different buckets.

<!-- dsa-anchor: the-algorithm-2 -->

~~~pseudocode
FUNCTION bucket_sort(a)
    n ← LENGTH(a)

    buckets ← n independent empty lists

    FOR EACH x IN a
        j ← FLOOR(n*x)
        APPEND x TO buckets[j]

    out ← []

    FOR EACH bucket IN increasing index order
        insertion_sort(bucket)
        APPEND all entries of bucket TO out

    RETURN out
~~~

<!-- dsa-anchor: counting-the-work-3 -->

### Complexity

Let $m_j$ be the number of entries in bucket $j$.

Every input entry belongs to exactly one bucket, so

$$
\sum_{j=0}^{n-1}m_j=n.
$$

Insertion sort takes at most quadratic time within each bucket.

The total sorting work is therefore bounded by

$$
O\left(\sum_{j=0}^{n-1}m_j^2\right).
$$

The distribution of the input determines the sizes of these buckets. If the entries are spread evenly, most buckets contain few values. If all entries fall into the same bucket, we effectively perform insertion sort on the entire input.

~~~tikz Comparing different bucket distributions
\begin{tikzpicture}
  \node[font=\small] at (3,1.5) {Evenly distributed};

  \foreach \i in {0,...,5}{
    \node[dsa cell,minimum width=.85cm,minimum height=1.4cm]
      at (1.2*\i,0) {};
    \fill[dsablueedge] (1.2*\i,0) circle (3pt);
  }

  \node[font=\small] at (3,-1.5) {Concentrated};

  \foreach \i in {0,...,5}{
    \node[dsa cell,minimum width=.85cm,minimum height=1.4cm]
      at (1.2*\i,-3) {};
  }

  \foreach \x/\y in {
    -.2/-2.6,.2/-2.6,
    -.2/-3,.2/-3,
    -.2/-3.4,.2/-3.4
  }{
    \fill[dsablueedge] (2.4+\x,\y) circle (3pt);
  }
\end{tikzpicture}
~~~

<!-- dsa-anchor: expected-time -->

Suppose the values are independently and uniformly distributed over $[0,1)$. Each value has probability $1/n$ of belonging to a particular bucket. For two distinct entries, the probability that they belong to the same bucket is also $1/n$. There are $n(n-1)$ ordered pairs of distinct entries.

The expected number of ordered pairs sharing a bucket is therefore

$$
n(n-1)\cdot\frac{1}{n}=n-1.
$$

A bucket containing $m_j$ entries contains $m_j(m_j-1)$ ordered pairs of distinct entries.

Using

$$
m_j^2=m_j+m_j(m_j-1),
$$

we obtain

$$
\mathbb{E}\left[\sum_{j=0}^{n-1}m_j^2\right]
=n+(n-1).
$$

Hence,

$$
\mathbb{E}\left[\sum_{j=0}^{n-1}m_j^2\right]
=2n-1=\Theta(n).
$$

The expected total sorting work is therefore $O(n)$. Distributing and concatenating the entries also takes linear time, giving an expected running time of $\Theta(n)$ under these assumptions.

<!-- dsa-anchor: worst-case-time -->

If every entry belongs to the same bucket, that bucket contains $n$ entries. Its insertion sort can require $\Theta(n^2)$ time.

| Property | Bucket sort |
| --- | --- |
| Expected time under uniform independent input | $\Theta(n)$ |
| Worst-case time | $\Theta(n^2)$ |
| Additional storage including output | $O(n)$ |
| Stable | Yes, with stable bucket insertion and sorting |

Unlike counting and radix sort, bucket sort still uses comparisons within individual buckets. It reduces comparison work by using information about the range and distribution of the keys.

## D. Choosing a sort

The algorithms in this chapter use different kinds of information about their input.

| Algorithm | Information used |
| --- | --- |
| Counting sort | The range of possible integer keys. |
| Radix sort | The digit representation of integer keys. |
| Bucket sort | The range and distribution of values. |

The comparison-sorting lower bound applies when an algorithm must determine ordering through comparisons alone. Counting and radix sort use keys as indices. Bucket sort uses arithmetic to establish the ordering between groups of values. These operations provide information beyond individual comparisons.

<!-- dsa-anchor: time-and-space -->

Let

- $n$ be the number of entries.
- $k$ be the number of possible integer keys.
- $b$ be the radix base.
- $d$ be the number of digit passes, assuming at least one pass.

| Algorithm | Time | Additional storage including output | Stable? |
| --- | --- | --- | --- |
| Counting sort | $\Theta(n+k)$ | $O(n+k)$ | Yes |
| Radix sort | $\Theta(d(n+b))$ | $O(n+b)$ | Yes |
| Bucket sort | Expected $\Theta(n)$ | $O(n)$ | Yes, with stable bucket sorting |
| Merge sort | $\Theta(n\log n)$ | $O(n)$ | Yes |
| Heapsort | Worst-case $\Theta(n\log n)$ | $O(1)$ | No |

Bucket sort's expected bound assumes independent, uniformly distributed input. Its worst-case time remains quadratic.

<!-- dsa-anchor: matching-the-algorithm-to-the-input -->

| Input | Suitable algorithm | Reason |
| --- | --- | --- |
| Examination marks from 0 to 100 | Counting sort | Small integer range. |
| Nonnegative fixed-width integers | Radix sort | Bounded number of digits. |
| Uniformly distributed values in $[0,1)$ | Bucket sort | Expected small bucket sizes. |
| General comparable records | Merge sort or a library sort | No assumptions about numeric key ranges. |
| General keys with limited auxiliary memory | Heapsort | Constant auxiliary space. |

Non-comparison sorting is not automatically faster than comparison sorting. The extra storage, number of passes and distribution of values all affect whether the method is worthwhile.

Try [VisuAlgo sorting](https://visualgo.net/en/sorting) to compare counting and radix sort with the comparison sorts from the previous chapters.

## E. Implementations

The counting sort and radix sort implementations share a stable counting pass. The pass accepts a key function that determines which counter belongs to each entry. For ordinary counting sort, the key is the integer itself. For radix sort, the key is the digit at the current place value. Bucket sort reuses insertion sort from [Sorting fundamentals](/DSA-Guide/Sorting-Fundamentals/).

| Function | Input requirement |
| --- | --- |
| `counting_sort` | Integer keys in $[0,k)$. |
| `radix_sort` | Nonnegative integers. |
| `bucket_sort` | Finite numerical values in $[0,1)$. |

All three sorting functions return new collections rather than modifying the original input.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

template <typename T, typename Key>
vector<T> counting_pass(const vector<T>& a,
                        int k, Key key) {
    vector<int> count(k, 0);

    for (const T& x : a) {
        count[key(x)]++;
    }

    for (int i = 1; i < k; i++) {
        count[i] += count[i - 1];
    }

    vector<T> out(a.size());

    for (int i = int(a.size()) - 1; i >= 0; i--) {
        int j = key(a[i]);

        count[j]--;
        out[count[j]] = a[i];
    }

    return out;
}

vector<int> counting_sort(const vector<int>& a, int k) {
    return counting_pass(a, k, [](int x) {
        return x;
    });
}

vector<int> radix_sort(vector<int> a) {
    if (a.empty()) {
        return a;
    }

    int maximum = *max_element(a.begin(), a.end());

    for (long long place = 1;
         place <= maximum;
         place *= 10) {

        a = counting_pass(a, 10, [place](int x) {
            return int(x / place % 10);
        });
    }

    return a;
}

void insertion_sort(vector<double>& a) {
    int n = a.size();

    for (int i = 1; i < n; i++) {
        double key = a[i];
        int j = i;

        while (j > 0 && a[j - 1] > key) {
            a[j] = a[j - 1];
            j--;
        }

        a[j] = key;
    }
}

vector<double> bucket_sort(const vector<double>& a) {
    int n = a.size();

    if (n == 0) {
        return {};
    }

    vector<vector<double>> buckets(n);

    for (double x : a) {
        int j = min(n - 1, int(n * x));
        buckets[j].push_back(x);
    }

    vector<double> out;

    for (auto& bucket : buckets) {
        insertion_sort(bucket);

        for (double x : bucket) {
            out.push_back(x);
        }
    }

    return out;
}
~~~

~~~cpp-test
int main() {
    assert(counting_sort({}, 0).empty());

    assert(counting_sort({3, 1, 2, 1, 0}, 4) ==
           vector<int>({0, 1, 1, 2, 3}));

    assert(radix_sort({}).empty());

    assert(radix_sort({170, 45, 75, 90, 2, 802}) ==
           vector<int>({2, 45, 75, 90, 170, 802}));

    assert(radix_sort({0, INT_MAX, 0}) ==
           vector<int>({0, 0, INT_MAX}));

    assert(bucket_sort({}).empty());

    assert(bucket_sort({.72, .12, .35, .08, .64}) ==
           vector<double>({.08, .12, .35, .64, .72}));

    // Check stability using records with repeated keys.
    vector<pair<char, int>> records{
        {'A', 2},
        {'B', 1},
        {'C', 2},
        {'D', 0},
        {'E', 1}
    };

    auto result = counting_pass(records, 3, [](const auto& x) {
        return x.second;
    });

    vector<pair<char, int>> expected_records{
        {'D', 0},
        {'B', 1},
        {'E', 1},
        {'A', 2},
        {'C', 2}
    };

    assert(result == expected_records);

    // Compare against standard library sorting.
    mt19937 rng(23);

    for (int n = 0; n < 100; n++) {
        vector<int> a(n);

        for (int& x : a) {
            x = uniform_int_distribution<int>(0, 99)(rng);
        }

        vector<int> expected = a;
        sort(expected.begin(), expected.end());

        assert(counting_sort(a, 100) == expected);
        assert(radix_sort(a) == expected);

        vector<double> values(n);

        for (double& x : values) {
            x = uniform_real_distribution<double>(0.0, 1.0)(rng);
        }

        vector<double> sorted_values = values;
        sort(sorted_values.begin(), sorted_values.end());

        assert(bucket_sort(values) == sorted_values);
    }
}
~~~

The template parameters allow `counting_pass` to work with different record types and key functions.

The expression

~~~cpp
[](int x) {
    return x;
}
~~~

is a lambda function that returns the original integer key.

The radix sort lambda instead extracts the digit at the current place value. The place variable uses `long long` so that multiplying it by ten does not overflow when sorting nonnegative 32-bit integers. The bucket index is capped at `n - 1` to protect against floating-point rounding near the upper endpoint.

### Python

~~~python
def counting_pass(a, k, key):
    count = [0] * k

    for x in a:
        count[key(x)] += 1

    for i in range(1, k):
        count[i] += count[i - 1]

    out = [None] * len(a)

    for x in reversed(a):
        j = key(x)

        count[j] -= 1
        out[count[j]] = x

    return out


def counting_sort(a, k):
    return counting_pass(a, k, lambda x: x)


def radix_sort(a):
    a = a.copy()

    maximum = max(a, default=0)
    place = 1

    while place <= maximum:
        a = counting_pass(
            a,
            10,
            lambda x: x // place % 10
        )

        place *= 10

    return a


def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i

        while j > 0 and a[j - 1] > key:
            a[j] = a[j - 1]
            j -= 1

        a[j] = key


def bucket_sort(a):
    n = len(a)

    if n == 0:
        return []

    buckets = [[] for _ in range(n)]

    for x in a:
        j = min(n - 1, int(n * x))
        buckets[j].append(x)

    out = []

    for bucket in buckets:
        insertion_sort(bucket)
        out.extend(bucket)

    return out
~~~

~~~python-test
import random

assert counting_sort([], 0) == []

assert counting_sort([3, 1, 2, 1, 0], 4) == [
    0, 1, 1, 2, 3
]

assert radix_sort([]) == []

assert radix_sort([170, 45, 75, 90, 2, 802]) == [
    2, 45, 75, 90, 170, 802
]

assert radix_sort([0, 2147483647, 0]) == [
    0, 0, 2147483647
]

assert bucket_sort([]) == []

assert bucket_sort([0.72, 0.12, 0.35, 0.08, 0.64]) == [
    0.08, 0.12, 0.35, 0.64, 0.72
]

# Check stability using records with repeated keys.
records = [
    ("A", 2),
    ("B", 1),
    ("C", 2),
    ("D", 0),
    ("E", 1)
]

assert counting_pass(records, 3, lambda x: x[1]) == [
    ("D", 0),
    ("B", 1),
    ("E", 1),
    ("A", 2),
    ("C", 2)
]

# Compare against standard library sorting.
rng = random.Random(23)

for n in range(100):
    a = [rng.randrange(100) for _ in range(n)]
    expected = sorted(a)

    assert counting_sort(a, 100) == expected
    assert radix_sort(a) == expected

    values = [rng.random() for _ in range(n)]

    assert bucket_sort(values) == sorted(values)
~~~

Python functions can be passed as arguments to other functions.

For example,

~~~python
lambda x: x
~~~

returns the original key, while

~~~python
lambda x: x // place % 10
~~~

returns the digit at the current place value.

Both use the same stable counting pass.

When constructing the buckets, the expression

~~~python
buckets = [[] for _ in range(n)]
~~~

creates a separate empty list for each bucket.

Using `[[]] * n` instead would create multiple references to the same list. The tests check the sorted results against the standard library. They also use records with repeated keys to verify stability directly.

---

Across the sorting chapters, we have seen how different information can reduce the work required to establish an ordering. Elementary sorting algorithms maintain sorted regions through repeated comparisons and movements. Efficient comparison sorts use partitioning, recursion, merging or heaps to reduce the worst-case work. Non-comparison sorts use information about key ranges, digit representations and distributions to reduce the work further under suitable assumptions. The choice of algorithm depends on what we know about the input and what properties the output must satisfy.

[Sorting worked problems](/DSA-Guide/Sorting-Worked-Problems/) draws on all three sorting chapters.
