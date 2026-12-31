import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';

export interface GoogleAccount {
  sub: string;
  email: string;
}

@Injectable()
export class GoogleTokenVerifier {
  /** Null turns the feature off, leaving the public forms as they were. */
  readonly clientId: string | null;
  private readonly client = new OAuth2Client();
  private readonly logger = new Logger(GoogleTokenVerifier.name);

  constructor(configService: ConfigService) {
    this.clientId = configService.get<string>('GOOGLE_CLIENT_ID') || null;
  }

  async verify(credential: string): Promise<GoogleAccount> {
    if (!this.clientId) {
      throw new ServiceUnavailableException('Google sign-in is not set up.');
    }
    const payload = await this.client
      .verifyIdToken({ idToken: credential, audience: this.clientId })
      .then((ticket) => ticket.getPayload())
      .catch((error: Error) => {
        // Only this failure is ours. Other messages can contain the token, so
        // they must not be logged.
        if (error.message.startsWith('Failed to retrieve verification')) {
          this.logger.error(error.message);
          throw new ServiceUnavailableException(
            'Google sign-in is unavailable right now. Please try again later.',
          );
        }
        return null;
      });

    if (!payload?.sub || !payload.email || !payload.email_verified) {
      throw new UnauthorizedException(
        'Google sign-in could not be verified. Please try again.',
      );
    }
    return { sub: payload.sub, email: payload.email };
  }
}
