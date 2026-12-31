import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAreaUpdateMemberColumn1729684246314
  implements MigrationInterface
{
  name = 'AddAreaUpdateMemberColumn1729684246314';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "area" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "area" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_8f4ad398d82ac647cd95e472b63" UNIQUE ("area"), CONSTRAINT "PK_39d5e4de490139d6535d75f42ff" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "members" ADD "areaId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "members" ADD CONSTRAINT "FK_1c83c9bcefd060df964f0620282" FOREIGN KEY ("areaId") REFERENCES "area"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "members" DROP CONSTRAINT "FK_1c83c9bcefd060df964f0620282"`,
    );
    await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "areaId"`);
    await queryRunner.query(`DROP TABLE "area"`);
  }
}
