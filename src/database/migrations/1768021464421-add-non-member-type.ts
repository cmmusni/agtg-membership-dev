import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNonMemberType1768021464421 implements MigrationInterface {
    name = 'AddNonMemberType1768021464421'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."members_member_type_enum" AS ENUM('internal', 'external')`);
        await queryRunner.query(`ALTER TABLE "members" ADD "member_type" "public"."members_member_type_enum" NOT NULL DEFAULT 'internal'`);
        await queryRunner.query(`CREATE TYPE "public"."members_external_member_type_enum" AS ENUM('member', 'lg_non_member')`);
        await queryRunner.query(`ALTER TABLE "members" ADD "external_member_type" "public"."members_external_member_type_enum" NOT NULL DEFAULT 'member'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "external_member_type"`);
        await queryRunner.query(`DROP TYPE "public"."members_external_member_type_enum"`);
        await queryRunner.query(`ALTER TABLE "members" DROP COLUMN "member_type"`);
        await queryRunner.query(`DROP TYPE "public"."members_member_type_enum"`);
    }

}
