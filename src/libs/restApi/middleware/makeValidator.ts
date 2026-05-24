import type { RequestHandler } from 'express';
import mapValues from 'lodash/mapValues';

import * as Yup from 'yup';
import type { MapToUnion } from '../../../utils/types';

type Reference = Exclude<MapToUnion<Yup.ObjectShape>, Yup.ISchema<never>>;
export type Shape = Record<string, Yup.ISchema<never, Request> | Reference>;

export type Data<S extends Shape> = Yup.InferType<ReturnType<typeof Yup.object<Request, S>>>;

export const makeValidator = <
  BS extends Shape = {},
  PS extends Shape = {},
  QS extends Shape = {},
  ResBody extends {} = {},
>(
  specs: Partial<{ body: BS, params: PS, query: QS }>,
): RequestHandler<Data<PS>, ResBody, Data<BS>, Data<QS>> => {
  const schema = Yup.object(
    mapValues(
      specs,
      (spec) => Yup.object(spec ?? {}).stripUnknown(),
    ),
  ).stripUnknown();

  return async (req, res, next) => {
    const validReq = await schema.validate(req, { abortEarly: false, context: req });
    Object.assign(req, validReq);

    return next();
  };
};
