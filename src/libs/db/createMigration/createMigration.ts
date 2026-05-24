import { writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { DateTime } from 'luxon';

async function createMigration() {
  try {
    const [,, name, kind] = process.argv;

    if (!name) {
      console.log('Migration name is required');
      return process.exit(1);
    }

    const noTxn = kind === 'noTxn';
    const template = await readFile(
      resolve('src', 'libs', 'db', 'createMigration', `template-${noTxn ? 'noTxn' : 'withTxn'}`),
      'utf8',
    );

    const ts = DateTime.now().toFormat('yyyyMMddHHmmss');
    await writeFile(
      resolve('src', 'libs', 'db', 'migrations', `${ts}-${name}.ts`),
      template,
    );

    process.exit(0);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
}

void createMigration();
