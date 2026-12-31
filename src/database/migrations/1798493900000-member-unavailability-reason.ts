import { MigrationInterface, QueryRunner } from 'typeorm';

export class MemberUnavailabilityReason1798493900000
  implements MigrationInterface
{
  name = 'MemberUnavailabilityReason1798493900000';

  // Nullable because dates blocked before this have no reason.
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "member_unavailability" ADD "reason" character varying(200)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "member_unavailability" DROP COLUMN "reason"`,
    );
  }
}
