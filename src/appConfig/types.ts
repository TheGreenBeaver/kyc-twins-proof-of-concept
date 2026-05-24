import type { InferType } from 'yup';
import type { ENV_SCHEMA } from './envSchema';

export type EnvVars = InferType<typeof ENV_SCHEMA>;
