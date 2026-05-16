import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { render } from '@react-email/components';
import { ConfirmationTemplate } from './templates/confirmation.template';
import { ResetPasswordTemplate } from './templates/reset-password.template';
import { TwoFactorAuthTemplate } from './templates/two-factor-auth.tempalte';

@Injectable()
export class MailService {
  public constructor(
    private readonly mailerSevice: MailerService,
    private readonly configSevice: ConfigService,
  ) {}

  public async sendConfirmationEmail(email: string, token: string) {
    const domain = this.configSevice.getOrThrow<string>('ALLOWED_ORIGIN');
    const html = await render(ConfirmationTemplate({ domain, token }));

    return this.sendMail(email, 'Email Cofirmation', html);
  }

  public async sendPasswordResetEmail(email: string, token: string) {
    const domain = this.configSevice.getOrThrow<string>('ALLOWED_ORIGIN');
    const html = await render(ResetPasswordTemplate({ domain, token }));

    return this.sendMail(email, 'Password Reset', html);
  }

  public async sendTwoFactorTokenEmail(email: string, token: string) {
    const html = await render(TwoFactorAuthTemplate({ token }));

    return this.sendMail(email, 'Two Factor Authentication ', html);
  }

  private sendMail(email: string, subject: string, html: string) {
    return this.mailerSevice.sendMail({
      to: email,
      subject,
      html,
    });
  }
}
