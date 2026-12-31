// Picture stories for the notes on numbers, arrays, strings, lists, stacks and windows.
import { back, bars, bits, grid, links, list, nest, pic, queue, row, spans, stack, table, type Story } from './draw.ts';

const SIEVE = grid(
  [[2, 3, 4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15, 16, 17], [18, 19, 20, 21, 22, 23, 24, 25]],
  ['dd-d-d--', '-d-d---d', '-d---d--'],
);

export const SEQUENCES: Record<string, Story> = {
  'dsa-fundamentals/loops-and-patterns': { panels: [
    pic('1', 'Take one row at a time', 'Row i of a pyramid with n rows holds n − i spaces and then 2i − 1 stars. Those two formulas are the two inner loops.',
      grid(['   *   ', '  ***  ', ' ***** ', '*******'], ['---a---', '--aaa--', '-aaaaa-', 'aaaaaaa'], { rowHead: [1, 2, 3, 4] })),
    pic('5', 'Hollow means: only the border', 'Loop over the full box and print a star when the row or the column is the first or the last one.',
      grid(['*****', '*   *', '*   *', '*****'], ['aaaaa', 'a---a', 'a---a', 'aaaaa'])),
    pic('6', 'Pascal: each entry from the one before', 'In the last row, 4 becomes 6 by 4 · 3 / 2. No factorials and no table.',
      grid([[1, '', '', '', ''], [1, 1, '', '', ''], [1, 2, 1, '', ''], [1, 3, 3, 1, ''], [1, 4, 6, 4, 1]], ['', '', '', '', '.ca..'])),
  ] },
  'dsa-fundamentals/basic-math': { panels: [
    pic('1', 'Peel off the last digit', 'n % 10 reads the last digit and n / 10 removes it. Pushing the digits into a new number reverses it.',
      row([4, 7, 2], '..a', { label: 'n = 472', index: false }), row([2, 7, 4], 'a..', { label: 'reversed', index: false })),
    pic('3', 'Cross out, do not test', 'The sieve removes the multiples of each prime. What is never crossed out is prime.', SIEVE),
    pic('4', 'Divisors come in pairs', '12 = 1 · 12 = 2 · 6 = 3 · 4. Searching up to √12 finds the smaller one of each pair, and the partner comes for free.',
      row([1, 2, 3, 4, 6, 12], 'acmmca', { index: false })),
    pic('5', 'Euclid shrinks the pair', 'Replace (a, b) by (b, a % b). The greatest common divisor never changes, and at (6, 0) it can be read off.',
      list('gcd(48, 18)', ['48, 18', '18, 12', '12, 6', '6, 0'], '...d')),
  ] },
  'dsa-fundamentals/recursion-basics': { panels: [
    pic('2', 'Every call waits for the next one', 'sum(3) cannot finish before sum(2). The calls pile up until the base case answers, then they return from the top down.',
      stack('call stack', ['sum(3)', 'sum(2)', 'sum(1)', 'sum(0)'])),
    pic('3', 'Before or after the call', 'Printing before the call counts down. Printing after it counts up, because the deepest call prints first.',
      row([3, 2, 1], 'aaa', { label: 'print, then call', index: false }), row([1, 2, 3], 'ccc', { label: 'call, then print', index: false })),
    pic('6', 'Two calls repeat work', 'f(3) is computed twice and f(2) three times. Storing the answers turns this tree into a straight line.',
      nest('f5<f4<f3<f2|f1>|f2>|f3<f2|f1>>', '..ax.xax')),
  ] },

  'sorting-algorithms/simple-sorts': { run: 'insertion-sort', panels: [
    pic('2', 'Bubble sort', 'Swapping neighbours carries the largest value to the end. After each pass, one more value on the right is final.', bars([1, 4, 2, 5], '.cad')),
    pic('3', 'Selection sort', 'The left part is final. Search the rest for its smallest value and swap that to the front, once per round.', bars([1, 3, 7, 4, 5], 'dd.a.')),
    pic('4', 'Insertion sort', 'The left part is sorted, but not final. The next value slides left until it meets something that is not larger.', bars([3, 5, 7, 2], 'mmma', { ptr: { key: 3 } })),
  ] },
  'sorting-algorithms/divide-and-conquer-sorts': { run: 'merge-sort', panels: [
    pic('2', 'Merging needs only two fronts', 'Both halves are sorted, so the next value is one of the two fronts. On a tie the left one goes first, which keeps the sort stable.',
      row([2, 5, 8], '-a.', { label: 'left' }), row([1, 5, 9], '-c.', { label: 'right' }), row([1, 2], 'dd', { label: 'merged', index: false })),
    pic('3', 'log n levels, n work on each', 'Every level of the tree holds all n values once. Halving reaches single values after log n levels.', nest('5 2 8 1<5 2<5|2>|8 1<8|1>>', '.a..c..')),
    pic('4', 'Partitioning puts one value in its final place', 'Smaller values stand to the left of the pivot 4, larger ones to the right. Neither side has to look at the other again.', row([1, 3, 2, 4, 7, 9, 5, 6], 'cccdaaaa', { ptr: { pivot: 3 } })),
    pic('6', 'Three parts for equal values', 'Everything equal to the pivot is finished at once. An array full of duplicates becomes the best case.', row(['<', '<', '=', '=', '?', '?', '>'], 'ccdd..a', { ptr: { lt: 2, i: 4, gt: 5 } })),
  ] },

  'arrays/subarrays': { run: 'longest-sum-k', panels: [
    pic('1', 'A subarray has no gaps', 'Two numbers describe it: where it starts and where it ends.', row([3, 1, 4, 1, 5], '.aaa.', { range: [1, 3], ptr: { i: 1, j: 3 } })),
    pic('2', 'A subsequence may skip', '3, 4, 5 keeps the order but jumps over values. That is a different kind of problem.', row([3, 1, 4, 1, 5], 'c.c.c')),
    pic('3', 'Counting them', 'Each cell is one pair of start and end. For n = 4 there are 4 + 3 + 2 + 1 = 10, in general n(n + 1) / 2.',
      grid([[1, 1, 1, 1], ['', 1, 1, 1], ['', '', 1, 1], ['', '', '', 1]], ['aaaa', '-aaa', '--aa', '---a'], { rowHead: ['i=0', 1, 2, 3], colHead: ['j=0', 1, 2, 3] })),
  ] },
  'arrays/prefix-sum': { run: 'subarray-sum-count', panels: [
    pic('1', 'One subtraction instead of a loop', 'The sum of the marked block is the total up to its end minus the total before its start: 10 − 2 = 8.',
      row([2, 4, 1, 3, 5], '.mmm.', { label: 'arr' }), row([2, 6, 7, 10, 15], 'c..a.', { label: 'prefix sums' })),
    pic('4', 'Ask the map for the missing part', 'Looking for sum 8 at a total of 10, some earlier total must have been 2. The map remembers which totals occurred.',
      row([2, 4, 1, 3], '.aaa', { label: 'k = 8, total = 10' }), table('totals seen so far', [[0, '×1'], [2, '×1'], [6, '×1'], [7, '×1']], 2)),
    pic('8', 'In two dimensions', 'Take the whole block, subtract the strip above and the strip on the left, and add the corner back, because it was subtracted twice.',
      grid([['+', '−', '−'], ['−', '', ''], ['−', '', '']], ['xcc', 'caa', 'caa'])),
    pic('9', 'The inverse: a difference array', 'To add 3 to a whole range, write +3 at its start and −3 just behind it. Running totals fill in the rest.',
      row([0, '+3', 0, 0, '−3'], '.a..c', { label: 'difference' }), row([0, 3, 3, 3, 0], '.ddd.', { label: 'running total' })),
  ] },
  'arrays/kadanes-algorithm': { run: 'kadane', panels: [
    pic('2', 'Extend or start again', 'At each value: is the block so far worth taking along? A negative total only makes things worse, so drop it.',
      row([-2, 1, -3, 4, -1, 2, 1, -5, 4], '...aaaa..', { label: 'arr' }), row([-2, 1, -2, 4, 3, 5, 6, 1, 5], '...m..d..', { label: 'best sum ending here' })),
    pic('5', 'All values negative', 'The answer is the largest single value. Starting the best sum at 0 would claim an empty block.', row([-5, -2, -8, -1], '...d')),
    pic('8', 'Products need two numbers', 'A negative value turns the smallest product into the largest. So carry both: −48 · −1 = 48.',
      row([2, 3, -2, 4, -1], '....a', { label: 'arr' }), row([2, 6, -2, 4, 48], '....d', { label: 'largest product ending here' }), row([2, 3, -12, -48, -4], '...c.', { label: 'smallest product ending here' })),
  ] },
  'arrays/two-pointers': { run: 'sort-colors', panels: [
    pic('3', 'From both ends', 'In a sorted array, 1 + 9 is more than the target 9. No partner of 9 can be small enough, so 9 is out.', row([1, 3, 4, 6, 9], 'a...c', { label: 'target 9', ptr: { left: 0, right: 4 } })),
    pic('4', 'Fast and slow', 'The fast pointer reads everything. The slow one marks where the kept part ends. Here duplicates were removed in place.', row([1, 2, 3, 2, 2, 3, 4], 'ddd---a', { ptr: { slow: 2, fast: 6 } })),
    pic('7', 'Three regions', 'Zeros on the left, ones after them, twos on the right. Only the cells from mid to high are still unknown.', row([0, 0, 1, 1, 2, 0, 2], 'ccmm..d', { ptr: { low: 2, mid: 4, high: 5 } })),
  ] },
  'arrays/boyer-moore-voting': { run: 'majority-element', panels: [
    pic('2', 'Different values cancel out', 'Remove pairs of different values, one colour per pair. A majority has more members than all others together, so one of it is left.', row([2, 2, 1, 1, 1, 2, 2], 'accaxxd')),
    pic('3', 'Two variables do it', 'The same value adds a vote, a different one takes a vote. At zero votes, the next value becomes the candidate.',
      row([2, 2, 1, 1, 1, 2, 2], '......a', { label: 'arr' }), row([2, 2, 2, 2, 1, 1, 2], '....x.x', { label: 'candidate', index: false }), row([1, 2, 1, 0, 1, 0, 1], '', { label: 'votes', index: false })),
    pic('5', 'Check the survivor', 'Without a majority, someone still survives: here it is 3, with one of three votes. Count once more if a majority is not promised.', row([1, 2, 3], '..x')),
  ] },

  'binary-search/binary-search-fundamentals': { run: 'binary-search', panels: [
    pic('1', 'One look removes half', 'The middle value 16 is smaller than the target 23, and everything left of it is smaller still.', row([2, 5, 8, 12, 16, 23, 38, 56], '-----...', { label: 'target 23', ptr: { mid: 4, low: 5, high: 7 } })),
    pic('2', 'It is always no, no, yes, yes', 'Every binary search looks for the border between two answers. If the answers can flip back and forth, it does not work.', row(['no', 'no', 'no', 'yes', 'yes', 'yes'], '---daa', { ptr: { 'first yes': 3 } })),
    pic('8', 'Twenty steps for a million', 'Each step halves what is left, so doubling the input costs only one more step.', list('values left', ['1000000', '500000', '250000', '…', '2', '1'], '.....d')),
  ] },
  'binary-search/bounds-floor-and-ceil': { run: 'bs-first-last', panels: [
    pic('1', 'Two borders around a value', 'The lower bound is the first value that is not smaller than 8. The upper bound is the first one that is larger. Their distance is the count.', row([5, 7, 7, 8, 8, 10], '...aa.', { ptr: { lower: 3, upper: 5 } })),
    pic('5', 'The place to insert', 'The lower bound also says where a missing value belongs: 2 goes to index 1.', row([1, 3, 5, 6], '.a..', { label: 'insert 2', ptr: { here: 1 } })),
    pic('6', 'Floor and ceil', 'For 6, the floor is the last value that is not larger and the ceil the first that is not smaller. Remember a good value and keep looking.', row([1, 3, 5, 9], '..mc', { label: 'x = 6', ptr: { floor: 2, ceil: 3 } })),
  ] },
  'binary-search/rotated-sorted-arrays': { run: 'rotated-search', panels: [
    pic('1', 'Two climbs with one drop', 'Rotation cuts a sorted array into two sorted parts.', bars([4, 5, 6, 7, 1, 2, 3], 'aaaaccc')),
    pic('2', 'One half is always in order', 'The drop lies in only one half. In the sorted half, two comparisons tell whether the target is inside.', bars([4, 5, 6, 7, 1, 2, 3], 'mmmm...', { ptr: { low: 0, mid: 3, high: 6 } })),
    pic('5', 'Follow the drop to the minimum', 'The middle value 7 is larger than the last value 3, so the drop, and the minimum behind it, are on the right.', bars([4, 5, 6, 7, 1, 2, 3], '---cd.c', { ptr: { mid: 3, high: 6 } })),
  ] },
  'binary-search/implicit-monotonic-conditions': { run: 'bs-peak', panels: [
    pic('2', 'Walk uphill', 'The right neighbour is higher, so there must be a peak on the right: the values rise and cannot rise past the end.', bars([1, 3, 5, 7, 6, 2], '..ad..', { ptr: { mid: 2 } })),
    pic('3', 'The single value shifts the pairs', 'Before it, pairs start at even positions. After it, they start at odd ones. That is a yes / no border.', row([1, 1, 2, 2, 3, 4, 4], 'aaaadcc')),
    pic('4', 'Count what is missing', 'At index i a full sequence would hold i + 1. The difference tells how many numbers are missing so far, and it never falls.',
      row([2, 3, 4, 7, 11], '....a', { label: 'arr' }), row([1, 1, 1, 3, 6], '....a', { label: 'missing before it', index: false })),
  ] },
  'binary-search/binary-search-on-answers': { run: 'bs-koko', panels: [
    pic('2', 'Search the answers, not the array', 'Piles 3, 6, 7, 11 within 8 hours: speeds 1 to 3 are too slow, from 4 on everything works. The first that works is the answer.', row([1, 2, 3, 4, 5, 6, 7, 8], '---daaaa', { label: 'eating speed', index: false })),
    pic('7', 'Is this limit enough?', 'With a limit of 18, fill each part as far as it goes. Two parts are enough, so 18 is possible for two workers.', row([7, 2, 5, 10, 8], 'aaacc', { label: 'limit 18: 14 + 18' })),
    pic('8', 'As far apart as possible', 'Three cows with a distance of at least 3: take the first stall, then each next one that is far enough away.', row([1, 2, 4, 8, 9], 'a.aa.', { label: 'stalls' })),
  ] },
  'binary-search/bs-on-2d-and-two-arrays': { run: 'bs-matrix-ii', panels: [
    pic('3', 'A matrix as one long row', 'If each row continues where the last one ended, index i is row i / cols and column i % cols.', grid([[1, 3, 5], [7, 9, 11], [13, 15, 17]], ['---', '-a.', '...'])),
    pic('4', 'The staircase', 'Start in the top right corner. Too large: the column is out. Too small: the row is out. Searching 6 takes five steps.', grid([[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], ['.ccc', '.c..', '.d..', ''])),
    pic('7', 'Cut both arrays', 'The left parts hold half of all values. The cut is right when 3 ≤ 6 and 4 ≤ 8. The median is the largest value on the left, 4.', row([1, 3, 8], 'aa.', { label: 'A', index: false }), row([2, 4, 6, 9], 'ad..', { label: 'B', index: false })),
  ] },

  'strings/kmp-and-lps': { run: 'lps', panels: [
    pic('2', 'Keep what already matched', 'Five letters matched before the b met a c. The matched part "aabaa" ends with "aa" and also starts with it, so two letters are still good.',
      row('aabaac', 'dddddx', { label: 'text', index: false }), row('aabaaba', 'dddddc.', { label: 'pattern', index: false }), row('aabaaba', 'mm.....', { label: 'pattern again, two letters already matched', index: false })),
    pic('3', 'What the table says', 'For each position: how long is the longest beginning that is also an ending here?', row('aabaaba', 'aaaa...', { label: 'pattern' }), row([0, 1, 0, 1, 2, 3, 4], '......d', { label: 'lps', index: false })),
    pic('8', 'The table knows the period', 'Seven letters, the last value is 4, so the string repeats every 7 − 4 = 3 letters.', row('aabaaba', 'aaacccm')),
  ] },

  'linked-list/singly-linked-list': { run: 'reverse-list', panels: [
    pic('2', 'Each node knows only the next one', 'There is no index. To reach the third node, follow two arrows.', links([1, 2, 3], { head: 0 }, 'a..')),
    pic('6', 'Insert: new arrow first', 'Point the new node at the rest of the list, and only then the old node at the new one. The other way round loses the rest.', links([1, 2, 9, 3], { curr: 1, 'new': 2 }, '..x.')),
    pic('8', 'A dummy in front', 'With an extra node before the head, the first real node is no longer a special case.', links(['D', 1, 2, 3], { dummy: 0, head: 1 }, '-...')),
    pic('11', 'Reverse with three pointers', 'Left of curr the arrows already point back. Remember the next node before turning the arrow.', links([1, 2, 3, 4], { prev: 1, curr: 2, next: 3 }, 'dda.', { next: [null, 0, 3, null] })),
  ] },
  'linked-list/doubly-linked-list': { run: 'dll-insert', panels: [
    pic('2', 'Arrows in both directions', 'If a points forward to b, then b points back to a. Every change has to keep that true.', links([1, 2, 3], { head: 0 }, '', { prev: back(3) })),
    pic('6', 'Unlink in one step', 'The node knows both neighbours. They are joined to each other and the node drops out, without a walk.', links([1, 2, 3], { x: 1 }, 'a-a', { next: [2, 2, null], prev: [null, 0, 0] })),
    pic('8', 'Guards at both ends', 'With a fixed node at each end, every real node has two neighbours, and no null checks are needed.', links(['H', 5, 7, 'T'], {}, '-..-', { prev: back(4) })),
  ] },
  'linked-list/tortoise-and-hare': { run: 'cycle-detection', panels: [
    pic('3', 'Find the middle', 'The hare walks twice as fast. When it reaches the end, the tortoise is halfway.', links([1, 2, 3, 4, 5], { slow: 2, fast: 4 }, '..a.c')),
    pic('4', 'Inside a loop they meet', 'The hare gains one node per step, so it cannot jump past the tortoise.', links([1, 2, 3, 4, 5], { slow: 3, fast: 3 }, '...x.', { next: [1, 2, 3, 4, 2] })),
    pic('6', 'Where does the loop start?', 'Put one pointer back to the head and move both one step at a time. They meet at the entrance.', links([1, 2, 3, 4, 5], { 'from head': 0, 'from meeting': 3 }, 'a.dc.', { next: [1, 2, 3, 4, 2] })),
    pic('8', 'Same speed, head start', 'They stay k = 2 nodes apart. When fast walks off the end, slow stands on the second node from the end.', links([1, 2, 3, 4, 5, 6], { slow: 3, fast: 5 }, '...a.c')),
  ] },

  'recursion/recursion-fundamentals': { run: 'reverse-stack', panels: [
    pic('3', 'The call stack', 'Each call keeps its own variables and waits. The one on top is the only one that runs.', stack('running: f(1)', ['f(4)', 'f(3)', 'f(2)', 'f(1)'])),
    pic('5', 'On the way down or on the way back', 'Work placed before the call happens in order. Work after it happens in reverse order.', row([1, 2, 3], 'aaa', { label: 'work, then call', index: false }), row([3, 2, 1], 'ccc', { label: 'call, then work', index: false })),
    pic('7', 'Halve the problem', 'x¹³ needs only x⁶, x⁶ needs x³, x³ needs x¹. Four calls instead of thirteen.', nest('x¹³<x⁶<x³<x¹>>>', '...d')),
  ] },
  'recursion/backtracking': { run: 'n-queens', panels: [
    pic('2', 'All choices form a tree', 'Each level decides one position. A path from the top to a leaf is one complete answer.', nest('·<1<12|13>|2<21|23>|3<31|32>>', '.ad..')),
    pic('5', 'Dead end: undo and go on', 'Two queens stand, and every square of the third row is attacked. Take the second queen back and try the next square.', grid(['Q···', '··Q·', '××××', '····'], ['a...', '..x.', 'cccc', ''])),
    pic('4', 'One complete answer', 'No row, column or diagonal is shared. The search keeps this one and continues for more.', grid(['·Q··', '···Q', 'Q···', '··Q·'], ['.d..', '...d', 'd...', '..d.'])),
  ] },
  'recursion/subsequence-patterns': { run: 'subset-sums', panels: [
    pic('2', 'Take it or skip it', 'Two branches per element. With the elements 1 and 2, the four leaves are the four subsets.', nest('∅<1<1,2|1>|∅<2|∅>>', '..dd.dd')),
    pic('3', 'Which one comes next?', 'Here every node is an answer, and a node only adds elements that stand further right.', nest('∅<1<1,2<1,2,3>|1,3>|2<2,3>|3>', 'dddddddd')),
    pic('5', 'i or i + 1', 'Staying on the same index allows an element again. Moving on uses each element once.', row([2, 3, 6, 7], 'a...', { label: 'may repeat: continue at i', ptr: { next: 0 } }), row([2, 3, 6, 7], '-a..', { label: 'once: continue at i + 1', ptr: { next: 1 } })),
  ] },
  'recursion/duplicates-and-pruning': { run: 'subsets-ii', panels: [
    pic('3', 'Skip equal values on the same level', 'After sorting, the second 2 would start the same subsets as the first one. Below the first 2, however, it is welcome.', nest('∅<1<1,2<1,2,2>>|2<2,2>|2>', '......-')),
    pic('7', 'Stop when it cannot fit', 'With 5 left to fill, 6 is too large, and in a sorted list so is everything after it.', row([2, 3, 6, 7], 'aa--', { label: 'still needed: 5' })),
    pic('8', 'Test before the call', 'A branch that is already wrong is never entered. Cutting near the top removes everything below it.', nest('·<ok<ok|✗>|✗>', '.dd--')),
  ] },
  'recursion/constrained-generation': { run: 'parentheses', panels: [
    pic('3', 'Only valid steps', 'A closing bracket is allowed only while one is open. Every leaf is then valid, and nothing has to be filtered.', nest('·<(<((<(()<(())>>|()<()(<()()>>>>>', '....d..d')),
    pic('2', 'Remember just enough', 'No two ones in a row: the last digit is all the rule needs. Five of the eight strings of length 3 remain.', list('n = 3', ['000', '001', '010', '100', '101'], 'ddddd')),
    pic('4', 'One set per position', 'For the keys 2 and 3, choose one letter from each. 3 · 3 = 9 words.', table('keys', [[2, 'a b c'], [3, 'd e f']]), list('words', ['ad', 'ae', 'af', 'bd', '…'], 'ddd')),
  ] },

  'bit-manipulation/bitwise-operators-basics': { run: 'kth-bit', panels: [
    pic('1', 'A number is a row of switches', '13 = 8 + 4 + 1. Each position is worth twice the one to its right.', bits('13', '00001101', '....aa.a')),
    pic('3', 'Compare column by column', 'AND keeps what both have. XOR keeps what only one has.', bits('12', '1100', 'aa..'), bits('10', '1010', 'c.c.'), bits('12 & 10 = 8', '1000', 'd...'), bits('12 ^ 10 = 6', '0110', '.dd.')),
    pic('4', 'Shifting multiplies', 'One step to the left doubles the number: 5 becomes 10. One step to the right halves it.', bits('5', '00101', '..a.a'), bits('5 << 1 = 10', '01010', '.a.a.')),
  ] },
  'bit-manipulation/bit-masking-techniques': { run: 'power-of-two', panels: [
    pic('1', 'A mask picks one position', '1 << 2 has a single one, at position 2. Combined with a number, it touches only that bit.', bits('1 << 2', '00000100', '.....a..')),
    pic('2', 'Set a bit', '9 | 4 switches bit 2 on and leaves all others alone.', bits('9', '1001'), bits('mask 4', '0100', '.a..'), bits('9 | 4 = 13', '1101', '.x..')),
    pic('4', 'Powers of two have one single one', 'Subtracting 1 flips it and fills everything below. The two numbers share no bit, so AND gives 0.', bits('8', '1000', 'a...'), bits('7', '0111', '.ccc'), bits('8 & 7 = 0', '0000')),
  ] },
  'bit-manipulation/counting-set-bits': { run: 'set-bits', panels: [
    pic('3', 'Remove the lowest one', 'n & (n − 1) deletes exactly the rightmost one. Count how often that works.', bits('12', '1100', '.x..'), bits('11', '1011'), bits('12 & 11 = 8', '1000', 'd...')),
    pic('5', 'Count by columns', 'Written below each other, every bit position is one in exactly half of the numbers 0 to 7. That gives 3 · 4 = 12 ones without looking at a single number.',
      grid(['00001111', '00110011', '01010101'], ['....aaaa', '..aa..aa', '.a.a.a.a'], { rowHead: [4, 2, 1], colHead: [0, 1, 2, 3, 4, 5, 6, 7] })),
    pic('2', 'The slow way', 'Checking all 32 positions costs the same for 1 as for a billion. The trick above costs one step per one.', bits('1', '00000001', '-------a')),
  ] },
  'bit-manipulation/xor-properties-and-applications': { run: 'two-odd', panels: [
    pic('2', 'Pairs vanish', 'x ^ x = 0, and the order does not matter. What stands alone is left over: 4.', row([4, 1, 2, 1, 2], 'd----', { index: false })),
    pic('3', 'Two leftovers', 'All together give 4 ^ 14. Any one in it is a position where the two differ. It splits the numbers into two groups with one leftover each.', bits('4', '0100'), bits('14', '1110'), bits('4 ^ 14 = 10', '1010', 'a.x.')),
    pic('4', 'Distance between two numbers', 'XOR marks the positions that differ. From 10 to 7 it takes three flips.', bits('10', '1010'), bits('7', '0111'), bits('10 ^ 7', '1101', 'xx.x')),
  ] },
  'bit-manipulation/advanced-bit-tricks': { run: 'fast-pow', panels: [
    pic('2', 'Every number is a subset', 'Read each bit as yes or no. Counting from 0 to 7 lists all subsets of three elements.', table('subsets of a, b, c', [['000', 'none'], ['001', 'a'], ['010', 'b'], ['011', 'a b'], ['100', 'c'], ['101', 'a c'], ['110', 'b c'], ['111', 'a b c']], '101')),
    pic('3', 'Divide by doubling', '29 / 3: the largest doubling that fits is 3 · 8 = 24, then 3 · 1 = 3 fits into the remaining 5. So the answer is 8 + 1 = 9.', table('3 shifted', [['×1', 3], ['×2', 6], ['×4', 12], ['×8', 24]], '×8')),
    pic('4', 'The exponent in binary', '13 = 8 + 4 + 1, so x¹³ = x⁸ · x⁴ · x¹. Squaring produces each of these powers from the one before.', bits('exponent 13', '1101', 'aa.a')),
  ] },
  'bit-manipulation/sieve-and-number-theory': { run: 'sieve', panels: [
    pic('1', 'Divide until nothing is left', '60 = 2 · 2 · 3 · 5. If a factor above √n remains at the end, it is prime.', nest('60<2|30<2|15<3|5>>>', '.d.d.dd')),
    pic('3', 'The sieve', 'Start at 2 and cross out its multiples, then do the same for 3, and so on. Primes stay.', SIEVE),
    pic('4', 'Remember the smallest factor', 'With one stored factor per number, any number is taken apart by looking up and dividing.', row([2, 3, 2, 5, 2, 7, 2, 3, 2], '', { label: 'smallest prime factor of 2 … 10', index: [2, 3, 4, 5, 6, 7, 8, 9, 10] })),
  ] },

  'stacks-and-queues/stack-and-queue-fundamentals': { run: 'circular-queue', panels: [
    pic('1', 'Two rules', 'A stack gives back the newest item first. A queue gives back the oldest.', stack('stack', [1, 2, 3]), queue('queue', [1, 2, 3])),
    pic('3', 'The array as a ring', 'When the end is reached, the queue continues at index 0. The remainder operator does the wrapping.', { k: 'array', cells: [{ id: 0, v: 9 }, { id: 1, v: '', hole: true }, { id: 2, v: '', hole: true }, { id: 3, v: 7 }, { id: 4, v: 8 }], tones: { 3: 'active', 0: 'change' }, ptr: { front: 3, back: 0 } }),
    pic('6', 'Pour one stack into another', 'Pouring reverses the order. What came in first is now on top, so two stacks behave like a queue.', stack('in', [1, 2, 3]), stack('out', [3, 2, 1])),
  ] },
  'stacks-and-queues/stack-matching-and-auxiliary-stacks': { run: 'balanced-brackets', panels: [
    pic('2', 'The last one opened closes first', 'The next character is ")". It has to match the top of the stack, and it does.', row('{[()]}', 'mmma..', { ptr: { next: 3 } }), stack('open', ['{', '[', '('])),
    pic('3', 'Collisions', 'The asteroid −5 flies left and meets 10. It is smaller, so it is destroyed and the stack stays as it is.', stack('survivors', [5, 10]), row([-5], 'x', { label: 'arrives', index: false })),
    pic('4', 'A second stack for the minimum', 'Beside each value, store the smallest value up to there. Popping both keeps the minimum right at all times.', stack('values', [5, 2, 7]), stack('minimum', [5, 2, 2])),
  ] },
  'stacks-and-queues/expression-conversions': { run: 'infix-to-postfix', panels: [
    pic('1', 'Three ways to write it', 'The operator stands between, before or after its operands. Only the first needs brackets and priorities.', row('a+b*c', '.c.a.', { label: 'infix', index: false }), row('+a*bc', 'c.a..', { label: 'prefix', index: false }), row('abc*+', '...ac', { label: 'postfix', index: false })),
    pic('4', 'Operators wait on a stack', 'After reading a + b *, the operands are written. The * is on top because it binds tighter, and leaves first.', row('ab', 'dd', { label: 'output', index: false }), stack('operators', ['+', '*'])),
    pic('6', 'All three describe one tree', 'Reading the tree in preorder, inorder or postorder gives the three notations.', nest('+<a|*<b|c>>', 'c.a..')),
  ] },
  'stacks-and-queues/monotonic-stack': { run: 'next-greater', panels: [
    pic('1', 'Keep only useful candidates', 'Looking for the next smaller value from right to left. When 8 arrives, 5 on top is the answer, and 25 left long ago.', row([4, 8, 5, 2, 25], '.a...', { ptr: { i: 1 } }), stack('candidates', [2, 5])),
    pic('6', 'A circle is the array twice', 'Reading it a second time lets the last 1 find the 2 at the front.', row([1, 2, 1, 1, 2, 1], '..a-c-', { label: '[1, 2, 1] in a circle', index: [0, 1, 2, 0, 1, 2] })),
    pic('10', 'Rectangles in a histogram', 'Each bar stretches until something lower stands in the way. The bar of height 5 reaches over two columns: area 10.', bars([2, 1, 5, 6, 2, 3], '.cddc.', { range: [2, 3] })),
  ] },
  'stacks-and-queues/monotonic-deque': { run: 'window-max', panels: [
    pic('4', 'The front is the maximum', 'Values in the deque fall from front to back. The largest of the window is always at the front.', row([1, 3, -1, -3, 5, 3], '.aaa..', { range: [1, 3] }), queue('deque', [3, -1, -3])),
    pic('5', 'A larger value clears the back', 'When 5 arrives, the smaller values before it can never be the maximum again. They all go.', row([1, 3, -1, -3, 5, 3], '..aax.', { range: [2, 4] }), queue('deque', [5])),
    pic('6', 'Indices know when they expire', 'Storing the index shows when the front has left the window: index 1 is out once the window starts at 2.', row([1, 3, -1, -3, 5, 3], '.-aaa.', { range: [2, 4], ptr: { expired: 1 } })),
  ] },

  'sliding-window-and-two-pointers/sliding-window': { run: 'longest-unique', panels: [
    pic('1', 'A window that slides', 'The right end takes a letter in, the left end lets letters go. "wke" is the longest part without repeats.', row('pwwkew', '..aaa.', { range: [2, 4], ptr: { left: 2, right: 4 } })),
    pic('9', 'Fixed width: one in, one out', 'The sum moves from 8 to 7 by adding the 1 on the right and removing the 2 on the left.', row([2, 1, 5, 1, 3, 2], 'caaa..', { label: 'k = 3', range: [1, 3] })),
    pic('7', 'Exactly k by subtraction', 'Counting "exactly 2" directly is hard. "At most 2" minus "at most 1" is easy: 12 − 5 = 7.', row([1, 2, 1, 2, 3], '', { label: 'different values' }), table('subarrays', [['at most 2', 12], ['at most 1', 5], ['exactly 2', 7]], 'exactly 2')),
  ] },
  'sliding-window-and-two-pointers/two-pointers': { run: 'three-sum', panels: [
    pic('3', 'Converging', 'The array is sorted. If the sum is too small, only the left pointer can help. If it is too large, only the right one.', row([1, 3, 4, 6, 9], 'a...c', { ptr: { left: 0, right: 4 } })),
    pic('4', 'Fast and slow', 'One pointer reads, the other writes. Everything up to slow is the finished result.', row([1, 2, 3, 2, 2, 3, 4], 'ddd---a', { ptr: { slow: 2, fast: 6 } })),
    pic('6', 'One pointer per sequence', 'Compare the two fronts and move the pointer of the smaller one.', row([1, 4, 7], '-a.', { label: 'A', ptr: { i: 1 } }), row([2, 3, 8], '-c.', { label: 'B', ptr: { j: 1 } })),
    pic('7', 'From the centre outwards', 'A palindrome is the same on both sides of its centre. Grow while the two ends agree.', row('babad', 'cac..', { range: [0, 2], ptr: { centre: 1 } })),
  ] },

  'greedy-algorithms/scheduling-and-sequencing': { run: 'activity-selection', panels: [
    pic('5', 'The earliest finish wins', 'Whatever ends first leaves the most room. The long one overlaps with what is already chosen and is left out.', spans('sorted by finish', 9, [[1, 2], [3, 4], [0, 6], [5, 7], [8, 9]], 'dd-dd')),
    pic('6', 'As late as the deadline allows', 'The best paid job goes first and takes the last free slot before its deadline. Early slots stay free for urgent jobs.', row([20, 30, 50], 'aad', { label: 'profit per time slot', index: [1, 2, 3] })),
    pic('9', 'Cooldown makes gaps', 'Tasks A and B three times each, with two steps of rest between equal tasks. The last round needs no gap: 8 steps.', row('AB·AB·AB', 'ac-ac-ac')),
    pic('10', 'Where greedy fails', 'Capacity 50, items cannot be cut. Taking the best value per weight first gives 160, the best choice is 220.', table('weight and value', [[10, 60], [20, 100], [30, 120]]), table('result', [['greedy', 160], ['best', 220]], 'best')),
  ] },
  'greedy-algorithms/interval-problems': { run: 'insert-interval', panels: [
    pic('4', 'Merge what overlaps', 'Sorted by start, each interval either touches the last one or begins a new block.', spans('before', 18, [[1, 3], [2, 6], [8, 10], [15, 18]], 'aa..'), spans('after', 18, [[1, 6], [8, 10], [15, 18]], 'd..')),
    pic('5', 'Insert one more', 'The new interval 4 to 8 swallows everything it touches and becomes 3 to 10.', spans('before, new one last', 16, [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16], [4, 8]], '.ccc.a'), spans('after', 16, [[1, 2], [3, 10], [12, 16]], '.d.')),
    pic('7', 'How many at once?', 'Between 4 and 5 all three are running. A sweep adds 1 at each start and subtracts 1 at each end.', spans('three meetings', 8, [[1, 5], [2, 6], [4, 8]], 'aaa')),
  ] },
};
