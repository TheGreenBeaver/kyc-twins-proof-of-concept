import { unknownToLoggable } from '../utils/formatting';
import { appConfig } from '../appConfig/appConfig';
import mapValues from 'lodash/mapValues';
import { lazyInitializer } from '../utils/globalClasses/lazyInitializer';
import winston from 'winston';
import { isLocalDevMode } from '../utils/env';
import * as path from 'path';

export class Logger extends lazyInitializer(() => {
  const decorativeFormat = isLocalDevMode
    ? winston.format.colorize({ all: true })
    : winston.format.label({ label: appConfig.get('APP_NAME') });

  const coreFormat = winston.format.printf(({ message, level, ...info }) => {
    let infoIsEmpty = true;

    const loggableInfo = mapValues(info, (value) => {
      if (typeof value === 'undefined') {
        return value;
      }

      infoIsEmpty = false;

      return unknownToLoggable(value);
    });
    const timestamp = new Date().toISOString();

    if (isLocalDevMode) {
      const stringMessage = typeof message === 'string'
        ? message
        : JSON.stringify(message);
      const extra = infoIsEmpty ? '' : `\n${JSON.stringify(loggableInfo, null, 2)}`;

      return `${level}: ${stringMessage} (${timestamp})${extra}\n`;
    }

    const rawError = info.error;
    const { error: formattedError, ...newRelicAcceptedInfo } = loggableInfo;

    return JSON.stringify({ message, level, timestamp, error: rawError, formattedError, ...newRelicAcceptedInfo });
  });

  const transports: winston.transport[] = [new winston.transports.Console({
    handleExceptions: true,
    format: winston.format.combine(decorativeFormat, coreFormat),
  })];

  if (appConfig.get('STORE_LOGS_TO_FILE')) {
    transports.push(new winston.transports.File({
      filename: 'exec.log',
      dirname: path.join(process.cwd(), 'exec-logs'),
      maxsize: 1024 * 50, // 50KB
      format: coreFormat,
      handleExceptions: true,
    }));
  }

  return winston.createLogger({
    level: appConfig.get('LOG_LEVEL'),
    transports,
    exitOnError: false,
  });
}) {
  public debug(message: string, props?: unknown) {
    return this.instance.debug(message, { props });
  }

  public info(message: string, props?: unknown) {
    return this.instance.info(message, { props });
  }

  public warn(message: string, data?: Partial<{ props: unknown, error: unknown }>) {
    return this.instance.warn(message, data);
  }

  public error(message: string, data?: Partial<{ props: unknown, error: unknown }>) {
    return this.instance.error(message, data);
  }
}

export const logger = new Logger();
