/* eslint-disable @typescript-eslint/consistent-type-definitions,@import/no-cycle */
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { PartnerApp } from '../../../utils/enums';
import type { InferCreationAttrs, InferModelAttrs } from '../modelDefinition/types';
import { KycAction } from './kycAction';

export interface UserAttrs extends InferModelAttrs<User> {}
export interface UserCreationAttrs extends InferCreationAttrs<User> {}

@Table({
  tableName: 'kt_users',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['global_id', 'partner_app'],
      type: 'UNIQUE',
      name: 'unique_user_within_app',
    },
  ],
})
export class User extends Model<UserAttrs, UserCreationAttrs> {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    defaultValue: DataType.UUIDV4,
  })
  override id: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  globalId: string;

  @Column({
    type: DataType.ENUM(...Object.values(PartnerApp)),
    allowNull: false,
  })
  partnerApp: PartnerApp;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  sumSubApplicantId: string | null;

  @HasMany(() => KycAction, {
    sourceKey: 'id',
    foreignKey: 'userId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  kycActions: KycAction[];
}
