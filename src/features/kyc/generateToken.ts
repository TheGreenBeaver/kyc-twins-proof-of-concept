import { sumSubApi } from '../../libs/sumSubApi/sumSubApi';
import { User } from '../../libs/db/models';
import { LEVEL_BY_APP } from './constants';

export async function generateToken(userId: string) {
  const user = await User.findByPk(userId, { rejectOnEmpty: true });
  const levelName = LEVEL_BY_APP[user.partnerApp];
  return sumSubApi.generateAccessToken(user.id, levelName);
}
