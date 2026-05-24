import type { SumSubWebhookPayload } from './types';
import { REVIEW_STATUSES } from './constants';

const ReviewStatusesRegistry = new Set<unknown>(REVIEW_STATUSES);

export function isSumSubWebhookPayload(value: unknown): value is SumSubWebhookPayload {
  // Checking the most crucial fields
  return (
    !!value &&
    typeof value === 'object' &&
    'applicantId' in value &&
    typeof value.applicantId === 'string' &&
    'levelName' in value &&
    typeof value.levelName === 'string' &&
    'externalUserId' in value &&
    typeof value.externalUserId === 'string' &&
    'reviewStatus' in value &&
    ReviewStatusesRegistry.has(value.reviewStatus)
  );
}
