/* eslint-disable @typescript-eslint/consistent-type-definitions,@import/no-cycle */
import {
  BeforeBulkUpdate,
  BeforeUpdate,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import type { InferCreationAttrs, InferModelAttrs } from '../modelDefinition/types';
import { User } from './user';
import { KycStatus } from '../../../utils/enums';
import { ErrorWithProps } from '../../../utils/errors';

export interface KycActionAttrs extends InferModelAttrs<KycAction> {}
export interface KycActionCreationAttrs extends InferCreationAttrs<KycAction> {}

@Table({
  tableName: 'kyc_actions',
  underscored: true,
  timestamps: true,
  updatedAt: false,
  indexes: [
    {
      fields: [
        { name: 'user_id' },
        { name: 'created_at', order: 'DESC' },
      ],
      unique: false,
      name: 'kyc_for_user_index',
    },
  ],
})
export class KycAction extends Model<KycActionAttrs, KycActionCreationAttrs> {
  @Column({
    primaryKey: true,
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
  })
  override id: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @Column({
    type: DataType.ENUM(...Object.values(KycStatus)),
    allowNull: false,
  })
  statusAfterAction: KycStatus;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  comment: string | null;

  @BelongsTo(() => User, {
    targetKey: 'id',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  user: User;

  @BeforeUpdate
  @BeforeBulkUpdate
  static preventUpdate(...args: unknown[]): void {
    throw new ErrorWithProps('Forbidden update on a DB Model', {
      args,
      Model: 'KycAction',
    });
  }

  public static async getCurrentStatusForUser(userId: string) {
    const lastAction = await this.findOne({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    return lastAction?.statusAfterAction || KycStatus.NOT_STARTED;
  }
}
