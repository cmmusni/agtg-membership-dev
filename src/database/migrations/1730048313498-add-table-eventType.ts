import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTableEventType1730048313498 implements MigrationInterface {
  name = 'AddTableEventType1730048313498';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "event_type" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "type" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_f66937d15b24437e3bb5fbcf768" UNIQUE ("type"), CONSTRAINT "PK_d968f34984d7d85d96f782872fe" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "event" ADD "eventTypeId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "event" ADD CONSTRAINT "FK_3b674f340d59a5fc144f2229763" FOREIGN KEY ("eventTypeId") REFERENCES "event_type"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "event" DROP CONSTRAINT "FK_3b674f340d59a5fc144f2229763"`,
    );
    await queryRunner.query(`ALTER TABLE "event" DROP COLUMN "eventTypeId"`);
    await queryRunner.query(`DROP TABLE "event_type"`);
  }
}
