import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLocationUpdateMemberColumn1729685040358
  implements MigrationInterface
{
  name = 'AddLocationUpdateMemberColumn1729685040358';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "location" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "location" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_6bad13da63bb61c073341294716" UNIQUE ("location"), CONSTRAINT "PK_876d7bdba03c72251ec4c2dc827" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "members" ADD "locationId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "members" ADD CONSTRAINT "FK_b900341823cbecedec40c5c21f9" FOREIGN KEY ("locationId") REFERENCES "location"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "members" DROP CONSTRAINT "FK_b900341823cbecedec40c5c21f9"`,
    );
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "locationId"`);
    await queryRunner.query(`DROP TABLE "location"`);
  }
}
