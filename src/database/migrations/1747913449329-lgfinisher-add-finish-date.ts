import { MigrationInterface, QueryRunner } from "typeorm";

export class LgfinisherAddFinishDate1747913449329 implements MigrationInterface {
    name = 'LgfinisherAddFinishDate1747913449329'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "lg_finisher" ADD "finish_date" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "lg_finisher" DROP COLUMN "finish_date"`);
    }

}
