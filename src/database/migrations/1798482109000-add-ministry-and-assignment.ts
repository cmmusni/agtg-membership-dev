import { MigrationInterface, QueryRunner } from 'typeorm';

const MINISTRIES = [
  'Program Director',
  'Preacher',
  'Opening Prayer',
  'Prayer for the Nation',
  'Communion',
  'Announcements',
  'Worship Team',
  'Technical Team',
  'Media Team',
  'Usher & Marshall',
  'Marshall for Communion',
  'Communion (Prep)',
  'Kids Ministry',
  'Consolidation',
  'Intercessor',
];

export class AddMinistryAndAssignment1798482109000
  implements MigrationInterface
{
  name = 'AddMinistryAndAssignment1798482109000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "ministry" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "sort_order" integer NOT NULL DEFAULT 0, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_ministry_name" UNIQUE ("name"), CONSTRAINT "PK_ministry" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "ministry_assignment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "assignment_date" date NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), "ministry_id" uuid NOT NULL, "member_id" uuid NOT NULL, CONSTRAINT "UQ_ministry_assignment_member_date" UNIQUE ("member_id", "assignment_date"), CONSTRAINT "PK_ministry_assignment" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ministry_assignment_date" ON "ministry_assignment" ("assignment_date")`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "FK_ministry_assignment_ministry" FOREIGN KEY ("ministry_id") REFERENCES "ministry"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "ministry_assignment" ADD CONSTRAINT "FK_ministry_assignment_member" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `INSERT INTO "ministry" ("name", "sort_order") SELECT "name", "position" FROM unnest($1::text[]) WITH ORDINALITY AS list("name", "position")`,
      [MINISTRIES],
    );
    // Lets owners grant assignment rights through the existing User Access screens.
    await queryRunner.query(
      `INSERT INTO "menu" ("name", "link") VALUES ('Ministry Management', '/ministry-management') ON CONFLICT DO NOTHING`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "user_access_menu" WHERE "menuId" IN (SELECT "id" FROM "menu" WHERE "link" = '/ministry-management')`,
    );
    await queryRunner.query(
      `DELETE FROM "menu" WHERE "link" = '/ministry-management'`,
    );
    await queryRunner.query(`DROP TABLE "ministry_assignment"`);
    await queryRunner.query(`DROP TABLE "ministry"`);
  }
}
