import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateMemberAddFocusGroup1733145274296
  implements MigrationInterface
{
  name = 'UpdateMemberAddFocusGroup1733145274296';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "focus_group" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "group" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_470bb03bca3b870fc65a78cb129" UNIQUE ("group"), CONSTRAINT "PK_6e549ec719d9592132dc51abc94" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "age" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "email" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "address" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "nickname" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "cellgroup_leader" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "emergency_contact" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "emergency_contact_number" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" ADD "emergency_contact_relationship" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "members" ADD "focusGroupId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "members" ADD CONSTRAINT "FK_db03d7af666806122458c07731f" FOREIGN KEY ("focusGroupId") REFERENCES "focus_group"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "members" DROP CONSTRAINT "FK_db03d7af666806122458c07731f"`,
    );
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "focusGroupId"`);
    await queryRunner.query(
      `ALTER TABLE "members" DROP COLUMN "emergency_contact_relationship"`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" DROP COLUMN "emergency_contact_number"`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" DROP COLUMN "emergency_contact"`,
    );
    await queryRunner.query(
      `ALTER TABLE "members" DROP COLUMN "cellgroup_leader"`,
    );
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "nickname"`);
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "address"`);
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "email"`);
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "age"`);
    await queryRunner.query(`DROP TABLE "focus_group"`);
  }
}
