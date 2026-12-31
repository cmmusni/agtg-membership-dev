import { MigrationInterface, QueryRunner } from 'typeorm';

export class Lifegroup1741631932244 implements MigrationInterface {
  name = 'Lifegroup1741631932244';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "life_group_topic" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_3d230b19d0b1ae3553dc78c4df7" UNIQUE ("name"), CONSTRAINT "PK_f08bd455a4eeb288f28fafeefe5" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "life_group_sub_topic" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), "lifeGroupTopicId" uuid, CONSTRAINT "PK_e6beba6edc28fbc248a5ad3f378" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "lg_finisher" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), "lifeGroupSubTopicId" uuid, "memberId" uuid, CONSTRAINT "PK_d993fb09524ac40f47e6ac86785" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "life_group_sub_topic" ADD CONSTRAINT "FK_f2349c18ea861e47f7381057b9c" FOREIGN KEY ("lifeGroupTopicId") REFERENCES "life_group_topic"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lg_finisher" ADD CONSTRAINT "FK_ace50cf564bad2e56fd9139763f" FOREIGN KEY ("lifeGroupSubTopicId") REFERENCES "life_group_sub_topic"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lg_finisher" ADD CONSTRAINT "FK_b8d60baad551ccd91e16657af38" FOREIGN KEY ("memberId") REFERENCES "members"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lg_finisher" DROP CONSTRAINT "FK_b8d60baad551ccd91e16657af38"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lg_finisher" DROP CONSTRAINT "FK_ace50cf564bad2e56fd9139763f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "life_group_sub_topic" DROP CONSTRAINT "FK_f2349c18ea861e47f7381057b9c"`,
    );
    await queryRunner.query(`DROP TABLE "lg_finisher"`);
    await queryRunner.query(`DROP TABLE "life_group_sub_topic"`);
    await queryRunner.query(`DROP TABLE "life_group_topic"`);
  }
}
