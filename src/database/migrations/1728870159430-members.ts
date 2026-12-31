import { MigrationInterface, QueryRunner } from 'typeorm';

export class Members1728870159430 implements MigrationInterface {
  name = 'Members1728870159430';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."members_gender_enum" AS ENUM('male', 'female')`,
    );
    await queryRunner.query(
      `CREATE TABLE "members" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "birthday" TIMESTAMP NOT NULL, "gender" "public"."members_gender_enum" NOT NULL DEFAULT 'male', "contact_number" character varying NOT NULL, "invited_by" character varying NOT NULL, "facebook_name" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "PK_28b53062261b996d9c99fa12404" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "members"`);
    await queryRunner.query(`DROP TYPE "public"."members_gender_enum"`);
  }
}
