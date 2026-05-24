export type MapToUnion<M> = M[keyof M];

export type MaybePromise<T> = T | Promise<T>;

export type OneOrMany<T> = T | T[];

export type PartialOrNulls<T> = {
  [K in keyof T]?: T[K] | null;
};

export type ExtendType<Base, Extra> = Omit<Base, keyof Extra> & Extra;

type _Tuple<Item, N extends number, Arr extends Item[] = []> =
  Arr['length'] extends N ? Arr : _Tuple<Item, N, [...Arr, Item]>;

export type Tuple<Item, N extends number> = _Tuple<Item, N>;
