import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

async function runMigrations() {
  try {
    await import('../../bootstrap/customizeYup');
    const { AppConfig, appConfig } = await import('../../appConfig/appConfig');
    await AppConfig.setup();

    const buildLog = await new Promise((resolve, reject) => execFile('yarn', ['build:dev'], (err, stdout) => {
      if (err) {
        return reject(new Error(err.message, { cause: err.cause }));
      }

      resolve(stdout);
    }));
    console.log(buildLog);

    await writeFile(resolve('build', 'db-config.json'), JSON.stringify({
      config: {
        port: appConfig.get('DB_PORT'),
        username: appConfig.get('DB_USERNAME'),
        password: appConfig.get('DB_PASSWORD'),
        database: appConfig.get('DB_NAME'),
        dialect: 'postgres',
      },
    }));

    const migrationLog = await new Promise((resolve, reject) => execFile('sequelize', ['db:migrate'], (err, stdout) => {
      if (err) {
        return reject(new Error(err.message, { cause: err.cause }));
      }

      resolve(stdout);
    }));
    console.log(migrationLog);
    process.exit(0);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
}

void runMigrations();
