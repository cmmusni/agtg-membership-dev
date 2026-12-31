import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateLifegroupTopic1745421046885 implements MigrationInterface {
    name = 'UpdateLifegroupTopic1745421046885'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "focusgroup_topic" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lifeGroupTopicId" uuid, "focusGroupId" uuid, CONSTRAINT "PK_9f227fbd811a7afef4d7a899032" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "focus_group" ADD "description" character varying`);
        await queryRunner.query(`ALTER TABLE "focusgroup_topic" ADD CONSTRAINT "FK_b0f4a5699ebee20cb936590b9db" FOREIGN KEY ("lifeGroupTopicId") REFERENCES "life_group_topic"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "focusgroup_topic" ADD CONSTRAINT "FK_23297f20f3f73a7f382093da21b" FOREIGN KEY ("focusGroupId") REFERENCES "focus_group"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "focusgroup_topic" DROP CONSTRAINT "FK_23297f20f3f73a7f382093da21b"`);
        await queryRunner.query(`ALTER TABLE "focusgroup_topic" DROP CONSTRAINT "FK_b0f4a5699ebee20cb936590b9db"`);
        await queryRunner.query(`ALTER TABLE "focus_group" DROP COLUMN "description"`);
        await queryRunner.query(`DROP TABLE "focusgroup_topic"`);
    }

}
