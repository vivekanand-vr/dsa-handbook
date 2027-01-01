// Pictures for the notes on advanced topics.
import { bits, graph, grid, nest, pic, row, type Story, table, tree } from './draw.ts';

export const ADVANCED: Record<string, Story> = {
  'advanced-topics/fenwick-trees': { run: 'fenwick-sum', panels: [
    pic('2', 'Each block ends at its own number', 'Block 6 = 110 in binary has the lowest set bit 2, so it covers two positions: 5 and 6.',
      grid(['●·······', '●●······', '··●·····', '●●●●····', '····●···', '····●●··', '······●·', '●●●●●●●●'], ['', '', '', '', '', '----aa--', '', ''], { rowHead: [1, 2, 3, 4, 5, 6, 7, 8], colHead: [1, 2, 3, 4, 5, 6, 7, 8] })),
    pic('3', 'Reading: remove the lowest bit', 'The first 7 numbers are the blocks 7, 6 and 4. Nothing overlaps and nothing is missing.', row([1, 2, 3, 4, 5, 6, 7, 8], 'ddddccm-', { label: 'block 4, block 6, block 7', index: false }), bits('7 = 4 + 2 + 1', '0111', '.dcm')),
    pic('4', 'Values as positions', 'For 5, 2, 6, 1 from the right: 1, 6 and 2 were seen when 5 arrives. Two of them are smaller.', row([5, 2, 6, 1], 'ammm', { label: 'numbers' }), row([1, 1, 0, 1], 'dd..', { label: 'seen, by value 1, 2, 5, 6', index: [1, 2, 5, 6] })),
  ] },
  'advanced-topics/segment-trees': { run: 'segment-min', panels: [
    pic('1', 'Halves of halves', 'Each node holds the minimum of the elements below it.', tree([2, 2, 3, 5, 2, 6, 3], 'a', { badges: ['0..3', '0..1', '2..3', '0', '1', '2', '3'] })),
    pic('2', 'A range from few pieces', 'Positions 1 to 3 are the leaf 1 and the node 2..3. The leaves below that node are never visited.', tree([2, 2, 3, 5, 2, 6, 3], 'mmd-d--', { badges: ['0..3', '0..1', '2..3', '0', '1', '2', '3'] })),
    pic('3', 'A note for later', 'Add 5 to all four elements. Only the root changes: 4 × 5 = 20. The children hear about it when somebody needs them.', tree([20, 0, 0, 0, 0, 0, 0], 'x', { badges: ['note 5', '', '', '', '', '', ''] })),
  ] },
  'advanced-topics/string-hashing': { run: 'longest-repeat', panels: [
    pic('1', 'Letters as digits', 'With two bits per letter, a window of DNA is one number. Equal numbers mean equal windows.', row('ACG', 'aaa', { index: false }), row(['00', '01', '10'], 'ccc', { label: 'code 6', index: false })),
    pic('2', 'Roll on by one letter', 'Drop b in front, append a behind. The letters in between are not touched.', row('banana', 'xccd', { range: [1, 3] })),
    pic('5', 'Search for the length', 'In "banana", lengths 1 to 3 have a repeat, longer ones do not. Binary search finds the border.', row([1, 2, 3, 4, 5], 'ddd--', { label: 'length', index: false })),
  ] },
  'advanced-topics/modular-arithmetic': { run: 'binomial', panels: [
    pic('2', 'A power by squaring', '2^27: square the base in every round, and multiply where the binary digit is 1.', bits('27 = 16 + 8 + 2 + 1', '11011', 'dd.dd')),
    pic('3', 'Dividing is multiplying', 'Modulo 7: the inverse of 5 is 3, because 5 × 3 = 15 leaves 1. So 10 / 5 becomes 3 × 3 = 9, which leaves 2.', table('modulo 7', [['10', 3], ['1 / 5', 3], ['10 / 5', 2]], '10 / 5')),
    pic('5', 'Mixing two orders', 'Two places of four belong to the left side: 6 ways. Within each side the order stays.', grid(['LLRR', 'LRLR', 'LRRL', 'RLLR', 'RLRL', 'RRLL'], ['aa..', 'a.a.', 'a..a', '.aa.', '.a.a', '..aa'])),
  ] },
  'advanced-topics/binary-lifting': { run: 'lca-lifting', panels: [
    pic('1', 'Long jumps from short ones', 'From node 5: one step gives 4, and two steps give 3. Two steps from there give 1, so four steps give 1.', row([0, 1, 2, 3, 4, 5], '.d.cca', { ptr: { '4 up': 1, '2 up': 3, '1 up': 4 }, index: false })),
    pic('3', 'Where two nodes meet', 'Lift the deeper node first. Then climb with both as long as they are different.', nest('0<1<3<4<5>|6>>|2>', '..dmac')),
    pic('4', 'Up and down', 'The way between the two nodes has 3 edges. The part above the meeting point is not on it.', graph([[0.5, 0.05], [0.5, 0.35], [0.25, 0.65], [0.75, 0.65], [0.25, 0.98]], '0-1 1-2 1-3 2-4', { tones: '-dmam', lit: '.aaa', badges: [0, 1, 2, 2, 3] })),
  ] },
};
