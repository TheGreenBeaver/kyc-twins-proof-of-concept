import { User } from '../../libs/db/models';
import type { PartnerApp } from '../../utils/enums';

export function signUserUp(input: { globalId: string, partnerApp: PartnerApp }) {
  return User.create(input);
}
