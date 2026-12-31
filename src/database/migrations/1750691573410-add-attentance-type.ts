import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAttentanceType1750691573410 implements MigrationInterface {
    name = 'AddAttentanceType1750691573410'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."attendance_attendance_type_enum" AS ENUM('regular', 'first-timer', 'timer')`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD "attendance_type" "public"."attendance_attendance_type_enum" NOT NULL DEFAULT 'regular'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "attendance" DROP COLUMN "attendance_type"`);
        await queryRunner.query(`DROP TYPE "public"."attendance_attendance_type_enum"`);
    }

}
