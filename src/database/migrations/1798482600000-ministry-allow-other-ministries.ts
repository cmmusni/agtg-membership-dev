import { MigrationInterface, QueryRunner } from 'typeorm';

export class MinistryAllowOtherMinistries1798482600000
  implements MigrationInterface
{
  name = 'MinistryAllowOtherMinistries1798482600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ministry" ADD "allow_other_ministries" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP CONSTRAINT "UQ_ministry_assignment_member_date"`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "UQ_ministry_assignment_member_date_ministry" UNIQUE ("member_id", "assignment_date", "ministry_id")`,
    );
  }

  // Fails if any member already has several ministries on one date; those
  // assignments must be resolved by hand rather than silently deleted.
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP CONSTRAINT "UQ_ministry_assignment_member_date_ministry"`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "UQ_ministry_assignment_member_date" UNIQUE ("member_id", "assignment_date")`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry" DROP COLUMN "allow_other_ministries"`,
    );
  }
}
