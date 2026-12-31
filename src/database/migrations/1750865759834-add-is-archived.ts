import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsArchived1750865759834 implements MigrationInterface {
  name = 'AddIsArchived1750865759834';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "members" ADD "is_archived" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "is_archived"`);
  }
}
