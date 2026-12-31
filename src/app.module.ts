import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MemberModule } from './members/member.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './users/user.module';
// import 'dotenv/config';
import { typeORMConfig } from './config/typeorm.config';
import { AreaModule } from './area/area.module';
import { LocationModule } from './location/location.module';
import { EventModule } from './events/event.module';
import { SchedulenModule } from './schedule/schedule.module';
import { AttendanceModule } from './attendance/attendance.module';
import { EventTypeModule } from './eventType/eventType.module';
import { FocusGroupModule } from './focusGroup/focusGroup.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { LifeGroupTopicModule } from './lifeGroupTopic/lifeGroupTopic.module';
import { LifeGroupSubTopicModule } from './lifeGroupSubTopic/lifeGroupSubTopic.module';
import { LgFinisherModule } from './lgFinisher/lgFinisher.module';
import { MenuModule } from './menu/menu.module';
import { UserAccessModule } from './userAccess/userAccess.module';
import { CellgroupLeaderModule } from './cellgroupLeaders/cellgroup-leader.module';
import { ReportsModule } from './reports/report.module';
import { MinistryModule } from './ministry/ministry.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(typeORMConfig),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    DashboardModule,
    MemberModule,
    UserModule,
    AreaModule,
    LocationModule,
    EventModule,
    SchedulenModule,
    AttendanceModule,
    EventTypeModule,
    FocusGroupModule,
    LifeGroupTopicModule,
    LifeGroupSubTopicModule,
    LgFinisherModule,
    MenuModule,
    UserAccessModule,
    CellgroupLeaderModule,
    ReportsModule,
    MinistryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
