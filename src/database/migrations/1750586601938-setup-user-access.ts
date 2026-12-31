import { MigrationInterface, QueryRunner } from "typeorm";

export class SetupUserAccess1750586601938 implements MigrationInterface {
    name = 'SetupUserAccess1750586601938'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user_access" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "is_owner" boolean NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_5a4b151a6912e6b589f94a0690b" UNIQUE ("name"), CONSTRAINT "PK_9404e012dec46d1faa719fd9bd7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "menu" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "link" character varying NOT NULL, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), CONSTRAINT "UQ_51b63874cdce0d6898a0b2150f2" UNIQUE ("name"), CONSTRAINT "UQ_de2bddc9a5e2bad9ad7d4e282be" UNIQUE ("link"), CONSTRAINT "PK_35b2a8f47d153ff7a41860cceeb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_access_menu" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "is_admin" boolean NOT NULL DEFAULT false, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), "userAccessId" uuid, "menuId" uuid, CONSTRAINT "PK_ebab1d49bc73e7bdbdff68db61d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "users" ADD "userAccessId" uuid`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_44c97f0f9e08daa526765a7fe94" FOREIGN KEY ("userAccessId") REFERENCES "user_access"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_access_menu" ADD CONSTRAINT "FK_d3bcc1bb6cb6704dfe86cab0ea1" FOREIGN KEY ("userAccessId") REFERENCES "user_access"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_access_menu" ADD CONSTRAINT "FK_631445228dc9b1bd4e497fce017" FOREIGN KEY ("menuId") REFERENCES "menu"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_access_menu" DROP CONSTRAINT "FK_631445228dc9b1bd4e497fce017"`);
        await queryRunner.query(`ALTER TABLE "user_access_menu" DROP CONSTRAINT "FK_d3bcc1bb6cb6704dfe86cab0ea1"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_44c97f0f9e08daa526765a7fe94"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "userAccessId"`);
        await queryRunner.query(`DROP TABLE "user_access_menu"`);
        await queryRunner.query(`DROP TABLE "menu"`);
        await queryRunner.query(`DROP TABLE "user_access"`);
    }

}
