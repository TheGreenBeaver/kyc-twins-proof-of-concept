import type { EnvVars } from './types';
import { withManualSetup } from '../utils/globalClasses/withManualSetup';
import { isLocalDevMode } from '../utils/env';

export class AppConfig extends withManualSetup(async () => {
  if (isLocalDevMode) {
    try {
      const { config } = await import('dotenv');
      config();
    } catch {
      // dotenv is not present in the current environment, meaning we should not use .env files and should instead
      // only rely on the real env variables
    }
  }

  const { ENV_SCHEMA } = await import('./envSchema');

  return ENV_SCHEMA.validate(process.env, {
    abortEarly: false,
  });
}) {
  public get(): EnvVars;
  public get<N extends keyof EnvVars>(envVarName: N): EnvVars[N];
  public get<N extends keyof EnvVars>(envVarName?: N) {
    return envVarName ? this.instance[envVarName] : this.instance;
  }
}

export const appConfig = new AppConfig();
