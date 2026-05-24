import type { MaybePromise, OneOrMany } from '../utils/types';

export const processEndListeners: (() => OneOrMany<MaybePromise<unknown>>)[] = [];
