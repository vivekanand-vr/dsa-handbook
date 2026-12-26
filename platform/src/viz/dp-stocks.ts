// Buying and selling stocks: at the end of each day you either hold a share or you do not.
import { type Args, cells, plural, type Tones, type Val, type View, type Viz } from './core.ts';
import { ex, grid, line, Steps, upTo, xy } from './shared.ts';

const D = 'Module 16-Dynamic Programming/05-DP on Stocks/';
const G = 'Dynamic programming: stocks';
const chart = (a: number[], tones: Tones = {}, ptr: Record<string, number> = {}): View => ({ k: 'array', label: 'price on each day', cells: cells(a), bars: true, tones, ptr: Object.keys(ptr).length ? ptr : undefined });

const single = ({ arr }: Args) => {
  const r = new Steps();
  let [low, buy, sell] = [0, 0, 0];
  let profit = 0;
  r.add('int lowest = prices[0], profit = 0;', `Buy on one day, sell on a later one. The lowest price so far is ${arr[0]}.`, [chart(arr, { 0: 'mark' }, { lowest: 0 })], { lowest: arr[0], profit });
  for (let i = 1; i < arr.length; i++) {
    const gain = arr[i] - arr[low];
    const better = gain > profit;
    if (better) [profit, buy, sell] = [gain, low, i];
    r.add('profit = max(profit, prices[i] - lowest);', `Sell on day ${i}: ${arr[i]} - ${arr[low]} = ${gain}. ${better ? 'The best profit so far.' : `Not more than ${profit}.`}`, [chart(arr, { [low]: 'mark', [i]: better ? 'change' : 'active' }, { lowest: low, i })], { i, lowest: arr[low], profit });
    if (arr[i] >= arr[low]) continue;
    low = i;
    r.add('lowest = min(lowest, prices[i]);', `${arr[i]} is a new lowest price. Buying here is better for every later day.`, [chart(arr, { [i]: 'mark' }, { lowest: i })], { i, lowest: arr[i], profit });
  }
  return r.end('return profit;', profit ? `Buy on day ${buy} at ${arr[buy]} and sell on day ${sell} at ${arr[sell]}: profit ${profit}.` : 'The price never rises, so it is best not to buy: profit 0.', [chart(arr, profit ? { [buy]: 'mark', [sell]: 'done' } : {}, profit ? { buy, sell } : {})], profit);
};

/** Any number of trades: a table with one row for "no share" and one for "holding". */
const twoStates = ({ rest = 0, fees = false }: { rest?: 0 | 1; fees?: boolean } = {}) => ({ arr, fee = 0 }: Args) => {
  const r = new Steps();
  const n = arr.length;
  const cols = n + 1 + rest;
  const dp: Val[][] = [0, 1].map(() => upTo(cols).map((d) => (d >= n ? 0 : '')));
  const act = [0, 1].map(() => Array(n).fill(false));
  const view = (day: number, t: Tones = {}, c: Tones = {}, ptr?: Record<string, number>): View[] => [chart(arr, { ...(day >= 0 && day < n ? { [day]: 'active' } : {}), ...c }, ptr), grid('dp: best profit from this day on', dp, t, ['no share', 'holding'], upTo(cols))];
  r.add(`vector<vector<int>> dp(n + ${1 + rest}, vector<int>(2, 0));`, `Fill the table from the last day back to the first. After the last day there is nothing to earn: 0.${rest ? ' After a sale one day must pass before the next purchase.' : ''}${fees ? ` Every sale costs a fee of ${fee}.` : ''}`, view(-1));
  const num = (s: number, d: number) => dp[s][d] as number;
  for (let d = n - 1; d >= 0; d--) {
    const p = arr[d];
    const [buy, wait] = [-p + num(1, d + 1), num(0, d + 1)];
    dp[0][d] = Math.max(buy, wait);
    act[0][d] = buy > wait;
    r.add('dp[day][0] = max(-prices[day] + dp[day + 1][1], dp[day + 1][0]);', `Day ${d}, no share. Buy: ${num(1, d + 1)} - ${p} = ${buy}. Wait: ${wait}. ${buy > wait ? 'Buying is better.' : 'Waiting is at least as good.'}`, view(d, { [xy(1, d + 1)]: 'compare', [xy(0, d + 1)]: 'compare', [xy(0, d)]: 'change' }), { day: d });
    const after = num(0, d + 1 + rest);
    const [sell, keep] = [p - fee + after, num(1, d + 1)];
    dp[1][d] = Math.max(sell, keep);
    act[1][d] = sell > keep;
    r.add(`dp[day][1] = max(prices[day]${fees ? ' - fee' : ''} + dp[day + ${1 + rest}][0], dp[day + 1][1]);`, `Day ${d}, holding. Sell: ${p}${fees ? ` - ${fee}` : ''} + ${after} = ${sell}${rest ? ' (the next day is off)' : ''}. Keep: ${keep}. ${sell > keep ? 'Selling is better.' : 'Keeping is at least as good.'}`, view(d, { [xy(0, d + 1 + rest)]: 'compare', [xy(1, d + 1)]: 'compare', [xy(1, d)]: 'change' }), { day: d });
  }
  const trades: string[] = [];
  const c: Tones = {};
  const path: Tones = {};
  for (let d = 0, s = 0; d < n; ) {
    path[xy(s, d)] = 'done';
    if (!act[s][d]) {
      d++;
      continue;
    }
    c[d] = s ? 'done' : 'mark';
    trades.push(`${s ? 'sell' : 'buy'} at ${arr[d]}`);
    d += s ? 1 + rest : 1;
    s = 1 - s;
  }
  return r.end('return dp[0][0];', trades.length ? `The best profit is ${dp[0][0]}: ${trades.join(', ')}.` : 'No trade makes a profit: 0.', view(-1, path, c), dp[0][0]);
};

const twice = ({ arr }: Args) => {
  const r = new Steps();
  let [b1, s1, b2, s2] = [-Infinity, 0, -Infinity, 0];
  const show = (v: number): Val => (v === -Infinity ? '-∞' : v);
  const view = (i: number, t: Tones = {}): View[] => [chart(arr, i >= 0 && i < arr.length ? { [i]: 'active' } : {}), line('best balance after each step', [b1, s1, b2, s2].map(show), t, undefined, ['buy1', 'sell1', 'buy2', 'sell2'])];
  r.add('int buy1 = INT_MIN, sell1 = 0, buy2 = INT_MIN, sell2 = 0;', 'At most two trades, one after the other. Follow the best balance after each of the four steps.', view(-1));
  arr.forEach((p: number, i: number) => {
    const say = (what: string, old: number, now: number, how: string) => `Day ${i}, price ${p}. ${what}: ${how}. ${now > old ? `Better than ${show(old)}.` : `The old ${show(old)} stays.`}`;
    let o = b1;
    b1 = Math.max(b1, -p);
    r.add('buy1 = max(buy1, -price);', say('First purchase', o, b1, `0 - ${p} = ${0 - p}`), view(i, { 0: b1 > o ? 'change' : 'active' }), { price: p });
    o = s1;
    s1 = Math.max(s1, b1 + p);
    r.add('sell1 = max(sell1, buy1 + price);', say('First sale', o, s1, `${b1} + ${p} = ${b1 + p}`), view(i, { 0: 'compare', 1: s1 > o ? 'change' : 'active' }), { price: p });
    o = b2;
    b2 = Math.max(b2, s1 - p);
    r.add('buy2 = max(buy2, sell1 - price);', say('Second purchase', o, b2, `${s1} - ${p} = ${s1 - p}`), view(i, { 1: 'compare', 2: b2 > o ? 'change' : 'active' }), { price: p });
    o = s2;
    s2 = Math.max(s2, b2 + p);
    r.add('sell2 = max(sell2, buy2 + price);', say('Second sale', o, s2, `${b2} + ${p} = ${b2 + p}`), view(i, { 2: 'compare', 3: s2 > o ? 'change' : 'active' }), { price: p });
  });
  return r.end('return sell2;', `The best profit with at most two trades is ${s2}.`, view(-1, { 3: 'done' }), s2);
};

const kTrades = ({ k, arr }: Args) => {
  const r = new Steps();
  const buy: number[] = Array(k + 1).fill(-Infinity);
  const sell: number[] = Array(k + 1).fill(0);
  const show = (v: number): Val => (v === -Infinity ? '-∞' : v);
  const view = (i: number, t: Tones = {}): View[] => [chart(arr, i >= 0 ? { [i]: 'active' } : {}), grid('best balance after purchase or sale number t', [buy.map(show), sell.map(show)], { '0,0': 'dim', ...t }, ['buy', 'sell'], upTo(k + 1))];
  r.add('vector<int> buy(k + 1, INT_MIN), sell(k + 1, 0);', `At most ${plural(k, 'trade')}. For each number t, keep the best balance after the t-th purchase and after the t-th sale.`, view(-1), { k });
  arr.forEach((p: number, i: number) => {
    for (let t = 1; t <= k; t++) {
      const [ob, os] = [buy[t], sell[t]];
      buy[t] = Math.max(ob, sell[t - 1] - p);
      r.add('buy[t] = max(buy[t], sell[t - 1] - price);', `Day ${i}, price ${p}. Purchase ${t}: ${sell[t - 1]} - ${p} = ${sell[t - 1] - p}. ${buy[t] > ob ? `Better than ${show(ob)}.` : `The old ${show(ob)} stays.`}`, view(i, { [xy(1, t - 1)]: 'compare', [xy(0, t)]: buy[t] > ob ? 'change' : 'active' }), { k, price: p, t });
      sell[t] = Math.max(os, buy[t] + p);
      r.add('sell[t] = max(sell[t], buy[t] + price);', `Day ${i}, price ${p}. Sale ${t}: ${buy[t]} + ${p} = ${buy[t] + p}. ${sell[t] > os ? `Better than ${os}.` : `The old ${os} stays.`}`, view(i, { [xy(0, t)]: 'compare', [xy(1, t)]: sell[t] > os ? 'change' : 'active' }), { k, price: p, t });
    }
  });
  return r.end('return sell[k];', `The best profit with at most ${plural(k, 'trade')} is ${sell[k]}.`, view(-1, { [xy(1, k)]: 'done' }), sell[k], { k });
};

const prices = (value: string) => ({ key: 'arr', label: 'Prices', kind: 'ints' as const, value, min: 1, max: 8, range: [0, 99] as [number, number] });
const usual = ex(['arr'], ['Rising', '1, 2, 3, 4, 5'], ['Falling', '7, 6, 4, 3, 1'], ['One day', '5'], ['All equal', '4, 4, 4']);
export default [
  { id: 'dp-stock', title: 'Best time to buy and sell stock', group: G, blurb: 'Remember the lowest price so far', file: D + '01-best_time_to_buy_and_sell_stock.cpp', fns: ['int maxProfit'], build: single, inputs: [prices('7, 1, 5, 3, 6, 4')], examples: usual },
  { id: 'dp-stock-ii', title: 'Best time to buy and sell stock II', group: G, blurb: 'Any number of trades', file: D + '02-best_time_to_buy_and_sell_stock_II.cpp', fns: ['int maxProfitTab'], build: twoStates(), inputs: [prices('7, 1, 5, 3, 6, 4')], examples: usual },
  { id: 'dp-stock-iii', title: 'Best time to buy and sell stock III', group: G, blurb: 'Two trades, four balances', file: D + '03-best_time_to_buy_and_sell_stock_III.cpp', fns: ['int maxProfit('], build: twice, inputs: [prices('3, 3, 5, 0, 0, 3, 1, 4')], examples: usual },
  { id: 'dp-stock-iv', title: 'Best time to buy and sell stock IV', group: G, blurb: 'At most k trades', file: D + '04-best_time_to_buy_and_sell_stock_IV.cpp', fns: ['int maxProfit('], build: kTrades, inputs: [{ key: 'k', label: 'Trades (k)', kind: 'int', value: '2', min: 1, max: 4 }, prices('3, 2, 6, 5, 0, 3')], examples: ex(['k', 'arr'], ['One trade', '1', '3, 2, 6, 5, 0, 3'], ['More trades than needed', '4', '1, 5, 2, 8'], ['Falling', '2', '9, 6, 3'], ['One day', '3', '5']) },
  { id: 'dp-stock-cooldown', title: 'Stock with cooldown', group: G, blurb: 'A day off after each sale', file: D + '05-best_time_to_buy_and_sell_stock_with_cooldown.cpp', fns: ['int maxProfitTab'], build: twoStates({ rest: 1 }), inputs: [prices('1, 2, 3, 0, 2')], examples: usual },
  { id: 'dp-stock-fee', title: 'Stock with transaction fee', group: G, blurb: 'Is the sale worth the fee?', file: D + '06-best_time_to_buy_and_sell_stock_with_fee.cpp', fns: ['int maxProfitTab'], build: twoStates({ fees: true }), inputs: [prices('1, 3, 2, 8, 4, 9'), { key: 'fee', label: 'Fee', kind: 'int', value: '2', min: 0, max: 50 }], examples: ex(['arr', 'fee'], ['No fee', '1, 3, 2, 8, 4, 9', '0'], ['Fee too high', '1, 3, 2, 5', '9'], ['Falling', '7, 5, 3', '1'], ['Better in one trade', '1, 5, 4, 8', '2']) },
] satisfies Viz[];
