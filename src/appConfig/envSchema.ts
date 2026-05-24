import * as Yup from 'yup';
import { isLocalDevMode } from '../utils/env';

export const ENV_SCHEMA = Yup.object({
  PORT: Yup.number().integer().default(8002),
  FE_ORIGINS: Yup.array().fromListString().of(Yup.string().required()).default([]),
  NODE_ENV: Yup.string().oneOf(['development', 'production', 'test']).default('development'),
  APP_NAME: Yup.string().default('Kyc Twins POC'),
  LOG_LEVEL: Yup.string().oneOf(['error', 'warn', 'info', 'verbose', 'debug', 'silly']).default('debug'),
  STORE_LOGS_TO_FILE: Yup.boolean().default(isLocalDevMode),

  DB_NAME: Yup.string().required(),
  DB_USERNAME: Yup.string().required(),
  DB_PASSWORD: Yup.string().required(),
  DB_HOST: Yup.string().default('localhost'),
  DB_PORT: Yup.number().integer().default(5432),

  SUM_SUB_BASE_URL: Yup.string().url().required(),
  SUM_SUB_APP_TOKEN: Yup.string().required(),
  SUM_SUB_SECRET_KEY: Yup.string().required(),
  SUM_SUB_WEBHOOK_SECRET_KEY: Yup.string().required(),
  SUM_SUB_CLIENT_ID: Yup.string().required(),
});
