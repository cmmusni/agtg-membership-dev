import { MigrationInterface, QueryRunner } from "typeorm";

export class CellGroupLeaderMemberRelation1752676197035 implements MigrationInterface {
    name = 'CellGroupLeaderMemberRelation1752676197035'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "cellgroup_leader" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nickname" character varying, "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), "member_id" uuid, CONSTRAINT "REL_c407a34cdd190152f11b9f9b67" UNIQUE ("member_id"), CONSTRAINT "PK_f76add92622c030c94b0eb95c5c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "cellgroup_leader_member" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_date" TIMESTAMP DEFAULT now(), "updated_date" TIMESTAMP DEFAULT now(), "leader_id" uuid, "member_id" uuid, CONSTRAINT "REL_02804423159bb2c0acbc9b4e9d" UNIQUE ("member_id"), CONSTRAINT "PK_c407a34cdd190152f11b9f9b67a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "cellgroup_leader" ADD CONSTRAINT "FK_c407a34cdd190152f11b9f9b67a" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "cellgroup_leader_member" ADD CONSTRAINT "FK_1da040bf81764aae3e0a24c72e8" FOREIGN KEY ("leader_id") REFERENCES "cellgroup_leader"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "cellgroup_leader_member" ADD CONSTRAINT "FK_02804423159bb2c0acbc9b4e9dc" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cellgroup_leader_member" DROP CONSTRAINT "FK_02804423159bb2c0acbc9b4e9dc"`);
        await queryRunner.query(`ALTER TABLE "cellgroup_leader_member" DROP CONSTRAINT "FK_1da040bf81764aae3e0a24c72e8"`);
        await queryRunner.query(`ALTER TABLE "cellgroup_leader" DROP CONSTRAINT "FK_c407a34cdd190152f11b9f9b67a"`);
        await queryRunner.query(`DROP TABLE "cellgroup_leader_member"`);
        await queryRunner.query(`DROP TABLE "cellgroup_leader"`);
    }

}
