import { SmartRouter } from '../libs/restApi/Router';
import express from 'express';
import { makeValidator } from '../libs/restApi/middleware/makeValidator';
import * as Yup from 'yup';
import { PartnerApp } from '../utils/enums';
import { signUserUp } from '../features/users/signUserUp';
import { startKycAsUser } from '../features/kyc/startKycAsUser';
import { generateToken } from '../features/kyc/generateToken';

export const usersRouter = SmartRouter();

usersRouter.use(express.json());

usersRouter.post(
  '/sign-up',
  makeValidator({
    body: {
      globalId: Yup.string().uuid().required(),
      partnerApp: Yup.mixed<PartnerApp>().oneOf(Object.values(PartnerApp)).required(),
    },
  }),
  async (req, res) => {
    const newUser = await signUserUp(req.body);

    return res.status(201).json(newUser);
  },
);

usersRouter.post(
  '/start-kyc',
  makeValidator({
    body: {
      id: Yup.string().uuid().required(),
    },
  }),
  async (req, res) => {
    const token = await startKycAsUser(req.body.id);

    return res.status(200).json({ token });
  },
);

usersRouter.post(
  '/generate-token',
  makeValidator({
    body: {
      id: Yup.string().uuid().required(),
    },
  }),
  async (req, res) => {
    const token = await generateToken(req.body.id);

    return res.status(200).json({ token });
  },
);
