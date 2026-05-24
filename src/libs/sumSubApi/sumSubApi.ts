import { lazyInitializer } from '../../utils/globalClasses/lazyInitializer';
import { createHmac } from 'node:crypto';
import axios from 'axios';
import { appConfig } from '../../appConfig/appConfig';
import type { ApplicantData, DuplicationError, UserLike } from './types';
import { GRACEFUL_DUPLICATION_ERRORS } from './constants';
import { logger } from '../logger';
import { ErrorWithProps } from '../../utils/errors';

export class SumSubApi extends lazyInitializer(() => {
  const axiosInstance = axios.create({
    baseURL: appConfig.get('SUM_SUB_BASE_URL'),
    headers: {
      'X-App-Token': appConfig.get('SUM_SUB_APP_TOKEN'),
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
  });

  const sumSubSecretKey = appConfig.get('SUM_SUB_SECRET_KEY');

  axiosInstance.interceptors.request.use((axiosConfig) => {
    const timeStamp = Math.floor(Date.now() / 1000);

    const signature = createHmac('sha256', sumSubSecretKey);
    const fullUrl = axios.getUri({
      ...axiosConfig,
      baseURL: undefined,
    });
    const method = axiosConfig.method?.toUpperCase() || 'GET';

    signature.update(`${timeStamp}${method}${fullUrl}`);

    if (axiosConfig.data) {
      signature.update(
        typeof axiosConfig.data === 'string' ? axiosConfig.data : JSON.stringify(axiosConfig.data),
      );
    }

    axiosConfig.headers.set('X-App-Access-Ts', `${timeStamp}`);
    axiosConfig.headers.set('X-App-Access-Sig', signature.digest('hex'));

    return axiosConfig;
  });

  return axiosInstance;
}) {
  private async generateShareToken(applicantId: string) {
    const res = await this.instance.post<{ token: string }>('/resources/accessTokens/shareToken', {
      applicantId,
      forClientId: appConfig.get('SUM_SUB_CLIENT_ID'),
    });

    return res.data.token;
  }

  public async getApplicantInfo(userLike: UserLike) {
    const endpoint = userLike.sumSubApplicantId
      ? `/resources/applicants/${userLike.sumSubApplicantId}/one`
      : `/resources/applicants/-;externalUserId=${userLike.id}/one`;
    const res = await this.instance.get<ApplicantData>(endpoint);

    return res.data;
  }

  private static readonly GracefulErrorsRegistry = new Set<unknown>(GRACEFUL_DUPLICATION_ERRORS);

  public async duplicateApplicant(
    donor: UserLike,
    levelName: string,
    recipientId: string,
  ) {
    const applicantId = donor.sumSubApplicantId || (await this.getApplicantInfo(donor)).id;
    const shareToken = await this.generateShareToken(applicantId);

    const { data } = await this.instance.post<ApplicantData | DuplicationError>(
      '/resources/api/reusableIdentity/reuse',
      {},
      { params: { shareToken, levelName, userId: recipientId } },
    ).catch((err) => {
      if (!axios.isAxiosError(err)) {
        throw err;
      }

      if (
        err.response?.data?.code === 400 &&
        SumSubApi.GracefulErrorsRegistry.has(err.response.data?.errorName)
      ) {
        logger.warn('SumSubApi - duplicateApplicant - donor applicant state does not allow duplication', {
          error: err,
        });

        return { data: null };
      }

      throw new ErrorWithProps('SumSubApi - duplicateApplicant - failed', err.response?.data || {});
    });

    if (!data) {
      return null;
    }

    if ('externalUserId' in data) {
      return data;
    }

    if (data.code === 400 && SumSubApi.GracefulErrorsRegistry.has(data.errorName)) {
      return null;
    }

    throw new ErrorWithProps('SumSubApi - duplicateApplicant - failed', data);
  }

  public async generateAccessToken(userId: string, levelName: string) {
    const res = await this.instance.post<{ token: string }>('/resources/accessTokens', {}, { params: { userId, levelName } });

    return res.data.token;
  }
}

export const sumSubApi = new SumSubApi();
