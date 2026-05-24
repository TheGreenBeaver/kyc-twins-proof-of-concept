import { SmartRouter } from '../libs/restApi/Router';
import express from 'express';
import { verifySumSubWebhook } from '../libs/sumSubApi/verifySumSubWebhook';
import { handleKycWebhook } from '../features/kyc/handleKycWebhook';

export const sumSubRouter = SmartRouter();

sumSubRouter.post(
  '/webhook/:sourceKey',
  express.raw({ type: 'application/json' }),
  verifySumSubWebhook,
  (req, res) => {
    const sourceKey = typeof req.params.sourceKey === 'string' ? req.params.sourceKey : '__UNKNOWN__';
    void handleKycWebhook(req.body, sourceKey);
    return res.sendStatus(200);
  },
);
