import type { Request as ExpressReq, RequestHandler } from 'express';
import { createHmac } from 'node:crypto';
import { appConfig } from '../../appConfig/appConfig';
import { PermissionError } from '../../utils/errors';
import { isSumSubWebhookPayload } from './isSumSubWebhookPayload';

const ALGO_MAP: Record<string, string> = {
  HMAC_SHA1_HEX: 'sha1',
  HMAC_SHA256_HEX: 'sha256',
  HMAC_SHA512_HEX: 'sha512',
};

function getHmacAlgo(req: ExpressReq): string {
  const algoKey = req.get('X-Payload-Digest-Alg');

  if (!algoKey) {
    throw new Error('No "X-Payload-Digest-Alg" header');
  }

  const algo = ALGO_MAP[algoKey];

  if (!algo) {
    throw new Error('Invalid "X-Payload-Digest-Alg" header');
  }

  return algo;
}

export const verifySumSubWebhook: RequestHandler = (req, _res, next) => {
  if (!Buffer.isBuffer(req.body)) {
    return next(new PermissionError('verifySumSubWebhook - bad request body format', {
      reqBody: req.body,
    }));
  }

  try {
    const secretKey = appConfig.get('SUM_SUB_WEBHOOK_SECRET_KEY');

    const hmac = createHmac(getHmacAlgo(req), secretKey);
    hmac.update(req.body);

    const calculatedDigest = hmac.digest('hex');
    const actualDigest = req.get('x-payload-digest');

    if (calculatedDigest !== actualDigest) {
      return next(new PermissionError('verifySumSubWebhook - payload digest header is invalid', {
        reqBody: req.body,
        calculatedDigest,
        actualDigest,
      }));
    }

    const parsedBody = JSON.parse(req.body.toString());

    if (!isSumSubWebhookPayload(parsedBody)) {
      return next(new PermissionError('verifySumSubWebhook - bad request body format', {
        reqBody: req.body,
      }));
    }

    req.body = parsedBody;

    return next();
  } catch (verificationErr) {
    return next(new PermissionError('verifySumSubWebhook - error during verification attempt', {
      reqBody: req.body,
      originalError: verificationErr,
    }));
  }
};
