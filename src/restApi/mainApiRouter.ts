import { SmartRouter } from '../libs/restApi/Router';
import { usersRouter } from './usersRouter';
import { sumSubRouter } from './sumSubRouter';

export const mainApiRouter = SmartRouter();

mainApiRouter.use('/users', usersRouter);
mainApiRouter.use('/sum-sub', sumSubRouter);
