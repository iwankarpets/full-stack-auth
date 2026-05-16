import {
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { UserService } from 'src/user/user.service';
import { AuthMethod, User } from 'prisma/__generated__';
import { Request, Response } from 'express';
import { LoginDto } from './dto/login.dto';
import { verify } from 'argon2';
import { ConfigService } from '@nestjs/config';
import { ProviderService } from './provider/provider.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { EmailConfirmationService } from 'src/email-confirmation/email-confirmation.service';
import { TwoFactorAuthService } from 'src/two-factor-auth/two-factor-auth.service';

@Injectable()
export class AuthService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    private readonly providerService: ProviderService,
    private readonly emailConfirmationService: EmailConfirmationService,
    private readonly twoFactorAuthService: TwoFactorAuthService,
  ) {}

  public async register(req: Request, dto: RegisterDto) {
    const isExists = await this.userService.findByEmail(dto.email);

    if (isExists) {
      throw new ConflictException('The email already exists');
    }

    const newUser = await this.userService.create(
      dto.email,
      dto.password,
      dto.name,
      '',
      AuthMethod.CREDENTIALS,
      false,
    );

    await this.emailConfirmationService.sendVerificationToken(newUser.email);

    return {
      message:
        'You have successfully registered. Please confirm your email. The message has been sent to your email address',
    };
  }

  public async login(req: Request, dto: LoginDto) {
    const user = await this.userService.findByEmail(dto.email);

    if (!user || !user.password) {
      throw new NotFoundException('User not found');
    }

    const isValidPassword = await verify(user.password, dto.password);

    if (!isValidPassword) {
      throw new UnauthorizedException(
        'Incorrect password, please try one more time',
      );
    }

    if (!user.isVerified) {
      await this.emailConfirmationService.sendVerificationToken(user.email);
      throw new UnauthorizedException(
        `Your email aren't confirmed. Please, check your email and confirm adress`,
      );
    }

    if (user.isTwoFactorEnabled) {
      if (!dto.code) {
        await this.twoFactorAuthService.sendTwoFactorToken(user.email);

        return {
          message:
            'Check your email. A two-factor authentication code is require',
        };
      }

      await this.twoFactorAuthService.validateTwoFactorToken(
        user.email,
        dto.code,
      );
    }

    return this.saveSession(req, user);
  }

  public async extractProfileFromCode(
    req: Request,
    provider: string,
    code: string,
  ) {
    const providerInstance = this.providerService.findByService(provider);

    if (!providerInstance) {
      throw new UnauthorizedException(`Provider "${provider}" not supported`);
    }

    const profile = await providerInstance.findUserByCode(code);

    if (!profile) {
      throw new UnauthorizedException(
        'Failed to fetch user profile from provider',
      );
    }

    if (!profile.email) {
      throw new UnauthorizedException(
        'Provider did not return an email address',
      );
    }

    if (!profile.provider) {
      throw new UnauthorizedException('Provider name missing in profile');
    }

    if (!profile.id) {
      throw new UnauthorizedException(
        'Provider account ID (profile.id) missing',
      );
    }

    if (!profile.expires_at) {
      throw new UnauthorizedException(
        'Provider did not return token expiration',
      );
    }

    const account = await this.prismaService.account.findFirst({
      where: {
        provider: profile.provider,
        providerAccountId: profile.id,
      },
    });

    let user: User | null = null;

    if (account && account.userId) {
      user = await this.userService.findById(account.userId);
      if (user) {
        return this.saveSession(req, user);
      }
    }

    user = await this.userService.findByEmail(profile.email);
    if (user) {
      await this.prismaService.account.create({
        data: {
          userId: user.id,
          type: 'oauth',
          provider: profile.provider,
          providerAccountId: profile.id, // ✅ обязательно
          accessToken: profile.access_token,
          refreshToken: profile.refresh_token ?? null,
          expiresAt: profile.expires_at,
        },
      });
      return this.saveSession(req, user);
    }

    user = await this.userService.create(
      profile.email,
      '',
      profile.name ?? '',
      profile.picture ?? '',
      AuthMethod[
        profile.provider.toLocaleUpperCase() as keyof typeof AuthMethod
      ],
      true,
    );

    await this.prismaService.account.create({
      data: {
        userId: user.id,
        type: 'oauth',
        provider: profile.provider,
        providerAccountId: profile.id,
        accessToken: profile.access_token,
        refreshToken: profile.refresh_token ?? null,
        expiresAt: profile.expires_at,
      },
    });

    return this.saveSession(req, user);
  }

  public async logout(req: Request, res: Response): Promise<void> {
    return new Promise((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) {
          return reject(
            new InternalServerErrorException("Couldn't resolve session"),
          );
        }
        res.clearCookie(this.configService.getOrThrow<string>('SESSION_NAME'));

        resolve();
      });
    });
  }

  public async saveSession(req: Request, user: User) {
    return new Promise((resolve, reject) => {
      req.session.userId = user.id;

      req.session.save((err) => {
        if (err) {
          return reject(
            new InternalServerErrorException("Couldn't save session"),
          );
        }
        resolve({ user });
      });
    });
  }
}
