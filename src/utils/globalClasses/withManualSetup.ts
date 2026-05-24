import { NotInit } from './constants';
import type { MaybePromise, OneOrMany } from '../types';
import { processEndListeners } from '../../bootstrap/processEndListeners';
import { ErrorWithProps } from '../errors';

/**
 * @description
 * Use this for core global instances that require complex one-time setup right on process start.
 * IMPORTANT: Prefer lazy-importing required dependencies directly inside the `initInstance` method. Doing so would
 * ensure that setup order is not accidentally messed up, no library is imported and auto-bootstrapped before some
 * necessary preparations are performed
 */
export function withManualSetup<T>(
  initInstance: () => MaybePromise<T>,
  shutdown?: (instance: T) => OneOrMany<MaybePromise<unknown>>,
) {
  const Klass = class WithManualSetup {
    private static _instance: T | typeof NotInit = NotInit;

    protected static get instance() {
      if (Klass._instance === NotInit) {
        throw new Error(`${this.constructor.name} is not initialized.`);
      }

      return Klass._instance;
    }

    protected get instance() {
      return Klass.instance;
    }

    private static runningSetup?: Promise<T>;

    public static async setup(): Promise<T> {
      if (Klass._instance !== NotInit) {
        return Klass._instance;
      }

      if (Klass.runningSetup) {
        return Klass.runningSetup;
      }

      const initResult = initInstance();

      if (initResult instanceof Promise) {
        Klass.runningSetup = initResult;
        Klass._instance = await Klass.runningSetup;
      } else {
        Klass._instance = initResult;
      }

      if (typeof shutdown === 'function') {
        processEndListeners.push(
          () => {
            if (Klass._instance !== NotInit) {
              return shutdown(Klass._instance);
            }

            if (!Klass.runningSetup) {
              return Promise.resolve();
            }

            return Klass.runningSetup.then((instance) => {
              const shutdownRequest = shutdown(instance);
              const asList = Array.isArray(shutdownRequest) ? shutdownRequest : [shutdownRequest];

              return Promise.allSettled(asList)
                .then((shutdownResults) => {
                  const errors = shutdownResults.reduce<unknown[]>((list, result) => {
                    if (result.status === 'rejected') {
                      list.push(result.reason);
                    }

                    return list;
                  }, []);

                  if (errors.length) {
                    const message = `${Klass.constructor.name} failed to shutdown`;
                    console.error(message, errors);
                    throw new ErrorWithProps(message, { errors });
                  }
                });
            });
          },
        );
      }

      return Klass._instance;
    }
  };

  return Klass;
}
