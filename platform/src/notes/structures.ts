// Picture stories for the notes on heaps, trees, graphs, dynamic programming and tries.
import { bars, graph, grid, nest, pic, row, stack, table, tree, type Story } from './draw.ts';

const RINGS: [number, number][] = [[0.06, 0.5], [0.34, 0.12], [0.34, 0.88], [0.64, 0.5], [0.94, 0.5]];
const DAG: [number, number][] = [[0.5, 0.12], [0.9, 0.82], [0.1, 0.82], [0.5, 0.82], [0.9, 0.12], [0.1, 0.12]];
const BOX: [number, number][] = [[0.12, 0.12], [0.88, 0.12], [0.88, 0.85], [0.12, 0.85]];
const KITE: [number, number][] = [[0.08, 0.5], [0.42, 0.12], [0.42, 0.88], [0.8, 0.5]];
const TAIL: [number, number][] = [[0.08, 0.12], [0.45, 0.5], [0.08, 0.88], [0.9, 0.5]];
const SCC: [number, number][] = [[0.06, 0.12], [0.36, 0.5], [0.06, 0.88], [0.66, 0.5], [0.94, 0.5]];
const BST = [8, 3, 10, 1, 6, null, 14];

export const STRUCTURES: Record<string, Story> = {
  'heaps/heap-fundamentals': { run: 'binary-heap', panels: [
    pic('2', 'A tree stored in an array', 'Level by level, without gaps. The children of index i are at 2i + 1 and 2i + 2, so no pointers are needed.', tree([50, 30, 40, 10, 20, 35], '.a.cc.'), row([50, 30, 40, 10, 20, 35], '.a.cc.')),
    pic('3', 'Repair along one path', 'The new value 45 is larger than its parent 30. Swap them, and stop as soon as the parent is larger.', tree([50, 30, 40, 10, 45], '.c..x')),
    pic('5', 'Build from the last parent', 'Leaves are heaps already. Going backwards from the last parent repairs small heaps first, and that is O(n) in total.', tree([3, 1, 6, 5, 2, 4], 'mma---', { badges: ['third', 'second', 'first'] })),
  ] },
  'heaps/top-k-and-k-way-merge': { run: 'kth-largest-stream', panels: [
    pic('1', 'Keep the k best, weakest on top', 'For the 2 largest values use a min-heap. A new value only has to beat the one on top, here 5.', row([3, 2, 1, 5, 6, 4], '---dd-', { label: 'k = 2' }), tree([5, 6], 'a.')),
    pic('3', 'One front per list', 'The next value overall is one of the fronts. The heap holds only those, never the whole lists.', row([1, 4, 7], 'a..', { label: 'list 1', index: false }), row([2, 5], 'a.', { label: 'list 2', index: false }), row([3], 'a', { label: 'list 3', index: false }), tree([1, 2, 3], 'd..')),
    pic('5', 'Best sums on a grid', 'Both arrays fall, so sums get smaller to the right and downwards. After 9, only its two neighbours can be next.', grid([[9, 5], [7, 3]], ['dc', 'c.'], { rowHead: [4, 2], colHead: [5, 1] })),
  ] },
  'heaps/two-heaps-and-greedy-heaps': { run: 'median-stream', panels: [
    pic('1', 'Two heaps meet in the middle', 'The smaller half shows its largest value, the larger half its smallest. With one more value on the left, the median is 5.', tree([5, 1, 2], 'd..', { label: 'smaller half' }), tree([9, 12], 'c.', { label: 'larger half' })),
    pic('3', 'Join the two shortest', 'Ropes 2, 3, 4, 6: joining costs 5, then 9, then 15, together 29. Short ropes go deep because they are paid for several times.', nest('15<6|9<4|5<2|3>>>', '.d.d.dd')),
    pic('4', 'A queue for resting tasks', 'The task with the most copies left runs first. After running, it waits until its rest is over.', row('AB·AB·AB', 'ac-ac-ac', { label: 'two steps of rest' })),
  ] },

  'binary-trees/traversals': { run: 'iterative-inorder', panels: [
    pic('2', 'Same walk, three orders', 'Every node is passed three times: going down, in between, and going up. The order depends on which visit writes the value.',
      tree([1, 2, 3, 4, 5], 'a....'), row([1, 2, 4, 5, 3], 'a....', { label: 'preorder', index: false }), row([4, 2, 5, 1, 3], '...a.', { label: 'inorder', index: false }), row([4, 5, 2, 3, 1], '....a', { label: 'postorder', index: false })),
    pic('3', 'The stack holds the left edge', 'Go left as far as possible and stack every node on the way. The top is the next value in order.', tree([1, 2, 3, 4, 5], 'mm.a.'), stack('stack', [1, 2, 4])),
    pic('5', 'Level by level', 'A queue hands out the nodes row by row. Read its size first, and you know where a level ends.', tree([1, 2, 3, 4, 5], 'accmm')),
    pic('6', 'Morris: a thread back up', 'Node 3 comes just before 4 in order, and its right pointer is free. Let it point to 4, and no stack is needed.', graph([[0.55, 0.08], [0.3, 0.45], [0.1, 0.88], [0.5, 0.88], [0.85, 0.45]], '0-1 1-2 1-3 0-4 3-0', { names: [4, 2, 1, 3, 5], directed: true, lit: '....x', tones: 'a..x.' })),
  ] },
  'binary-trees/bottom-up-recursion': { run: 'tree-diameter', panels: [
    pic('2', 'Heights travel upwards', 'A node asks both children and answers with the larger height plus one.', tree([1, 2, 3, 4, 5, null, null, 6], 'a.....', { badges: [4, 3, 1, 2, 1, 1] })),
    pic('4', 'A path bends once', 'The best path is 15, 20, 7 with the sum 42. It bends at 20, so 20 can pass on only one side, 35, to its parent.', tree([-10, 9, 20, null, null, 15, 7], '..xdd', { badges: ['', 9, 35, 15, 7] })),
    pic('6', 'Where two searches meet', 'Looking for 6 and 2: node 5 hears "found" from both sides, so it is the lowest common ancestor.', tree([3, 5, 1, 6, 2, 0, 8], '.d.aa..')),
  ] },
  'binary-trees/level-order-and-views': { run: 'vertical-order', panels: [
    pic('3', 'Seen from the right', 'The last node of every level is visible from the right, the first one from the left.', tree([1, 2, 3, null, 5, null, 4], 'd.d.d')),
    pic('4', 'Columns', 'Left is −1, right is +1. The top view keeps the first node of each column, the bottom view the last one.', tree([1, 2, 3, null, 5, 6], 'dddcc', { badges: [0, -1, 1, 0, 0] })),
    pic('6', 'Width counts the gaps', 'Numbered like a heap, the last level runs from 3 to 6. Its width is 4, although only two nodes exist.', tree([1, 3, 2, 5, null, null, 9], '...aa', { badges: [0, 1, 2, 3, 6] })),
  ] },
  'binary-trees/construction-parents-and-conversion': { run: 'build-pre-in', panels: [
    pic('1', 'The root splits the inorder', 'Preorder starts with the root 3. In the inorder, everything before 3 is the left subtree and everything after it the right one.',
      row([3, 9, 20, 15, 7], 'a....', { label: 'preorder', index: false }), row([9, 3, 15, 20, 7], 'maccc', { label: 'inorder', index: false }), tree([3, 9, 20, null, null, 15, 7], 'amccc')),
    pic('4', 'Fire spreads in all directions', 'With a map to the parents, the tree becomes a graph. Starting at 5, the numbers show when each node is reached.', tree([3, 5, 1, 6, 2, 0, 8], '.x.....', { badges: [1, 0, 2, 1, 1, 3, 3] })),
    pic('5', 'A tree becomes a list', 'The right subtree is moved behind the last node of the left one. What remains is the preorder as a chain.', tree([1, 2, 5, 3, 4, null, 6], '.cxccx'), row([1, 2, 3, 4, 5, 6], '.cccxx', { label: 'as a list', index: false })),
  ] },

  'binary-search-trees/search-path-patterns': { run: 'bst-ceil', panels: [
    pic('2', 'One path, not the whole tree', 'Searching 6: smaller than 8, larger than 3, found. Each comparison removes a whole side.', tree(BST, 'aa--d-')),
    pic('3', 'Remember the last good value', 'The smallest value that is at least 5: 8 would do, then 3 is too small, then 6 is better. Nothing below it, so 6.', tree(BST, 'mc..d.', { badges: ['good', 'too small', '', '', 'better', ''] })),
    pic('5', 'Where two values part', '1 and 6 are both left of 8. At 3 they go different ways, so 3 is their lowest common ancestor.', tree(BST, '.d.aa.')),
  ] },
  'binary-search-trees/inorder-patterns': { run: 'bst-iterator', panels: [
    pic('1', 'Left to right means sorted', 'Read the nodes from left to right as they are drawn, and you have a sorted array.', tree(BST), row([1, 3, 6, 8, 10, 14], 'dddddd', { index: false })),
    pic('3', 'A walk that can pause', 'The stack holds the nodes still to come, the next one on top. An iterator needs nothing else.', tree([7, 3, 15, null, null, 9, 20], 'ma...'), stack('stack', [7, 3])),
    pic('5', 'Two drops reveal the swap', 'A sorted sequence never falls. Here it falls twice: the larger value of the first drop and the smaller one of the last were swapped.', bars([4, 2, 3, 1], 'x..x')),
  ] },
  'binary-search-trees/building-changing-and-validating': { run: 'bst-delete', panels: [
    pic('1', 'New values become leaves', 'Search for 7. The empty place where the search ends is where it belongs.', tree([8, 3, 10, 1, 6, null, 14, null, null, null, 7], 'aa..a.x')),
    pic('3', 'Look at more than the parent', '4 is smaller than its parent 7, but it hangs in the right part of 5. Allowed there: more than 5 and less than 7.', tree([5, 1, 7, null, null, 4, 8], '...x.', { badges: ['', '< 5', '> 5', '5 to 7', '> 7'] })),
    pic('4', 'Balanced from a sorted array', 'The middle value becomes the root, and both halves are built in the same way.', row([1, 2, 3, 4, 5, 6, 7], '.c.a.c.'), tree([4, 2, 6, 1, 3, 5, 7], 'acc....')),
  ] },

  'graphs/traversals-and-grids': { run: 'rotting-oranges', panels: [
    pic('3', 'BFS spreads in rings', 'All neighbours first, then their neighbours. The numbers are the distances from vertex 0.', graph(RINGS, '0-1 0-2 1-3 2-3 3-4', { tones: 'accmd', badges: [0, 1, 1, 2, 3] })),
    pic('5', 'A grid is a graph', 'Each cell is a vertex and touches its four neighbours. Three searches start on new land, so there are three islands.', grid(['1100', '0101', '0001', '1000'], ['aa--', '-a-c', '---c', 'x---'])),
    pic('6', 'Many starts at the same time', 'Put all sources into the queue first. Here there is one, and every cell shows the minute in which it is reached.', grid([[0, 1, 2], [1, 2, '·'], ['·', 3, 4]], ['xcm', 'cm-', '-ad'])),
    pic('8', 'Two colours', 'Neighbours get different colours. If that works for every edge, the graph is bipartite.', graph(RINGS, '0-1 0-2 1-3 2-3 3-4', { tones: 'accac' })),
  ] },
  'graphs/topological-sort-and-directed-cycles': { run: 'topological-sort', panels: [
    pic('1', 'All arrows point forward', 'Put the vertices into a row so that no arrow goes back. That is a possible order for tasks that depend on each other.', graph(DAG, '5-2 5-0 4-0 4-1 2-3 3-1', { directed: true }), row([4, 5, 2, 0, 3, 1], 'dddddd', { index: false })),
    pic('3', 'Start with what waits for nothing', 'The numbers count incoming arrows. 4 and 5 have none, so they can go first. Removing them frees others.', graph(DAG, '5-2 5-0 4-0 4-1 2-3 3-1', { directed: true, badges: [2, 2, 1, 1, 0, 0], tones: '....aa' })),
    pic('4', 'A cycle blocks everyone in it', '0 waits for 2, 2 for 1 and 1 for 0. None of them ever becomes free, so no order exists.', graph(TAIL, '0-1 1-2 2-0 1-3', { directed: true, tones: 'xxx.', lit: 'xxx.' })),
  ] },
  'graphs/shortest-paths': { run: 'dijkstra', panels: [
    pic('2', 'Equal steps: BFS', 'Without weights, the first arrival is the shortest one.', graph(RINGS, '0-1 0-2 1-3 2-3 3-4', { tones: 'accmd', badges: [0, 1, 1, 2, 3] })),
    pic('4', 'Weights: always the closest first', 'The direct way to 1 costs 4, but through 2 it costs only 3. The strong edges are the shortest ways from 0.', graph(KITE, '0-1:4 0-2:1 1-2:2 1-3:1 2-3:5', { tones: 'a...', lit: '.ddd.', badges: [0, 3, 1, 4] })),
    pic('7', 'Bellman-Ford: round by round', 'A chain of three edges, listed in the worst order. After round i, all ways with up to i edges are right.', grid([[0, '∞', '∞', '∞'], [0, 1, '∞', '∞'], [0, 1, 2, '∞'], [0, 1, 2, 3]], ['', '.a', '..a', '...a'], { rowHead: ['start', 1, 2, 3], colHead: ['A', 'B', 'C', 'D'] })),
  ] },
  'graphs/spanning-trees-and-disjoint-sets': { run: 'kruskal', panels: [
    pic('2', 'Prim grows one tree', '0 and 1 are connected. Of the edges that leave the tree, 3, 4 and 5, the cheapest comes next.', graph(BOX, '2-3:1 0-1:2 1-2:3 0-3:4 1-3:5', { tones: 'dd..', lit: '.da..' })),
    pic('3', 'Kruskal joins pieces', 'Cheapest edges first, unless both ends are already connected. Three edges join four vertices for 1 + 2 + 3 = 6.', graph(BOX, '2-3:1 0-1:2 1-2:3 0-3:4 1-3:5', { tones: 'dddd', lit: 'ddd..' })),
    pic('4', 'Shorten the way to the root', 'Every set is a tree and its root is the name. After one search, all nodes on the way point straight at the root.', nest('1<2<3<4>>>', 'd..a', { label: 'before find(4)' }), nest('1<2|3|4>', 'd..a', { label: 'after' })),
  ] },
  'graphs/low-link-and-strong-components': { run: 'bridges', panels: [
    pic('2', 'A bridge has no detour', 'Below each vertex: when it was discovered, and the earliest vertex it can get back to. 3 cannot get back at all, so 1–3 is a bridge.', graph(TAIL, '0-1 1-2 2-0 1-3', { badges: ['0 / 0', '1 / 0', '2 / 0', '3 / 3'], lit: '...x' })),
    pic('3', 'A vertex that holds it together', 'Without vertex 1, vertex 3 is cut off. The others still reach each other.', graph(TAIL, '0-1 1-2 2-0 1-3', { tones: 'axac' })),
    pic('4', 'Strong components', '0, 1 and 2 can all reach each other. From 3 and 4 there is no way back, so each stands alone.', graph(SCC, '0-1 1-2 2-0 1-3 3-4', { directed: true, tones: 'aaacm' })),
  ] },

  'dynamic-programming/dp-fundamentals': { run: 'climbing-stairs', panels: [
    pic('2', 'Start with the recursion', 'Step 4 is reached from 3 or from 2. The same questions turn up again and again.', nest('4<3<2<1|0>|1>|2<1|0>>', '..x...x..')),
    pic('3', 'Remember every answer', 'Before computing, look it up. Each question is then answered only once.', table('ways to reach a step', [[0, 1], [1, 1], [2, 2], [3, 3], [4, 5]], 4)),
    pic('4', 'Or fill the table directly', 'From the small answers to the large ones. Every cell is the sum of the two before it.', row([1, 1, 2, 3, 5, 8], '...cca', { label: 'ways' })),
    pic('6', 'Keep only what is read', 'The next cell needs two old ones. Two variables replace the whole table.', row([1, 1, 2, 3, 5, 8], '---ccx', { ptr: { prev2: 3, prev1: 4, cur: 5 } })),
  ] },
  'dynamic-programming/linear-and-grid-dp': { run: 'unique-paths', panels: [
    pic('2', 'Take it or leave it', 'No two neighbours. At 9: take it with the best up to 2, that is 11, or stay with 7.', row([2, 7, 9, 3, 1], 'd.d.d', { label: 'houses' }), row([2, 7, 11, 11, 12], 'c.a..', { label: 'best so far' })),
    pic('5', 'From above and from the left', 'Every way into a cell comes from one of two neighbours: 3 + 3 = 6 paths.', grid([[1, 1, 1], [1, 2, 3], [1, 3, 6]], ['', '..c', '.ca'])),
    pic('7', 'Squares by their corner', 'The smallest of the three neighbours limits the square. Each number is the side of the largest square that ends there.', grid(['111', '111', '011'], ['', '.aa', '.aa'], { label: 'matrix' }), grid([[1, 1, 1], [1, 2, 2], [0, 1, 2]], ['', '.cc', '.cd'], { label: 'side length' })),
  ] },
  'dynamic-programming/subsequences-and-knapsack': { run: 'dp-knapsack', panels: [
    pic('2', 'Which sums can be reached?', 'Each new number keeps all old sums and adds shifted copies of them.', grid(['●······', '●●·····', '●●●●···', '●●●●●●●'], ['d', 'da', 'ddaa', 'ddddaaa'], { rowHead: ['none', '+1', '+2', '+3'], colHead: [0, 1, 2, 3, 4, 5, 6] })),
    pic('6', 'The direction decides', 'Element 2, one row. From high to low it is used once. From low to high, the new sum 2 is used again and gives 4.', row(['●', '·', '●', '·', '·'], 'd.a..', { label: 'high to low: once' }), row(['●', '·', '●', '·', '●'], 'd.a.x', { label: 'low to high: may repeat' })),
    pic('5', 'Best ratio is not best value', 'Capacity 50. The two items with the best value per weight give 160. Skipping the first one gives 220.', table('weight and value', [[10, 60], [20, 100], [30, 120]]), table('result', [['greedy', 160], ['best', 220]], 'best')),
  ] },
  'dynamic-programming/string-dp': { run: 'dp-lcs', panels: [
    pic('1', 'Two strings make a table', 'Each cell compares two beginnings. Equal letters: one more than the diagonal. Otherwise the better of above and left.',
      grid([[0, 0, 0, 0], [0, 1, 1, 1], [0, 1, 1, 1], [0, 1, 2, 2], [0, 1, 2, 2], [0, 1, 2, 3]], ['', '.a', '', '..a', '', '...a'], { rowHead: ['', 'a', 'b', 'c', 'd', 'e'], colHead: ['', 'a', 'c', 'e'] })),
    pic('4', 'Palindromes are a comparison with the mirror', 'What a string shares with its reverse is a palindrome. For "bbbab" that is "bbbb".', row('bbbab', 'ddd.d', { label: 's', index: false }), row('babbb', 'd.ddd', { label: 'reversed', index: false })),
    pic('7', 'Edit distance', 'From "horse" to "ros". Each cell takes the cheapest of inserting, deleting and replacing. The answer is in the corner: 3.',
      grid([[0, 1, 2, 3], [1, 1, 2, 3], [2, 2, 1, 2], [3, 2, 2, 2], [4, 3, 3, 2], [5, 4, 4, 3]], ['', '', '..a', '', '...a', '...d'], { rowHead: ['', 'h', 'o', 'r', 's', 'e'], colHead: ['', 'r', 'o', 's'] })),
  ] },
  'dynamic-programming/stock-trading': { run: 'dp-stock-iii', panels: [
    pic('1', 'Buy at the lowest price so far', 'For each selling day, only the cheapest day before it matters: 6 − 1 = 5.', bars([7, 1, 5, 3, 6, 4], '.c..d.', { ptr: { buy: 1, sell: 4 } })),
    pic('2', 'Two states', 'On any day you either hold the stock or you do not. Buying and selling switch between the two, waiting changes nothing.', row(['free', 'buy', 'hold', 'hold', 'sell', 'free'], '-ccca-', { index: [1, 2, 3, 4, 5, 6] })),
    pic('3', 'Two transactions', 'Buying at 2 and 0, selling at 6 and 3: 4 + 3 = 7. The number of trades left joins the state.', bars([3, 2, 6, 5, 0, 3], '.aa.cc')),
  ] },
  'dynamic-programming/longest-increasing-subsequence': { run: 'dp-lis-binary-search', panels: [
    pic('1', 'The best chain that ends here', 'For each value: extend the longest chain that ends with something smaller. The largest entry is the answer.',
      row([10, 9, 2, 5, 3, 7, 101, 18], '..dd.d.d', { label: 'values' }), row([1, 1, 1, 2, 2, 3, 4, 4], '......aa', { label: 'length', index: false })),
    pic('3', 'Smallest end for each length', 'When 18 arrives it replaces 101. The chain does not get longer, but it is easier to continue.', row([2, 3, 7, 101], '...x', { label: 'before 18', index: [1, 2, 3, 4] }), row([2, 3, 7, 18], '...d', { label: 'after 18', index: [1, 2, 3, 4] })),
    pic('4', 'Other rules, same idea', 'Replace "is smaller" by "divides": after sorting, 1, 2, 4, 8 is the longest chain.', row([1, 2, 3, 4, 8], 'dd.dd')),
  ] },
  'dynamic-programming/partition-dp': { run: 'dp-burst-balloons', panels: [
    pic('2', 'The order changes the cost', 'Matrices 10×30, 30×5 and 5×60. Multiplying the first two first costs 4500, starting with the last two costs 27000.', nest('4500<AB<A|B>|C>', 'd....', { label: '(A B) C' }), nest('27000<A|BC<B|C>>', 'x....', { label: 'A (B C)' })),
    pic('4', 'Decide which one bursts last', 'If 8 is the last balloon, its neighbours are the two borders, and the balloons before it are a separate problem.', row([1, 3, 1, 5, 8, 1], '-cccx-', { ptr: { left: 0, last: 4, right: 5 } })),
    pic('6', 'Choose the first piece', 'Cut "aab" into palindromes: take "aa" first, then solve the rest. Two pieces, one cut.', row('aab', 'aac')),
    pic('7', 'Turn the question around', 'Not "how many moves for n floors" but "how many floors can m moves cover". With 2 eggs, 4 moves cover 10 floors.', grid([[1, 1], [2, 3], [3, 6], [4, 10]], ['', '', 'cc', '.d'], { rowHead: ['m=1', 2, 3, 4], colHead: ['1 egg', '2'] })),
  ] },

  'tries/trie-fundamentals': { run: 'trie', panels: [
    pic('1', 'Shared beginnings are stored once', '"app", "apple" and "bat". Every node is a prefix, and the coloured ones are complete words.', nest('·<a<p<p<l<e>>>>|b<a<t>>>', '...d.d..d')),
    pic('3', 'Search follows the letters', '"ap" is a path in the trie, but no word ends there: searching fails, asking for a prefix succeeds.', nest('·<a<p<p<l<e>>>>|b<a<t>>>', '.axd.d---')),
    pic('6', 'Every node is a different substring', 'All suffixes of "aba" were inserted. Five nodes below the root: a, ab, aba, b, ba.', nest('·<a<b<a>>|b<a>>', '-ddddd')),
  ] },
  'tries/bit-tries-and-xor': { run: 'trie-max-xor', panels: [
    pic('2', 'Numbers as paths', '2, 5 and 7 with three bits each: 010, 101 and 111. The highest bit is at the top.', nest('·<0<1<0>>|1<0<1>|1<1>>>', '...d..d.d', { badges: ['', '', '', 2, '', '', 5, '', 7] })),
    pic('3', 'Walk to the opposite bit', 'For 5 = 101 the ideal partner is 010. All three opposite bits exist, so the result is 111 = 7.', nest('·<0<1<0>>|1<0<1>|1<1>>>', 'aaad-----')),
    pic('4', 'Let the trie grow', 'Sort the questions by their limit. For the limit 3, only the numbers up to 3 have been inserted.', row([0, 1, 2, 3, 4], 'dddd-', { label: 'limit 3', index: false })),
  ] },
};
