import { MigrationInterface, QueryRunner } from 'typeorm';

const SHAREABLE_MINISTRIES = [
  'Communion',
  'Marshall for Communion',
  'Opening Prayer',
  'Consolidation',
  'Prayer for the Nation',
  'Announcements',
  'Usher & Marshall',
  'Communion (Prep)',
  'Kids Ministry',
];

export class MinistryAssignmentEvent1798483200000
  implements MigrationInterface
{
  name = 'MinistryAssignmentEvent1798483200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "ministry" SET "allow_other_ministries" = true WHERE "name" = ANY($1)`,
      [SHAREABLE_MINISTRIES],
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD "event_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "FK_ministry_assignment_event" FOREIGN KEY ("event_id") REFERENCES "event"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP CONSTRAINT "UQ_ministry_assignment_member_date_ministry"`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "UQ_ministry_assignment_member_date_ministry_event" UNIQUE ("member_id", "assignment_date", "ministry_id", "event_id")`,
    );
  }

  // Fails if a member serves in one ministry at several events on one date;
  // those assignments must be resolved by hand rather than silently deleted.
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP CONSTRAINT "UQ_ministry_assignment_member_date_ministry_event"`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "UQ_ministry_assignment_member_date_ministry" UNIQUE ("member_id", "assignment_date", "ministry_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP COLUMN "event_id"`,
    );
    await queryRunner.query(
      `UPDATE "ministry" SET "allow_other_ministries" = false WHERE "name" = ANY($1)`,
      [SHAREABLE_MINISTRIES],
    );
  }
}
