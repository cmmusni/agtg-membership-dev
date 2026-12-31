import { applyDecorators } from '@nestjs/common';
import { IsDateString, Matches, ValidationOptions } from 'class-validator';

export const IsDateOnly = (options?: ValidationOptions) =>
  applyDecorators(
    Matches(/^\d{4}-\d{2}-\d{2}$/, {
      message: '$property must be in YYYY-MM-DD format',
      ...options,
    }),
    IsDateString({ strict: true }, options),
  );
