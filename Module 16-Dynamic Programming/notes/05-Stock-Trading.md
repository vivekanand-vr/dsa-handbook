# Stock Trading — One State Machine, Six Problems

> On any day you either hold a stock or you do not. Those two states, plus the rule of the particular problem, are the whole DP. All six versions share the same two lines.

---

## Table of Contents

1. [One Transaction](#1-one-transaction)
2. [The State Machine](#2-the-state-machine)
3. [A Limited Number of Transactions](#3-a-limited-number-of-transactions)
4. [Cooldown and Fee](#4-cooldown-and-fee)
5. [Common Pitfalls](#5-common-pitfalls)
6. [Related Problems in This Module](#6-related-problems-in-this-module)

---

## 1. One Transaction

For each selling day, the best buying day is the cheapest one before it. Carry the minimum:

```cpp
best = max(best, price - cheapest);
cheapest = min(cheapest, price);
```

No table is needed. It is the smallest possible DP: "cheapest price so far".

→ [01-best_time_to_buy_and_sell_stock.cpp](../05-DP%20on%20Stocks/01-best_time_to_buy_and_sell_stock.cpp)

---

## 2. The State Machine

```
              buy: -price
      +---------------------->+
   [free]                  [holding]
      +<----------------------+
              sell: +price
   both states: wait, nothing changes
```

Let `free` and `hold` be the best profit **from this day on** when you start the day in that state:

```
free(day) = max( free(day + 1),  -price + hold(day + 1) )
hold(day) = max( hold(day + 1),  +price + free(day + 1) )
```

After the last day both are 0. The answer is `free(0)`. Two values per day are read, so O(1) space is enough.

With **unlimited transactions** this equals adding up every rise from one day to the next.

→ [02-best_time_to_buy_and_sell_stock_II.cpp](../05-DP%20on%20Stocks/02-best_time_to_buy_and_sell_stock_II.cpp)

---

## 3. A Limited Number of Transactions

Add "transactions left" to the state, and count a transaction when it is **sold** (or bought, but only in one place). That gives `n · 2 · k` states. Version III is this with `k = 2`.

A compact form keeps, for each `t`, the best balance after the `t`-th buy and after the `t`-th sale:

```cpp
buy[t]  = max(buy[t],  sell[t - 1] - price);
sell[t] = max(sell[t], buy[t] + price);
```

```
prices 3 2 6 5 0 3, k = 2      buy 2, sell 6, buy 0, sell 3   -> 4 + 3 = 7
```

If `k >= n / 2`, the limit has no effect and version II is faster.

→ [03-best_time_to_buy_and_sell_stock_III.cpp](../05-DP%20on%20Stocks/03-best_time_to_buy_and_sell_stock_III.cpp), [04-best_time_to_buy_and_sell_stock_IV.cpp](../05-DP%20on%20Stocks/04-best_time_to_buy_and_sell_stock_IV.cpp)

---

## 4. Cooldown and Fee

| Rule | Change |
| --- | --- |
| One day of rest after a sale | selling continues with `free(day + 2)` |
| Fee per transaction | selling earns `price − fee` |

With the cooldown, one more old value has to be kept, or the table needs two extra rows at the end. The fee is charged once per transaction, either at the purchase or at the sale.

→ [05-best_time_to_buy_and_sell_stock_with_cooldown.cpp](../05-DP%20on%20Stocks/05-best_time_to_buy_and_sell_stock_with_cooldown.cpp), [06-best_time_to_buy_and_sell_stock_with_fee.cpp](../05-DP%20on%20Stocks/06-best_time_to_buy_and_sell_stock_with_fee.cpp)

---

## 5. Common Pitfalls

1. **Largest price minus smallest price.** The minimum must come *before* the maximum.
2. **Counting the transaction twice**, at the purchase and at the sale.
3. **Ending while holding.** An unsold stock earns nothing, so waiting to the end is never better than selling.
4. **`buy` starting at 0.** It must start at minus infinity, or a sale without a purchase becomes possible.
5. **Reading past the table** with `day + 2`.
6. **Paying the fee per day** in the "sum of all rises" shortcut. That shortcut does not work with a fee.

---

## 6. Related Problems in This Module

| Problem | Idea | File |
| --- | --- | --- |
| Best time to buy and sell stock | One transaction | [05/01](../05-DP%20on%20Stocks/01-best_time_to_buy_and_sell_stock.cpp) |
| Best time to buy and sell stock II | Unlimited | [05/02](../05-DP%20on%20Stocks/02-best_time_to_buy_and_sell_stock_II.cpp) |
| Best time to buy and sell stock III | At most two | [05/03](../05-DP%20on%20Stocks/03-best_time_to_buy_and_sell_stock_III.cpp) |
| Best time to buy and sell stock IV | At most `k` | [05/04](../05-DP%20on%20Stocks/04-best_time_to_buy_and_sell_stock_IV.cpp) |
| Best time to buy and sell stock with cooldown | Rest after a sale | [05/05](../05-DP%20on%20Stocks/05-best_time_to_buy_and_sell_stock_with_cooldown.cpp) |
| Best time to buy and sell stock with fee | Fee per transaction | [05/06](../05-DP%20on%20Stocks/06-best_time_to_buy_and_sell_stock_with_fee.cpp) |

---

## Cheat Sheet

| Version | State | Time | Space |
| --- | --- | --- | --- |
| I | cheapest so far | O(n) | O(1) |
| II, fee | holding or not | O(n) | O(1) |
| III, IV | holding, transactions left | O(n · k) | O(k) |
| Cooldown | holding, one more old value | O(n) | O(1) |
