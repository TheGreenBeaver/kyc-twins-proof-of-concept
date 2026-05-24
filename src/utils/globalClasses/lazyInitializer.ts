import { NotInit } from './constants';

/**
 * @description
 * Main use case:
 * There is some library / third-party API that is to be used by several features, but is not crucial
 * for the overall app functionality, so you don't want to instantiate it at server startup and potentially
 * fail that startup.
 */
export function lazyInitializer<T>(createInstance: () => T) {
  const Klass = class LazyInitializer {
    private static _instance: T | typeof NotInit = NotInit;

    public get instance(): T {
      if (Klass._instance === NotInit) {
        Klass._instance = createInstance();
      }

      return Klass._instance;
    }
  };

  return Klass;
}
