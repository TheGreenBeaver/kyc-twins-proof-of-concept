import { withManualSetup } from '../../utils/globalClasses/withManualSetup';

export class Db extends withManualSetup(async () => {
  const { Sequelize } = await import('sequelize-typescript');
  const models = await import('./models');
  const { appConfig } = await import ('../../appConfig/appConfig');
  const { ConnectionError } = await import('sequelize');

  return {
    models,
    sequelize: new Sequelize({
      port: appConfig.get('DB_PORT'),
      username: appConfig.get('DB_USERNAME'),
      password: appConfig.get('DB_PASSWORD'),
      database: appConfig.get('DB_NAME'),
      dialect: 'postgres',
      dialectOptions: {
        application_name: appConfig.get('APP_NAME'),
        keepAlive: true,

        statement_timeout: 60000,

        idle_in_transaction_session_timeout: 60000,
      },
      define: {
        underscored: true,
        timestamps: true,
      },
      pool: {
        max: 20,
        min: 2,
      },
      retry: {
        max: 10,
        match: [ConnectionError],
        backoffBase: 500,
        backoffExponent: 2,
      },
      logging: false,
      models: Object.values(models),
    }),
  };
}, (instance) => instance.sequelize.close()) {
  public get sequelize() {
    return this.instance.sequelize;
  }

  public get models() {
    return this.instance.models;
  }
}

export const db = new Db();
