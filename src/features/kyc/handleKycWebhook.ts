import type { SumSubWebhookPayload } from '../../libs/sumSubApi/types';
import { KycAction, User } from '../../libs/db/models';
import { logger } from '../../libs/logger';
import { KycStatus } from '../../utils/enums';
import { Op } from 'sequelize';

export async function handleKycWebhook(
  webhookPayload: SumSubWebhookPayload,
  sourceKey: string,
) {
  logger.info('handleKycWebhook - started', {
    webhookPayload,
    sourceKey,
  });
  const currentKycStatus = await KycAction.getCurrentStatusForUser(webhookPayload.externalUserId);

  switch (webhookPayload.type) {
    case 'applicantCreated': {
      const [, updatedUsers] = await User.update({
        sumSubApplicantId: webhookPayload.applicantId,
      }, {
        where: { id: webhookPayload.externalUserId, sumSubApplicantId: { [Op.is]: null } },
        returning: true,
      });
      logger.debug('handleKycWebhook - assigned applicant IDs', {
        updatedUsers,
        webhookPayload,
      });

      if (currentKycStatus === KycStatus.NOT_STARTED) {
        const kycAction = await KycAction.create({
          userId: webhookPayload.externalUserId,
          statusAfterAction: KycStatus.INIT,
        });
        logger.debug('handleKycWebhook - stored KYC action', {
          kycAction,
          webhookPayload,
        });
      }

      break;
    }
    default:
      logger.debug('handleKycWebhook - non-handled webhook type', { webhookPayload });
  }
}
