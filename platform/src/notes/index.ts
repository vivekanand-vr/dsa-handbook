import type { Story } from './draw.ts';
import { ADVANCED } from './advanced.ts';
import { SEQUENCES } from './sequences.ts';
import { STRUCTURES } from './structures.ts';

const STORIES: Record<string, Story> = { ...SEQUENCES, ...STRUCTURES, ...ADVANCED };
/** The picture story of a note, by its route "/arrays/notes/subarrays". */
export const storyOf = (route: string): Story | undefined => STORIES[route.slice(1).replace('/notes/', '/')];
export const storyKeys = Object.keys(STORIES);
export type { Panel, Story } from './draw.ts';
