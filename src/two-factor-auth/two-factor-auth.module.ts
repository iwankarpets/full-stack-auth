import { Module } from '@nestjs/common';
import { TwoFactorAuthService } from './two-factor-auth.service';
import { MailService } from 'src/libs/mail/mail.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MailModule } from 'src/libs/mail/mail.module';

@Module({
  imports: [PrismaModule, MailModule],
  providers: [TwoFactorAuthService, MailService],
  exports: [TwoFactorAuthService],
})
export class TwoFactorAuthModule {}
