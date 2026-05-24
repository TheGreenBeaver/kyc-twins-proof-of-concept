import last from 'lodash/last';
import * as workerThreads from 'node:worker_threads';

export const isLocalDevMode = !!last(process.execArgv)?.endsWith('/node_modules/tsx/dist/loader.mjs');

export const isWindows = process.platform === 'win32';

export const isInBackground = typeof process.send === 'function' || !workerThreads.isMainThread;
