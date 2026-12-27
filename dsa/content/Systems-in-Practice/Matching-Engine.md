---
title: Matching engine
order: 2
description: Combine ordered price levels, FIFO queues and a hash set to match orders by price and arrival time.
---

An LRU cache combines a hash map and a doubly linked list to maintain recency order. A matching engine needs to order records according to two different criteria.

Several people want to buy or sell the same item. One person offers to sell five units at a price of 101 per unit. Another is willing to buy seven units at a maximum price of 103 per unit. Their prices are compatible, so they can trade five units. However, there may be several buyers and sellers waiting at different prices. We need a rule for determining which orders should trade first.

An order book stores the buy and sell orders that have not yet been completely filled. A matching engine processes incoming orders and determines which existing orders they can trade against. The engine organises orders by price and arrival order, using ordered collections and FIFO queues. Our implementation will process one order at a time, use integer prices and quantities, and support only limit orders. The lesson leaves cancellation, amendments and other order types outside the scope of this lesson.

## A. Defining orders and matching rules

An order describes a request to buy or sell a quantity of an item. Our system will accept limit orders.

::: definition Limit order

A limit order specifies the maximum price a buyer is willing to pay, or the minimum price a seller is willing to accept.

:::

Each submitted order contains four fields.

| Field | Meaning |
| --- | --- |
| ID | A unique identifier for the order |
| Side | Buy or sell |
| Price | The limit price per unit |
| Quantity | The number of units requested |

We represent prices using integer ticks rather than floating-point numbers. A tick is the smallest price increment permitted by the system.

For example, if one tick represents one cent, a price of 101 represents $1.01.

<!-- dsa-anchor: bids-and-asks -->

<!-- dsa-anchor: order-and-matching-rules -->


Buy orders are called bids. Sell orders are called asks. An order that is already waiting in the book is called a resting order. A newly submitted order is called an incoming order. A trade is possible when the buyer's limit price is at least the seller's limit price.

$$
p_{\text{buy}}\geq p_{\text{sell}}
$$

When this condition holds, we say that the prices cross.

| Buy limit | Sell limit | Compatible? |
| ---: | ---: | --- |
| 100 | 101 | No |
| 101 | 101 | Yes |
| 103 | 101 | Yes |

If the prices do not cross, the two orders cannot trade.

<!-- dsa-anchor: price-time-priority -->

There may be several compatible resting orders. Our matching engine selects between them using two rules.

1. Price priority: select the lowest resting ask when buying, or the highest resting bid when selling.
2. Time priority: among resting orders at the same price, select the earliest submitted order.

Together, these rules are called price–time priority. Time priority is simply the FIFO ordering introduced in the queues chapter. We do not need to store timestamps because our system processes submissions sequentially.

<!-- dsa-anchor: executing-a-trade -->

Suppose an incoming order has remaining quantity $q_i$ and a compatible resting order has remaining quantity $q_r$.

The quantity traded is

$$
q=\min(q_i,q_r).
$$

After the trade, their remaining quantities become

$$
q_i'=q_i-q
$$

and

$$
q_r'=q_r-q.
$$

The trade occurs at the resting order's price. If an order reaches zero remaining quantity, it has been completely filled. Otherwise, it has been partially filled and its remaining quantity is still available.

### System interface

Our matching engine supports one public operation.

~~~pseudocode
SUBMIT(id, side, price, quantity)
~~~

It returns a list of trades in the order they occur.

Each trade records:

- The incoming order ID.
- The resting order ID.
- The execution price.
- The quantity traded.

If the incoming order cannot be completely filled, its remaining quantity is added to the order book. Order IDs must be unique. Prices and quantities must be positive integers, and the side must be either buy or sell. The engine retains previously accepted IDs, even after their orders have been completely filled.

~~~context
{
  "title": "Price and arrival time at an exchange",
  "image": "frankfurt-exchange",
  "caption": "Inside the Frankfurt Stock Exchange, Germany.",
  "paragraphs": [
    "The Xetra market model specifies price–time priority during ordinary continuous trading. Incoming orders are checked against the opposite side of the order book and may execute in full or in part. The published matching rule specifies behaviour; it does not prescribe the internal data structures used by the exchange."
  ],
  "reference": {
    "label": "Deutsche Börse: Xetra market model, continuous trading",
    "url": "https://www.xetra.com/resource/blob/4209810/f7de0c70add5281e323d151e8a53fb5e/data/T7_Release_13.1_-_Market_Model%20_Xetra.pdf#page=19"
  }
}
~~~

## B. Representing the order book

Before choosing data structures, consider the operations our matching engine needs to perform.

| Required operation | Purpose |
| --- | --- |
| Find the highest bid | Select the best resting buyer |
| Find the lowest ask | Select the best resting seller |
| Find a particular price | Insert an order at its limit price |
| Append an order | Preserve arrival order |
| Remove the earliest order | Remove a completely filled order |
| Remove an empty price | Maintain the available price levels |
| Check an order ID | Reject duplicate submissions |

<!-- dsa-anchor: price-levels -->

### Price levels and ordering

We could store every buy order in one collection and every sell order in another. However, finding the best available order could require searching through the entire collection. Instead, group orders according to their limit prices.

::: definition Price level

A price level is the collection of resting orders on the same side of the book with the same limit price.

:::

Each price level contains a FIFO queue. New orders join the back of the queue. Completely filled orders leave from the front. A partially filled order remains at the front because its arrival time has not changed.

~~~tikz Two levels of ordering within the order book
\begin{tikzpicture}
  \node[font=\bfseries] at (0,2.7) {Price};
  \node[font=\bfseries] at (3,2.7) {FIFO queue};

  \node[dsa cell] (p1) at (0,2) {101};
  \node[dsa cell] (p2) at (0,1) {102};
  \node[dsa cell] (p3) at (0,0) {104};

  \node[dsa cell,minimum width=1.7cm] (a) at (2,2) {ID 1: 5};
  \node[dsa cell,minimum width=1.7cm] (b) at (4,2) {ID 2: 4};
  \node[dsa cell,minimum width=1.7cm] (c) at (2,1) {ID 3: 3};
  \node[dsa cell,minimum width=1.7cm] (d) at (2,0) {ID 4: 2};

  \draw[dsa arrow] (p1)--(a);
  \draw[dsa arrow] (a)--(b);
  \draw[dsa arrow] (p2)--(c);
  \draw[dsa arrow] (p3)--(d);

  \node[dsa index] at (0,-.65) {Ordered prices};
  \node[dsa index] at (3,-.65) {Arrival order};
\end{tikzpicture}
~~~

The price level determines the price of every order in its queue. Therefore, a resting order only needs to store its ID and remaining quantity. Its side and price are already represented by its position in the order book.

<!-- dsa-anchor: ordering-the-prices -->

Balanced binary search trees maintain keys in sorted order. We can represent the buy and sell sides using two ordered maps. Each map associates a price with a queue of orders. The buy side is ordered from highest to lowest price. The sell side is ordered from lowest to highest price. The first level on either side is therefore its best available price.

<!-- dsa-anchor: tracking-order-ids -->

### Tracking IDs and combining data structures

We also need to reject an order if its ID has already been accepted. A hash set provides expected constant-time membership checking. We do not need to associate an ID with the location of its order because our system does not support cancellation.

<!-- dsa-anchor: combining-the-structures -->

| Data structure | Responsibility |
| --- | --- |
| Ordered map of bids | Maintain buy prices |
| Ordered map of asks | Maintain sell prices |
| FIFO queue at each price | Maintain arrival order |
| Hash set | Track previously accepted IDs |

The order book uses price ordering to select a queue and FIFO ordering to select an order within that queue.

::: note Could we use a priority queue?

A priority queue could also maintain the best available price. However, we must also find an existing price level when inserting an order. An ordered map supports both ordered price selection and lookup by price. A heap-based representation is possible, but it would require additional information to associate prices with their queues. We use ordered price levels because they make the relationship between price priority and time priority explicit.

:::

## C. Matching an incoming order

An incoming buy order searches the sell side of the book. An incoming sell order searches the buy side. In either case, we begin with the best opposing price.

~~~pseudocode
FUNCTION CROSSES(side, incoming_price, resting_price)
    IF side = BUY
        RETURN incoming_price >= resting_price
    ELSE
        RETURN incoming_price <= resting_price
~~~

An incoming buy has a limit price of 100. If the lowest resting ask is 101, no sell order can match it. Every other ask has a price greater than or equal to 101. Similarly, if an incoming sell cannot match the highest resting bid, it cannot match any other bid. We therefore never need to search past an incompatible best price.

<!-- dsa-anchor: matching-one-resting-order -->

<!-- dsa-anchor: matching-and-submitting-orders -->


Once we have selected a compatible price level, take the first order from its queue. Calculate the traded quantity and reduce both remaining quantities.

~~~pseudocode
filled ← MIN(incoming.remaining, resting.remaining)

incoming.remaining ← incoming.remaining - filled
resting.remaining ← resting.remaining - filled
~~~

At least one of the two remaining quantities becomes zero. There are three possible outcomes.

| Incoming quantity | Resting quantity | Next action |
| --- | --- | --- |
| Zero | Positive | Stop matching |
| Positive | Zero | Remove resting order and continue |
| Zero | Zero | Remove resting order and stop |

Whenever a price level becomes empty, remove it from the ordered collection.

<!-- dsa-anchor: submitting-an-order -->

~~~pseudocode
FUNCTION SUBMIT(id, side, price, quantity)
    VALIDATE id, side, price, quantity
    ADD id to used_ids

    remaining ← quantity
    trades ← EMPTY LIST

    own ← book for side
    opposite ← book for opposing side

    WHILE remaining > 0 AND opposite is not empty
        best ← first price level in opposite

        IF NOT CROSSES(side, price, best.price)
            BREAK

        resting ← FRONT(best.queue)

        filled ← MIN(remaining, resting.remaining)

        APPEND (id, resting.id, best.price, filled) to trades

        remaining ← remaining - filled
        resting.remaining ← resting.remaining - filled

        IF resting.remaining = 0
            REMOVE FRONT(best.queue)

        IF best.queue is empty
            REMOVE best from opposite

    IF remaining > 0
        APPEND (id, remaining) to own[price]

    RETURN trades
~~~

If the incoming order is completely filled, it never enters the order book. Otherwise, its remaining quantity joins the back of the queue at its limit price.

### Why this follows price–time priority

At each iteration, we select the best available opposing price. Within that price level, we select the earliest remaining order. If the resting order is partially filled, it retains its position. If it is completely filled, the next order in the queue becomes eligible. The algorithm therefore applies price–time priority throughout the matching process.

::: note Local selection

The matching loop resembles the greedy algorithms studied earlier because it repeatedly selects the best available candidate. However, our objective here is to implement a specified matching policy. Price–time priority defines which order must be selected. We are not trying to prove that this policy maximises trading volume or some other global objective.

:::

## D. Maintaining the order book

In the following sequence, each submission is processed completely before the next one arrives.

| ID | Side | Limit price | Quantity |
| ---: | --- | ---: | ---: |
| 1 | Sell | 101 | 5 |
| 2 | Sell | 101 | 4 |
| 3 | Buy | 103 | 7 |
| 4 | Buy | 100 | 1 |
| 5 | Sell | 100 | 2 |
| 6 | Buy | 101 | 2 |

<!-- dsa-anchor: orders-at-the-same-price -->

<!-- dsa-anchor: tracing-the-order-book -->

### Following the order book

The first two orders are both sells. There are no resting buyers, so both orders join the sell side at price 101.

~~~tikz Two resting orders at the same price
\begin{tikzpicture}
  \node[dsa cell] (p) at (0,0) {101};
  \node[dsa cell,minimum width=1.8cm] (a) at (2,0) {ID 1: 5};
  \node[dsa cell,minimum width=1.8cm] (b) at (4.5,0) {ID 2: 4};

  \draw[dsa arrow] (p)--(a);
  \draw[dsa arrow] (a)--(b);

  \node[dsa index] at (2,-.65) {Front};
  \node[dsa index] at (4.5,-.65) {Back};
\end{tikzpicture}
~~~

Order 3 is willing to buy seven units at a maximum price of 103. It first trades five units against order 1. Order 1 is completely filled and removed. The remaining two units trade against order 2.

| Incoming ID | Resting ID | Trade price | Trade quantity |
| ---: | ---: | ---: | ---: |
| 3 | 1 | 101 | 5 |
| 3 | 2 | 101 | 2 |

Order 3 is now completely filled. Order 2 remains at the front of the queue with two units.

<!-- dsa-anchor: prices-that-do-not-cross -->

Order 4 is a buy with a limit price of 100. The lowest ask is 101, so no match is possible. Order 4 becomes a resting bid at 100.

The book now contains:

| Side | Price | Resting orders |
| --- | ---: | --- |
| Buy | 100 | ID 4: 1 |
| Sell | 101 | ID 2: 2 |

<!-- dsa-anchor: resting-an-unfilled-remainder -->

Order 5 offers to sell two units at 100. It trades one unit against order 4 at the resting price of 100. Order 4 is removed. Order 5 still has one unit remaining, so it creates a new sell level at 100.

~~~tikz The sell side now contains two price levels
\begin{tikzpicture}
  \node[dsa cell] (p1) at (0,1) {100};
  \node[dsa cell] (p2) at (0,0) {101};

  \node[dsa cell,minimum width=1.8cm] (a) at (2.5,1) {ID 5: 1};
  \node[dsa cell,minimum width=1.8cm] (b) at (2.5,0) {ID 2: 2};

  \draw[dsa arrow] (p1)--(a);
  \draw[dsa arrow] (p2)--(b);

  \node[dsa index] at (-1.3,1) {Best ask};
\end{tikzpicture}
~~~

<!-- dsa-anchor: matching-across-price-levels -->

Order 6 requests two units at a maximum price of 101. The engine first selects the cheapest ask at 100. After filling order 5, that price level becomes empty and is removed. The engine then selects the next best ask at 101.

| Incoming ID | Resting ID | Trade price | Trade quantity |
| ---: | ---: | ---: | ---: |
| 6 | 5 | 100 | 1 |
| 6 | 2 | 101 | 1 |

Only order 2 remains in the book, with one unit at 101. Notice that order 5 traded before order 2 even though it arrived later. Price priority takes precedence over time priority.

<!-- dsa-anchor: order-book-invariants -->


As with the LRU cache, we need conditions that describe a valid internal state.

::: definition Order-book invariant

After every successful submission:

- Every resting order has positive remaining quantity.
- Every stored price level contains at least one order.
- Orders within each price level remain in arrival order.
- Every resting order has an accepted ID.
- If both sides are nonempty, the highest bid is strictly less than the lowest ask.

:::

The final condition means that no compatible pair of resting orders remains in the book. Before an incoming order is allowed to rest, the matching loop must have exhausted every compatible opposing order. Consequently, adding its remaining quantity cannot leave crossing prices in the book.

## E. Analysing the matching engine

Let:

- $N$ be the number of resting orders.
- $P$ be the number of distinct resting price levels across both sides.
- $T$ be the number of trades produced by one submission.
- $U$ be the total number of previously accepted order IDs.

The cost of processing an order depends on how many resting orders it matches and how we maintain the price levels.

### C++ ordered maps

C++ provides `std::map`, an ordered associative container. We can configure its ordering so that the first entry always represents the best available price. Each price level contains a `std::deque` of orders.

| Operation | Time |
| --- | --- |
| Read the best price level | $O(1)$ |
| Read the first order | $O(1)$ |
| Remove the first order | $O(1)$ |
| Append an order to a queue | $O(1)$ |
| Erase a price level by iterator | Amortised $O(1)$ |
| Find or insert a price level | $O(\log(P+2))$ |

Each iteration of the matching loop produces one trade. It performs a fixed amount of work and may remove a resting order or price level. Only the final unfilled remainder requires a lookup or insertion by price.

The ordered-book work therefore takes amortised time

$$
O(T+\log(P+2)).
$$

Checking and recording an order ID adds expected amortised constant time.

### Python dictionaries and sorted lists

Python's standard library does not provide an equivalent balanced ordered-map container. Instead, we use a dictionary from price keys to FIFO deques, together with a sorted list of those keys. For both sides, the best price key is stored at the end of the sorted list. Buy prices use their original values. Sell prices use their negated values. This allows us to remove the best price using `pop()` without shifting other entries.

| Operation | Time |
| --- | --- |
| Read the best price key | $O(1)$ |
| Find its queue | Expected $O(1)$ |
| Remove the best price key | Amortised $O(1)$ |
| Append or remove an order | $O(1)$ |
| Insert a new price key | $O(P+1)$ |

As shown in the searching and arrays chapters, binary search can find an insertion position in logarithmic time. However, inserting into an array-based list may still require shifting its elements. If the incoming order is completely filled, no new price level is inserted. If its remaining quantity rests at an existing price, no sorted-list insertion is needed. Only when the remainder creates a new price level do we incur the linear insertion cost.

Under the usual hashing assumptions, the submission therefore takes expected amortised time

$$
O(T+P+1)
$$

in the worst case over price-level insertion positions.

<!-- dsa-anchor: storage -->

The book stores $N$ resting orders and $P$ price levels. The ID set stores $U$ previously accepted identifiers.

The total retained storage is

$$
O(N+P+U+1).
$$

The returned trade list requires an additional $O(T)$ space. The ID set can continue growing even when the number of resting orders remains small. This follows from our decision to prohibit reuse of previously accepted IDs.

## F. Implementations

Both implementations maintain two sides of the order book. Buy prices are stored directly, while sell prices are negated. The largest stored price key therefore identifies the best price on either side. Each price level contains a FIFO queue of resting orders.

### C++17

~~~cpp
#include <algorithm>
#include <cassert>
#include <deque>
#include <functional>
#include <map>
#include <stdexcept>
#include <unordered_set>
#include <vector>

using namespace std;

struct Order {
    int id;
    int remaining;
};

struct Trade {
    int incoming;
    int resting;
    int price;
    int quantity;
};

class MatchingEngine {
    using BookSide = map<int, deque<Order>, greater<int>>;

    BookSide bids;
    BookSide asks;

    unordered_set<int> used_ids;

    bool crosses(char side, int price, int resting_price) {
        if (side == 'B') {
            return price >= resting_price;
        }

        return price <= resting_price;
    }

public:
    vector<Trade> submit(
        int id, char side, int price, int quantity
    ) {
        if (side != 'B' && side != 'S') {
            throw invalid_argument("invalid side");
        }

        if (price <= 0 || quantity <= 0) {
            throw invalid_argument("invalid price or quantity");
        }

        if (!used_ids.insert(id).second) {
            throw invalid_argument("duplicate order ID");
        }

        bool buying = side == 'B';

        BookSide& own = buying ? bids : asks;
        BookSide& opposite = buying ? asks : bids;

        int remaining = quantity;
        vector<Trade> trades;

        while (remaining > 0 && !opposite.empty()) {
            auto level = opposite.begin();

            int best = buying ? -level->first : level->first;

            if (!crosses(side, price, best)) {
                break;
            }

            auto& queue = level->second;
            Order& resting = queue.front();

            int filled = min(remaining, resting.remaining);

            trades.push_back({
                id, resting.id, best, filled
            });

            remaining -= filled;
            resting.remaining -= filled;

            if (resting.remaining == 0) {
                queue.pop_front();
            }

            if (queue.empty()) {
                opposite.erase(level);
            }
        }

        if (remaining > 0) {
            int key = buying ? price : -price;

            own[key].push_back({id, remaining});
        }

        return trades;
    }
};
~~~

~~~cpp-test
int main() {
    MatchingEngine engine;

    assert(engine.submit(1, 'S', 101, 5).empty());
    assert(engine.submit(2, 'S', 101, 4).empty());

    auto first = engine.submit(3, 'B', 103, 7);

    assert(first.size() == 2);
    assert(first[0].resting == 1);
    assert(first[0].price == 101);
    assert(first[0].quantity == 5);

    assert(first[1].resting == 2);
    assert(first[1].price == 101);
    assert(first[1].quantity == 2);

    assert(engine.submit(4, 'B', 100, 1).empty());

    auto second = engine.submit(5, 'S', 100, 2);

    assert(second.size() == 1);
    assert(second[0].resting == 4);
    assert(second[0].price == 100);
    assert(second[0].quantity == 1);

    auto third = engine.submit(6, 'B', 101, 2);

    assert(third.size() == 2);
    assert(third[0].resting == 5);
    assert(third[0].price == 100);
    assert(third[0].quantity == 1);

    assert(third[1].resting == 2);
    assert(third[1].price == 101);
    assert(third[1].quantity == 1);

    // Highest bid first, then FIFO.
    MatchingEngine bids;

    bids.submit(10, 'B', 99, 1);
    bids.submit(11, 'B', 105, 2);
    bids.submit(12, 'B', 105, 2);

    auto sell = bids.submit(13, 'S', 98, 5);

    assert(sell.size() == 3);
    assert(sell[0].resting == 11);
    assert(sell[0].price == 105);
    assert(sell[0].quantity == 2);

    assert(sell[1].resting == 12);
    assert(sell[1].price == 105);
    assert(sell[1].quantity == 2);

    assert(sell[2].resting == 10);
    assert(sell[2].price == 99);
    assert(sell[2].quantity == 1);

    // A partially filled order retains its FIFO position.
    MatchingEngine partial;

    partial.submit(20, 'S', 100, 5);
    partial.submit(21, 'S', 100, 3);
    partial.submit(22, 'B', 100, 2);

    auto next = partial.submit(23, 'B', 100, 4);

    assert(next.size() == 2);
    assert(next[0].resting == 20);
    assert(next[0].quantity == 3);
    assert(next[1].resting == 21);
    assert(next[1].quantity == 1);

    // Previously accepted IDs cannot be reused.
    bool rejected = false;

    try {
        engine.submit(1, 'B', 100, 1);
    } catch (const invalid_argument&) {
        rejected = true;
    }

    assert(rejected);

    // Invalid submissions must not reserve their IDs.
    for (char side : {'X', 'B', 'S'}) {
        rejected = false;

        try {
            engine.submit(
                30,
                side,
                side == 'B' ? 0 : 100,
                side == 'S' ? 0 : 1
            );
        } catch (const invalid_argument&) {
            rejected = true;
        }

        assert(rejected);
    }

    assert(engine.submit(30, 'B', 90, 1).empty());
}
~~~

### Python

The `BookSide` class maintains a dictionary of price levels and a sorted list of their keys. The matching engine uses this class to find the best level, remove empty levels and append resting orders.

~~~python
from bisect import insort
from collections import deque


class Order:
    def __init__(self, order_id, remaining):
        self.id = order_id
        self.remaining = remaining


class BookSide:
    def __init__(self):
        self.levels = {}
        self.prices = []

    def empty(self):
        return not self.prices

    def best(self):
        key = self.prices[-1]
        return key, self.levels[key]

    def append(self, key, order):
        if key not in self.levels:
            self.levels[key] = deque()
            insort(self.prices, key)

        self.levels[key].append(order)

    def remove_best(self):
        key = self.prices.pop()
        del self.levels[key]


class MatchingEngine:
    def __init__(self):
        self.bids = BookSide()
        self.asks = BookSide()
        self.used_ids = set()

    def _crosses(self, side, price, resting_price):
        if side == "B":
            return price >= resting_price

        return price <= resting_price

    def submit(self, order_id, side, price, quantity):
        if side not in ("B", "S"):
            raise ValueError("invalid side")

        if price <= 0 or quantity <= 0:
            raise ValueError("invalid price or quantity")

        if order_id in self.used_ids:
            raise ValueError("duplicate order ID")

        self.used_ids.add(order_id)

        buying = side == "B"

        own = self.bids if buying else self.asks
        opposite = self.asks if buying else self.bids

        remaining = quantity
        trades = []

        while remaining > 0 and not opposite.empty():
            key, queue = opposite.best()

            best = -key if buying else key

            if not self._crosses(side, price, best):
                break

            resting = queue[0]
            filled = min(remaining, resting.remaining)

            trades.append((
                order_id, resting.id, best, filled
            ))

            remaining -= filled
            resting.remaining -= filled

            if resting.remaining == 0:
                queue.popleft()

            if not queue:
                opposite.remove_best()

        if remaining > 0:
            key = price if buying else -price

            own.append(
                key, Order(order_id, remaining)
            )

        return trades
~~~

~~~python-test
engine = MatchingEngine()

assert engine.submit(1, "S", 101, 5) == []
assert engine.submit(2, "S", 101, 4) == []

assert engine.submit(3, "B", 103, 7) == [
    (3, 1, 101, 5),
    (3, 2, 101, 2),
]

assert engine.submit(4, "B", 100, 1) == []

assert engine.submit(5, "S", 100, 2) == [
    (5, 4, 100, 1),
]

assert engine.submit(6, "B", 101, 2) == [
    (6, 5, 100, 1),
    (6, 2, 101, 1),
]

# Highest bid first, then FIFO.
bids = MatchingEngine()

bids.submit(10, "B", 99, 1)
bids.submit(11, "B", 105, 2)
bids.submit(12, "B", 105, 2)

assert bids.submit(13, "S", 98, 5) == [
    (13, 11, 105, 2),
    (13, 12, 105, 2),
    (13, 10, 99, 1),
]

# A partially filled order retains its FIFO position.
partial = MatchingEngine()

partial.submit(20, "S", 100, 5)
partial.submit(21, "S", 100, 3)
partial.submit(22, "B", 100, 2)

assert partial.submit(23, "B", 100, 4) == [
    (23, 20, 100, 3),
    (23, 21, 100, 1),
]

# Previously accepted IDs cannot be reused.
try:
    engine.submit(1, "B", 100, 1)
    assert False
except ValueError:
    pass

# Invalid submissions must not reserve their IDs.
for side, price, quantity in [
    ("X", 100, 1),
    ("B", 0, 1),
    ("S", 100, 0),
]:
    try:
        engine.submit(30, side, price, quantity)
        assert False
    except ValueError:
        pass

assert engine.submit(30, "B", 90, 1) == []
~~~


### Extending the system

Our engine can remove completely filled orders from the front of a queue. We also want to support cancellation by order ID. A cancelled order could appear anywhere within a price level. Searching through every queue to locate it would be inefficient.

In the LRU cache, a hash map associated each key with its corresponding linked-list node. We could use the same approach here. A hash map could associate each active order ID with its price level and its corresponding node in a doubly linked list. This would allow us to locate and unlink a particular order without searching through the queue. We would also need to remove the price level if cancellation leaves it empty.

This illustrates how adding a new system operation can change which data structures are appropriate. The implementation excludes cancellation.

The matching engine illustrates how a system can maintain several forms of ordering simultaneously. Ordered price levels determine which orders have price priority. FIFO queues determine which orders have time priority. The matching loop updates quantities and removes completed orders while preserving the order-book invariants. The choice of data structures follows directly from the operations required by the matching policy.

A task scheduler selects tasks according to priority and whether their dependencies have been satisfied, rather than price and arrival time.