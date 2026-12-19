import { Module } from '@nestjs/common';

import { CrmController } from './crm.controller';
import { CrmService } from './crm.service';
import { MockCrmController } from './mock-crm.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
  ],

  controllers: [
    CrmController,
    MockCrmController,
  ],

  providers: [
    CrmService,
  ],

  exports: [
    CrmService,
  ],
})
export class CrmModule {}