import { MigrationInterface, QueryRunner } from 'typeorm';

export class MinistryScheduleLink1798485000000 implements MigrationInterface {
  name = 'MinistryScheduleLink1798485000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "ministry_schedule_link" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "token" character varying NOT NULL, "month" character varying(7) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_ministry_schedule_link_token" UNIQUE ("token"), CONSTRAINT "PK_ministry_schedule_link" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD "assigned_by_name" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD "assigned_by_member_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "FK_ministry_assignment_assigned_by" FOREIGN KEY ("assigned_by_member_id") REFERENCES "members"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP COLUMN "assigned_by_member_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP COLUMN "assigned_by_name"`,
    );
    await queryRunner.query(`DROP TABLE "ministry_schedule_link"`);
  }
}
