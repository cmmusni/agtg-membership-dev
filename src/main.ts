import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      strategy: 'excludeAll',
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('AGTG Attendance Api')
    .setDescription('This Api is for the use of AGTG application Only')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  // Vercel does not bundle swagger-ui-dist's static files, so load them from a CDN there.
  const swaggerCdn = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14';
  SwaggerModule.setup(
    '/swagger',
    app,
    document,
    process.env.VERCEL
      ? {
          customCssUrl: `${swaggerCdn}/swagger-ui.css`,
          customJs: [
            `${swaggerCdn}/swagger-ui-bundle.js`,
            `${swaggerCdn}/swagger-ui-standalone-preset.js`,
          ],
        }
      : undefined,
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
