import type { LibName } from '../libs/setupLibs';
import type { MaybePromise } from '../utils/types';
import { processEndListeners } from './processEndListeners';

let thisProcessBootstrapped = false;

// Imports are done lazy to minimize the amount of unnecessary initializations in case there is a problem with dynamic
// env configuration or with app bootstrapping
export async function bootstrap<N extends LibName>(libNames?: N[]) {
  if (thisProcessBootstrapped) {
    return;
  }

  thisProcessBootstrapped = true;

  const gracefulShutDown = (signal: string) => {
    console.info('Graceful shutdown - requested', { signal, listenersAmount: processEndListeners.length });

    const shutdownRequests = processEndListeners.reduce<MaybePromise<unknown>[]>((list, listener) => {
      const listenerExecResult = listener();

      if (Array.isArray(listenerExecResult)) {
        list.push(...listenerExecResult);
      } else {
        list.push(listenerExecResult);
      }

      return list;
    }, []);

    Promise.allSettled(shutdownRequests)
      .then((shutdownResults) => {
        const errors = shutdownResults.reduce<unknown[]>((list, result) => {
          if (result.status === 'rejected') {
            list.push(result.reason);
          }

          return list;
        }, []);

        if (errors.length) {
          console.error('Graceful shutdown - failed for some instances', { signal, errors });
          process.exit(1);
        } else {
          console.info('Graceful shutdown - succeeded', { signal });
          process.exit(0);
        }
      })
      .catch((nodeEngineError) => {
        console.error('Graceful shutdown - Promise.allSettled threw', nodeEngineError);
        process.exit(1);
      });
  };

  process.on('SIGTERM', gracefulShutDown);
  process.on('SIGINT', gracefulShutDown);
  process.on('SIGUSR2', gracefulShutDown);

  await import('./customizeYup');

  const { AppConfig } = await import('../appConfig/appConfig');
  await AppConfig.setup();

  const { setupLibs } = await import('../libs/setupLibs');

  await setupLibs(libNames);
}
