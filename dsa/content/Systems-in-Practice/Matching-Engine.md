---
title: Matching engine
order: 2
description: Build a small limit-order book with price priority, FIFO queues and partial fills.
---

A matching engine pairs compatible buy and sell orders.

Imagine two people want to trade the same item. One person offers to sell five units for 101 price ticks each. Another is willing to buy up to seven units and pay as much as 103 ticks. A trade can happen because the buyer's limit is at least the seller's price.

Now suppose two sellers are both asking 101. We need a rule for deciding which order trades first, and a way to handle a buyer who wants more units than that seller has.

We'll use an order book to keep the orders that haven't traded and a matching engine to check whether each new order can trade against the waiting ones.

For this implementation, we'll only accept limit orders. Each order gives us a side (buy or sell), an integer price and a positive integer quantity. We'll use whole ticks for prices to avoid floating-point rounding issues, and process one order completely before accepting the next. There won't be cancellation, market orders, fees or simultaneous users.

## A. Agree on the rules first

A buy limit means "pay no more than this price." A sell limit means "receive no less than this price." The incoming order is the new order; a resting order is already waiting in the book.

We apply two ordering rules:

1. Price priority. A buyer trades with the lowest eligible resting sell price. A seller trades with the highest eligible resting buy price.
2. Time priority. Among orders at the same price, the one accepted earlier trades first. This is FIFO, first in, first out.

A trade uses the resting order's price, and its quantity is the smaller of the incoming quantity and the resting quantity. A partial fill leaves the untraded units available. If an incoming order still has quantity after all eligible matches, that remainder joins the book.

| Operation | Input | Result |
| --- | --- | --- |
| SUBMIT | Unique ID, B or S, price, quantity | Zero or more trades; any unfilled quantity rests |
| Trade record | Incoming ID, resting ID, price, traded quantity | Records what actually matched |

We reject duplicate order IDs, invalid sides, nonpositive prices and nonpositive quantities. IDs cannot be reused even after an order fully trades; the implementation retains them for this simple uniqueness rule.

::: example Two sellers

Suppose these orders arrive in the order listed. Both sellers are asking 101 ticks.

| Arrival | Order | Book or trade |
| --- | --- | --- |
| 1 | Sell 5 at 101, ID 1 | Five units rest at 101 |
| 2 | Sell 4 at 101, ID 2 | Four units join behind ID 1 |
| 3 | Buy 7 at 103, ID 3 | Match ID 1 for 5, then ID 2 for 2 |

The engine produces two trades, both at 101, the resting price:

| Incoming | Resting | Price | Quantity |
| --- | --- | --- | --- |
| 3 | 1 | 101 | 5 |
| 3 | 2 | 101 | 2 |

ID 3 has bought all seven units, so no part of it rests. ID 2 has two units still waiting at 101. We did not give ID 3 its maximum price of 103; that was the highest price it would accept, not the price an existing seller was asking.
:::

## B. Price levels and FIFO

Orders at the same price are processed in arrival order.

A simple list of all orders would work, but finding the best compatible price could require scanning every order. Instead, gather all orders with the same price into a price level.

Each price level holds a FIFO queue. We only need to inspect the front of the best opposing level. When an order is fully filled, remove it from the front. When its entire level becomes empty, remove the level itself.

Think about the information we need:

- Ordered prices: find the lowest sell price or highest buy price without scanning all resting orders.
- A queue at each price: preserve arrival order and remove fully filled orders from the front.
- A hash set of IDs: reject a second submission with an ID we have already accepted.

In C++, `std::map` keeps price levels ordered and `std::list` stores each FIFO queue. In Python's standard library, we can use a dictionary from price to `collections.deque`, plus a sorted list of prices maintained with `bisect`. A deque provides FIFO removal. The sorted price list replaces a specialised ordered-map container.

~~~pseudocode
FUNCTION BEST_OPPOSING_LEVEL(side)
    IF side = BUY
        RETURN smallest resting sell price
    ELSE
        RETURN largest resting buy price

FUNCTION CROSSES(side, incoming_price, resting_price)
    IF side = BUY
        RETURN incoming_price >= resting_price
    ELSE
        RETURN incoming_price <= resting_price
~~~

That comparison is important. A buy with a limit of 100 does not match a resting sell at 101. The order stays in the book rather than trading at a price the buyer did not agree to.

## C. Walk through one incoming order

An incoming order trades against compatible resting orders until it is filled or blocked.

Now add the loop. Start with the incoming quantity. While it is positive, look at the best opposing level. If there is no such level, or the prices do not cross, stop matching.

Otherwise, take the first resting order from that level. Trade the smaller remaining quantity, reduce both quantities, remove a resting order that reaches zero, and delete an empty price level. Then look again. This may produce several trades from one submitted order.

~~~pseudocode
FUNCTION SUBMIT(id, side, price, quantity)
    VALIDATE inputs and reject reused ID
    RECORD id as used
    remaining ← quantity
    trades ← EMPTY LIST

    WHILE remaining > 0 AND opposing book is not empty
        best ← BEST_OPPOSING_LEVEL(side)
        IF NOT CROSSES(side, price, best.price)
            BREAK

        resting ← first order in best FIFO queue
        filled ← MIN(remaining, resting.remaining)
        APPEND TRADE(id, resting.id, best.price, filled)
        remaining ← remaining - filled
        resting.remaining ← resting.remaining - filled

        IF resting.remaining = 0
            REMOVE resting from front of its queue
        IF best queue is empty
            REMOVE best price level

    IF remaining > 0
        APPEND (id, remaining) to the FIFO queue at own price
    RETURN trades
~~~

::: rule Order-book invariant
Resting buy and sell prices do not cross. Within each price level, orders remain in arrival order. Every resting order has positive remaining quantity, and a trade never exceeds either participant's remaining quantity.
:::

The last rule also tells us when to stop. If there is no match, do not skip a cheaper seller or a more expensive buyer to reach a worse price. The best opposing price has already told us whether any match is possible.

## D. Follow partial fills

A partial fill reduces an order's remaining quantity.

Continue the earlier example. ID 2 still offers two units at 101.

Now a buyer (ID 4) submits a buy for one unit at 100. The best sell price is 101, so nothing crosses. ID 4 waits as a bid at 100.

Next, seller ID 5 submits two units at 100. The bid from ID 4 is compatible, so the engine trades one unit against ID 4 at the resting bid price of 100. ID 5 has one unit left and rests as an ask at 100.

Finally, buyer ID 6 submits two units at 101. It first takes the one unit at 100 from ID 5, then one unit at 101 from the older remaining seller ID 2. The trade prices are 100 and 101, respectively. At all times we follow the best price, then FIFO within that price.

::: note Pure matching core
A real exchange must also deal with cancellations, amendments, order types, trading sessions, risk checks, concurrency and persistence. We leave those out so the price–time priority rule is visible. A cancellation-capable design would normally keep a map from active order ID to its location in a price-level linked list for efficient removal.
:::

## E. Cost and standard libraries

Matching cost depends on how many orders trade and how price levels are maintained.

Let $N$ be the number of resting orders, $P$ the number of distinct resting price levels (at most the initial number plus one during a submission) and $T$ the number of trades made by one new order. Let $U$ be the number of IDs accepted over the engine's lifetime. Our duplicate-ID set keeps $O(U)$ history even after fills.

In C++, finding or inserting a price level by key in `std::map` takes $O(\log(P+2))$ time; the extra two inside the logarithm keep the bound meaningful for an empty book. Reading the first map entry takes $O(1)$ time, and erasing it by iterator takes amortised $O(1)$ time. Removing an order from the front of a `std::list` also takes $O(1)$. Each trade performs a fixed amount of work and can remove at most one price level. Only the final unfilled remainder needs a price-level lookup or insertion. Thus the ordered-book and trade-list work takes amortised $O(T+\log(P+2))$ time, plus expected amortised $O(1)$ ID checking. The book and ID history use $O(N+P+U+1)$ storage; the returned trades use another $O(T)$.

In Python, `bisect` finds the insertion position of a new price in $O(\log(P+2))$ comparisons, but a built-in list may have to shift $O(P)$ entries to insert or remove a price. Deque operations at a price level take $O(1)$ time at the front or back. A submission takes at most $O((T+1)(P+1))$ time under expected, amortised constant-time dictionary and set operations; a sell removes prices from the end, so it avoids the front-removal shifts of a buy. The book and ID history use $O(N+P+U+1)$ storage, plus $O(T)$ for the returned trades. It remains a good small teaching model; a balanced ordered-map library would improve price-level updates.

The important distinction is that binary search finds a position, but an array insertion can still be linear. The C++ map and Python sorted-list versions implement the same matching rules, not identical storage costs.

## F. Implementations

Both programs record trades in the order they happen. The C++ code uses `'B'` for buy and `'S'` for sell; Python uses the same letters. Each test covers two orders at one price, a partial fill, crossing several price levels, a non-crossing order and duplicate-ID rejection.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Match by best price, then by arrival order.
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
    // The first buy level has the highest price.
    std::map<int, std::list<Order>, std::greater<int>> bids;
    // The first sell level has the lowest price.
    std::map<int, std::list<Order>> asks;
    std::unordered_set<int> used_ids;

public:
    // Match crossing orders before resting any remaining quantity.
    std::vector<Trade> submit(int id, char side, int price, int quantity) {
        if (side != 'B' && side != 'S') {
            throw std::invalid_argument("side must be B or S");
        }
        if (price <= 0 || quantity <= 0) {
            throw std::invalid_argument("price and quantity must be positive");
        }
        if (!used_ids.insert(id).second) {
            throw std::invalid_argument("duplicate order ID");
        }

        int remaining = quantity;
        std::vector<Trade> trades;

        if (side == 'B') {
            // Take the oldest order at the lowest eligible ask.
            while (remaining > 0 && !asks.empty() && asks.begin()->first <= price) {
                auto level = asks.begin();
                Order& resting = level->second.front();
                int filled = std::min(remaining, resting.remaining);
                trades.push_back({id, resting.id, level->first, filled});
                remaining -= filled;
                resting.remaining -= filled;
                if (resting.remaining == 0) {
                    level->second.pop_front();
                }
                if (level->second.empty()) {
                    asks.erase(level);
                }
            }
            if (remaining > 0) {
                bids[price].push_back({id, remaining});
            }
        } else {
            // Take the oldest order at the highest eligible bid.
            while (remaining > 0 && !bids.empty() && bids.begin()->first >= price) {
                auto level = bids.begin();
                Order& resting = level->second.front();
                int filled = std::min(remaining, resting.remaining);
                trades.push_back({id, resting.id, level->first, filled});
                remaining -= filled;
                resting.remaining -= filled;
                if (resting.remaining == 0) {
                    level->second.pop_front();
                }
                if (level->second.empty()) {
                    bids.erase(level);
                }
            }
            if (remaining > 0) {
                asks[price].push_back({id, remaining});
            }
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

    std::vector<Trade> first = engine.submit(3, 'B', 103, 7);
    assert(first.size() == 2);
    assert(first[0].resting == 1 && first[0].price == 101 && first[0].quantity == 5);
    assert(first[1].resting == 2 && first[1].price == 101 && first[1].quantity == 2);

    assert(engine.submit(4, 'B', 100, 1).empty());
    std::vector<Trade> second = engine.submit(5, 'S', 100, 2);
    assert(second.size() == 1);
    assert(second[0].resting == 4 && second[0].price == 100);
    assert(second[0].quantity == 1);

    std::vector<Trade> third = engine.submit(6, 'B', 101, 2);
    assert(third.size() == 2);
    assert(third[0].resting == 5 && third[0].price == 100);
    assert(third[0].quantity == 1);
    assert(third[1].resting == 2 && third[1].price == 101);
    assert(third[1].quantity == 1);

    bool rejected = false;
    try {
        engine.submit(1, 'B', 100, 1);
    } catch (const std::invalid_argument&) {
        rejected = true;
    }
    assert(rejected);

    // An incoming sell takes the highest bid, then FIFO at that price.
    MatchingEngine bids;
    assert(bids.submit(10, 'B', 99, 1).empty());
    assert(bids.submit(11, 'B', 105, 2).empty());
    assert(bids.submit(12, 'B', 105, 2).empty());
    std::vector<Trade> sell = bids.submit(13, 'S', 98, 5);
    assert(sell.size() == 3);
    assert(sell[0].resting == 11 && sell[0].price == 105 && sell[0].quantity == 2);
    assert(sell[1].resting == 12 && sell[1].price == 105 && sell[1].quantity == 2);
    assert(sell[2].resting == 10 && sell[2].price == 99 && sell[2].quantity == 1);

    // Invalid submissions must not reserve their IDs.
    for (char invalid : {'X', 'B', 'S'}) {
        rejected = false;
        try {
            bids.submit(14, invalid, invalid == 'B' ? 0 : 100, invalid == 'S' ? 0 : 1);
        } catch (const std::invalid_argument&) {
            rejected = true;
        }
        assert(rejected);
    }
    assert(bids.submit(14, 'B', 100, 1).empty());
}
~~~

### Python

~~~python
from bisect import insort
from collections import deque


# Match by best price, then by arrival order.
class Order:
    def __init__(self, order_id, remaining):
        self.id = order_id
        self.remaining = remaining


class MatchingEngine:
    def __init__(self):
        self.bids = {}  # price -> FIFO deque of orders
        self.asks = {}
        self.bid_prices = []  # sorted from lowest to highest
        self.ask_prices = []
        self.used_ids = set()

    # Match crossing orders before resting any remaining quantity.
    def submit(self, order_id, side, price, quantity):
        if side not in ("B", "S"):
            raise ValueError("side must be B or S")
        if price <= 0 or quantity <= 0:
            raise ValueError("price and quantity must be positive")
        if order_id in self.used_ids:
            raise ValueError("duplicate order ID")
        self.used_ids.add(order_id)

        remaining = quantity
        trades = []
        if side == "B":
            opposite = self.asks
            opposite_prices = self.ask_prices
        else:
            opposite = self.bids
            opposite_prices = self.bid_prices

        # Stop matching when the best price no longer crosses.
        while remaining > 0 and opposite_prices:
            if side == "B":
                best = opposite_prices[0]
            else:
                best = opposite_prices[-1]
            if side == "B" and best > price:
                break
            if side == "S" and best < price:
                break

            queue = opposite[best]
            resting = queue[0]
            filled = min(remaining, resting.remaining)
            trades.append((order_id, resting.id, best, filled))
            remaining -= filled
            resting.remaining -= filled

            if resting.remaining == 0:
                queue.popleft()
            if not queue:
                del opposite[best]
                if side == "B":
                    opposite_prices.pop(0)
                else:
                    opposite_prices.pop()

        # Rest the unfilled quantity at its limit price.
        if remaining > 0:
            if side == "B":
                own = self.bids
                own_prices = self.bid_prices
            else:
                own = self.asks
                own_prices = self.ask_prices
            if price not in own:
                own[price] = deque()
                insort(own_prices, price)
            own[price].append(Order(order_id, remaining))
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
assert engine.submit(5, "S", 100, 2) == [(5, 4, 100, 1)]
assert engine.submit(6, "B", 101, 2) == [
    (6, 5, 100, 1),
    (6, 2, 101, 1),
]

try:
    engine.submit(1, "B", 100, 1)
    assert False, "duplicate ID should fail"
except ValueError:
    pass

# An incoming sell takes the highest bid, then FIFO at that price.
bids = MatchingEngine()
assert bids.submit(10, "B", 99, 1) == []
assert bids.submit(11, "B", 105, 2) == []
assert bids.submit(12, "B", 105, 2) == []
assert bids.submit(13, "S", 98, 5) == [
    (13, 11, 105, 2),
    (13, 12, 105, 2),
    (13, 10, 99, 1),
]

# Invalid submissions must not reserve their IDs.
for side, price, quantity in [("X", 100, 1), ("B", 0, 1), ("S", 100, 0)]:
    try:
        bids.submit(14, side, price, quantity)
        assert False, "invalid order should fail"
    except ValueError:
        pass
assert bids.submit(14, "B", 100, 1) == []
~~~

The data structures are doing different jobs. Ordered prices tell us which level to visit; FIFO tells us which order at that level goes first; the trade loop updates both quantities until no more compatible units remain.
