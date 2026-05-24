export const REVIEW_STATUSES = [
  'init',
  'pending',
  'prechecked',
  'queued',
  'completed',
  'onHold',
] as const;

export const FATAL_DUPLICATION_ERRORS = [
  'not-in-partners-list',
  'invalid-partner-id',
  'invalid-share-token',
  'non-suitable-share-token',
  'reusable-kyc-disabled',
] as const;

export const GRACEFUL_DUPLICATION_ERRORS = [
  'reusable-kyc-not-reusable',
  'reusable-kyc-not-approved-applicant',
  'reusable-kyc-not-active-applicant',
  'reusable-kyc-not-kyc-moderation-type',
  'reusable-kyc-not-selfie-or-identity-doc',
  'reusable-kyc-not-selfie-liveness',
  'reusable-kyc-not-req-doc-overlap',
  'reusable-kyc-not-compatible-doc-type',
  'reusable-kyc-not-actual-poi-date',
  'reusable-kyc-not-actual-poa-date',
  'reusable-kyc-not-acceptable-age',
  'reusable-kyc-incompatible-capture-settings',
  'reusable-kyc-email-mismatch',
  'reusable-kyc-phone-mismatch',
  'reusable-kyc-inactive-sumsub-id-account',
] as const;
