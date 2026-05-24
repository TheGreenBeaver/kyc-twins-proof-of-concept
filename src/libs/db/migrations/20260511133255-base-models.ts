import type { Migration } from 'sequelize-cli';
import { KYC_STATUS_ENUM_NAME, PARTNER_APP_ENUM_NAME } from '../constants';

export default {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";', { transaction });
      await queryInterface.sequelize.query(
        `
CREATE TYPE ${PARTNER_APP_ENUM_NAME} AS ENUM (
  'FIRST',
  'SECOND',
  'THIRD'
);
`,
        { transaction },
      );
      await queryInterface.createTable('kt_users', {
        id: {
          type: Sequelize.UUID,
          primaryKey: true,
          defaultValue: Sequelize.fn('uuid_generate_v4'),
        },
        global_id: {
          type: Sequelize.UUID,
          allowNull: false,
        },
        partner_app: {
          type: PARTNER_APP_ENUM_NAME,
          allowNull: false,
        },
        sum_sub_applicant_id: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
      }, { transaction });

      await queryInterface.addIndex('kt_users', {
        transaction,
        fields: ['global_id', 'partner_app'],
        type: 'UNIQUE',
        name: 'unique_user_within_app',
      });

      await queryInterface.sequelize.query(
        `
CREATE TYPE ${KYC_STATUS_ENUM_NAME} AS ENUM (
  'NOT_STARTED',
  'INIT',
  'PENDING',
  'ON_HOLD',
  'COMPLETED',
  'DECLINED',
  'FAILED',
  'CANCELED',
  'REQUESTED',
  'EXPIRED'
);
`,
        { transaction },
      );
      await queryInterface.createTable('kyc_actions', {
        id: {
          type: Sequelize.UUID,
          primaryKey: true,
          defaultValue: Sequelize.fn('uuid_generate_v4'),
        },
        user_id: {
          type: Sequelize.UUID,
          allowNull: false,
          references: {
            model: 'kt_users',
            key: 'id',
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        status_after_action: {
          type: KYC_STATUS_ENUM_NAME,
          allowNull: false,
        },
        comment: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
      }, { transaction });
      await queryInterface.addIndex('kyc_actions', {
        fields: [
          { name: 'user_id' },
          { name: 'created_at', order: 'DESC' },
        ],
        unique: false,
        name: 'kyc_for_user_index',
        transaction,
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.dropTable('kt_users', { transaction });
      await queryInterface.sequelize.query(`DROP TYPE IF EXISTS ${PARTNER_APP_ENUM_NAME};`, { transaction });
      await queryInterface.sequelize.query('DROP EXTENSION IF EXISTS "uuid-ossp";', { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
} satisfies Migration;
