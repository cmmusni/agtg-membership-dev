import { MigrationInterface, QueryRunner } from 'typeorm';

export class MemberAvailabilityAndIdentity1798490000000
  implements MigrationInterface
{
  name = 'MemberAvailabilityAndIdentity1798490000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ministry_schedule_link" ADD "type" character varying NOT NULL DEFAULT 'assignment'`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD "assigned_by_verified" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `CREATE TABLE "member_unavailability" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unavailable_date" date NOT NULL, "created_by" character varying NOT NULL, "is_verified" boolean NOT NULL DEFAULT false, "created_date" TIMESTAMP DEFAULT now(), "member_id" uuid NOT NULL, CONSTRAINT "UQ_member_unavailability_member_date" UNIQUE ("member_id", "unavailable_date"), CONSTRAINT "PK_member_unavailability" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_member_unavailability_date" ON "member_unavailability" ("unavailable_date")`,
    );
    await queryRunner.query(
      `ALTER TABLE "member_unavailability" ADD CONSTRAINT "FK_member_unavailability_member" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `CREATE TABLE "member_identity" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "google_sub" character varying NOT NULL, "email" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "member_id" uuid NOT NULL, CONSTRAINT "UQ_member_identity_member" UNIQUE ("member_id"), CONSTRAINT "PK_member_identity" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "member_identity" ADD CONSTRAINT "FK_member_identity_member" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "member_identity"`);
    await queryRunner.query(`DROP TABLE "member_unavailability"`);
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" DROP COLUMN "assigned_by_verified"`,
    );
    // Without a type, availability links would become assignment links.
    await queryRunner.query(
      `DELETE FROM "ministry_schedule_link" WHERE "type" <> 'assignment'`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_schedule_link" DROP COLUMN "type"`,
    );
  }
}
