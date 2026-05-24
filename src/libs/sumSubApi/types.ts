import type { FATAL_DUPLICATION_ERRORS, GRACEFUL_DUPLICATION_ERRORS, REVIEW_STATUSES } from './constants';

export type Address = Partial<{
  country: string,
  street: string,
  town: string,
  state: string,
  postCode: string,
  subStreet: string,
  buildingNumber: string,
}>;

export type ApplicantInfo = Partial<{
  firstName: string,
  lastName: string,
  middleName: string,
  dob: string,
  country: string,
  addresses: Address[],
  detectedLanguages?: string[],
  idDocs: {
    idDocType: string,
    country: string,
    firstName: string,
    lastName: string,
    validUntil?: string,
    address?: Address,
    number: string,
    dob?: string,
  }[],
}>;

export type FatalDuplicationErrorName = typeof FATAL_DUPLICATION_ERRORS[number];
export type GracefulDuplicationErrorName = typeof GRACEFUL_DUPLICATION_ERRORS[number];

export type DuplicationErrorName =
  | FatalDuplicationErrorName
  | GracefulDuplicationErrorName;

export type DuplicationError = {
  type: string,
  description: string,
} & (
  | { code: 401 }
  | { code: 400, errorCode: number, errorName: DuplicationErrorName }
);

type Bool = 'true' | 'false' | boolean;

type ReviewStatus = typeof REVIEW_STATUSES[number];

type ApplicantType = 'individual' | 'company';

/**
 * This is in fact a union of specific labels:
 * https://docs.sumsub.com/reference/temporary-rejection
 * https://docs.sumsub.com/reference/final-rejection
 * Not used now though, fill properly if turns out needed
 */
type RejectLabel = string;

type RejectType = 'FINAL' | 'RETRY';

type ReviewResult = {
  reviewAnswer: 'GREEN',
} | {
  reviewAnswer: 'RED',
  rejectLabels: RejectLabel[],
  reviewRejectType: RejectType,
  clientComment?: string,
  moderationComment?: string,
  buttonIds: string[],
};

type StandardInfo = {
  applicantType: ApplicantType,
  clientId: string,
};

type ReviewMode = 'ongoingAml' | 'ongoingDocExpired' | null;

type ChangeInfo = StandardInfo & { reviewResult?: ReviewResult };

type TypeInfoMapping = {
  applicantCreated: { clientId: string },
  applicantPending: StandardInfo & { reviewMode?: ReviewMode },
  applicantReviewed: { reviewResult: ReviewResult },
  applicantOnHold: StandardInfo & { reviewMode?: ReviewMode },
  applicantActionPending: {
    applicantActionId: string,
    externalApplicantActionId: string,
    applicantType: ApplicantType,
  },
  applicantActionReviewed: {
    applicantActionId: string,
    externalApplicantActionId: string,
    reviewResult: ReviewResult,
  },
  applicantActionOnHold: { applicantActionId: string },
  applicantPersonalInfoChanged: ChangeInfo,
  applicantTagsChanged: ChangeInfo,
  applicantActivated: StandardInfo,
  applicantDeactivated: StandardInfo,
  applicantDeleted: StandardInfo,
  applicantReset: ChangeInfo,
  applicantPrechecked: StandardInfo,
  applicantLevelChanged: StandardInfo & {
    previousLevelName: string,
  },
  applicantWorkflowCompleted: ChangeInfo & { createdAt: string },
  videoIdentStatusChanged: StandardInfo & { videoIdentReviewStatus: ReviewStatus },
};

export type SumSubWebhookType = keyof TypeInfoMapping;

type Info<T extends SumSubWebhookType = SumSubWebhookType> = {
  [SomeT in T]: { type: SomeT } & TypeInfoMapping[SomeT]
}[T];

export type SumSubWebhookPayload<T extends SumSubWebhookType = SumSubWebhookType> = {
  applicantId: string,
  inspectionId: string,
  correlationId: string,
  levelName: string,
  externalUserId: string,
  reviewStatus: ReviewStatus,
  createdAtMs: string,
  sandboxMode?: Bool,
} & Info<T>;

export type UserLike = { id: string, sumSubApplicantId?: string | null };

export type ApplicantData = {
  id: string,
  clientId: string,
  externalUserId: string,
  sourceKey: string,
  info?: ApplicantInfo,
  fixedInfo?: ApplicantInfo,
  tags?: string[],
  review?: {
    reviewStatus: ReviewStatus,
    reviewResult: ReviewResult,
  },
};
