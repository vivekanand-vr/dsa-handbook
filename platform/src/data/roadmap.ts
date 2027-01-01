// The order of topics in the study guide. Every topic with patterns appears in exactly one stage.
/** extra: only for contests. Left out of the A2Z tracker, of time estimates, and of practice sets unless chosen. */
export type Stage = { title: string; topics: string[]; why: string; ready: string; extra?: boolean };
export const STAGES: Stage[] = [
  { title: 'Foundations', topics: ['dsa-fundamentals', 'sorting-algorithms'],
    why: 'Loops, simple recursion and sorting are used in everything that follows. Read the complexity guide alongside: without it you cannot judge whether an idea is good enough.',
    ready: 'You can write merge sort from an empty file and say why it takes n log n.' },
  { title: 'Arrays and search', topics: ['arrays', 'binary-search', 'strings'],
    why: 'Prefix sums, two pointers and binary search return in trees, graphs and DP. No other stage pays back as much.',
    ready: 'Given an array problem, you can say within two minutes whether sorting, a hash map, prefix sums or two pointers fits, and why the others do not.' },
  { title: 'Windows, lists and stacks', topics: ['sliding-window-and-two-pointers', 'linked-list', 'stacks-and-queues'],
    why: 'Here you learn to keep a rule true while moving: the rule of a window, of a chain of pointers, of a stack.',
    ready: 'You can say in one sentence what stays true in every round of your loop, and reverse a list without drawing it.' },
  { title: 'Recursion and bits', topics: ['recursion', 'bit-manipulation'],
    why: 'Trees, graphs and DP are recursion with a structure around it. Do not start them before "take or skip" feels natural.',
    ready: 'You can draw the call tree of a subset problem and give its size before you write code.' },
  { title: 'Trees, heaps and greedy', topics: ['binary-trees', 'binary-search-trees', 'heaps', 'greedy-algorithms'],
    why: 'Trees make recursion visible. Heaps and greedy belong together, because many greedy methods need the smallest element again and again.',
    ready: 'For a tree problem, you decide first what a call returns to its parent. For a greedy idea, you look for a counterexample first.' },
  { title: 'Graphs and tries', topics: ['graphs', 'tries'],
    why: 'A graph is like a tree that may run in circles, so in addition you need to remember which vertices were visited. The hard part is seeing the graph in the story.',
    ready: 'You can name the vertices, the edges and the weights of a problem that never mentions a graph, and choose the search that fits the weights.' },
  { title: 'Dynamic programming', topics: ['dynamic-programming'],
    why: 'It comes last because it is recursion plus memory, and both must be easy by then. Always go from recursion to memo to table.',
    ready: 'You can write down state, choices and base case in words, and only then the code.' },
  { title: 'For contests', topics: ['advanced-topics'], extra: true,
    why: 'Interviews rarely ask for these. In contests they turn a correct but slow idea into one that passes. Each builds on something earlier: sums of beginnings, halving, trees and remainders.',
    ready: 'You can write a segment tree from an empty file in ten minutes, and say when a Fenwick tree is enough.' },
];
export const EXTRA = STAGES.filter((s) => s.extra).flatMap((s) => s.topics);
