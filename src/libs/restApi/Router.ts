import { Router as ExpressRouter, type IRouterMatcher, type NextFunction, type Request, type Response } from 'express';

const routerMethods = ['all', 'get', 'post', 'put', 'delete', 'patch', 'options', 'head'] as const;
type RouterMethod = typeof routerMethods[number];

function enhanceMethod(router: ExpressRouter, method: RouterMethod) {
  const originalMethod = router[method].bind(router);

  router[method] = ((...args: Parameters<IRouterMatcher<ExpressRouter>>) => {
    const [path, ...handlers] = args;

    return originalMethod(
      path,
      ...handlers.map((handler) => async (req: Request, res: Response, next: NextFunction) => {
        try {
          return await Promise.resolve(handler(req, res, next));
        } catch (err) {
          return next(err);
        }
      }),
    );
  }) as IRouterMatcher<ExpressRouter>;
}

export function SmartRouter() {
  const router = ExpressRouter();

  routerMethods.forEach((method) => enhanceMethod(router, method));

  return router;
}
