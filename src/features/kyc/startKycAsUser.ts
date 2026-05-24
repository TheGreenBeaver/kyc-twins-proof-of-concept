import { User } from '../../libs/db/models';
import { Op } from 'sequelize';
import { sumSubApi } from '../../libs/sumSubApi/sumSubApi';
import { PartnerApp } from '../../utils/enums';
import { logger } from '../../libs/logger';
import { LEVEL_BY_APP } from './constants';

const DONOR_APPS_BY_APP: { [A in PartnerApp]: Exclude<PartnerApp, A>[] } = {
  [PartnerApp.FIRST]: [PartnerApp.SECOND],
  [PartnerApp.SECOND]: [PartnerApp.FIRST, PartnerApp.THIRD],
  [PartnerApp.THIRD]: [PartnerApp.SECOND],
};

export async function startKycAsUser(id: string) {
  const user = await User.findByPk(id, { rejectOnEmpty: true });
  const levelName = LEVEL_BY_APP[user.partnerApp];
  const donorApps = DONOR_APPS_BY_APP[user.partnerApp];

  const twinsInOtherApps = await User.findAll({
    where: {
      partnerApp: { [Op.in]: donorApps },
      globalId: user.globalId,
    },
  });
  const twinsRegistry = new Map(twinsInOtherApps.map((twin) => [twin.partnerApp, twin]));

  for (const donorApp of donorApps) {
    const twin = twinsRegistry.get(donorApp);

    if (!twin) {
      continue;
    }

    try {
      const duplicateApplicant = await sumSubApi.duplicateApplicant(twin, levelName, user.id);

      if (!duplicateApplicant) {
        continue;
      }

      if (
        duplicateApplicant.review?.reviewStatus === 'completed' &&
        duplicateApplicant.review.reviewResult.reviewAnswer === 'GREEN'
      ) {
        logger.debug('startKycAsUser - already fully covered by KYC passed in a partner app', {
          user,
          twin,
          duplicateApplicant,
          levelName,
        });

        return null;
      }

      logger.debug('startKycAsUser - KYC passed in a partner app but it does not fully cover requirements for current app', {
        user,
        twin,
        duplicateApplicant,
        levelName,
      });

      break;
    } catch (error) {
      logger.warn('startKycAsUser - failed to duplicate a twin', {
        error,
        props: { twin, user, levelName },
      });
    }
  }

  return sumSubApi.generateAccessToken(user.id, levelName);
}
