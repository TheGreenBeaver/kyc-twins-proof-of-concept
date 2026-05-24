export type LibName = 'db';

const setupByLib: Record<LibName, () => Promise<unknown>> = {
  db: async () => {
    const { Db } = await import('./db');
    await Db.setup();
  },
};

export async function setupLibs<N extends LibName>(libNames?: N[]) {
  const requiredLibNames = libNames || Object.keys(setupByLib) as N[];

  await Promise.all(requiredLibNames.map((libName) => setupByLib[libName]()));
}
