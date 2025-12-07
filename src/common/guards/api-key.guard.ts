import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ApiKeysService } from '../../api-keys/api-keys.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly logger = new Logger(ApiKeyGuard.name);

  constructor(private readonly apiKeysService: ApiKeysService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException({
        code: 'MISSING_API_KEY',
        message: 'Authorization header is required. Use: Authorization: Bearer llm_sk_xxx',
      });
    }

    // Bearer 토큰 파싱
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new UnauthorizedException({
        code: 'INVALID_AUTH_FORMAT',
        message: 'Invalid authorization format. Use: Authorization: Bearer llm_sk_xxx',
      });
    }

    const apiKey = parts[1];

    // API Key 검증
    const keyInfo = this.apiKeysService.validateApiKey(apiKey);

    if (!keyInfo) {
      this.logger.warn(`🚫 Invalid API Key attempt: ${apiKey.substring(0, 12)}...`);
      throw new UnauthorizedException({
        code: 'INVALID_API_KEY',
        message: 'Invalid API Key',
      });
    }

    // Request에 keyInfo 첨부 (나중에 사용)
    request.apiKeyInfo = keyInfo;

    this.logger.debug(`🔓 Authenticated: ${keyInfo.name} (${keyInfo.prefix}...)`);

    return true;
  }
}
