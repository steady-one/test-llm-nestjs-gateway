import {
  Injectable,
  BadRequestException,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ChatCompletionRequestDto,
  ChatCompletionResponseDto,
} from './dto/chat-completion.dto';
import {
  PROVIDER_ENDPOINTS,
  getProviderForModel,
  SUPPORTED_MODELS,
  ProviderName,
} from './providers/provider.config';
import { ApiKeysService, ApiKeyInfo } from '../api-keys/api-keys.service';

@Injectable()
export class LlmProxyService {
  private readonly logger = new Logger(LlmProxyService.name);

  constructor(
    private configService: ConfigService,
    private apiKeysService: ApiKeysService,
  ) {}

  async chatCompletion(
    request: ChatCompletionRequestDto,
    keyInfo?: ApiKeyInfo,
  ): Promise<ChatCompletionResponseDto> {
    const { model } = request;
    const startTime = Date.now();

    // 1. 모델명으로 Provider 결정
    const provider = getProviderForModel(model);
    if (!provider) {
      throw new BadRequestException({
        code: 'UNSUPPORTED_MODEL',
        message: `Model '${model}' is not supported. Supported models: ${SUPPORTED_MODELS.join(', ')}`,
      });
    }

    // 2. Provider API Key 가져오기
    const apiKey = this.getApiKey(provider);
    if (!apiKey) {
      throw new HttpException(
        {
          code: 'PROVIDER_NOT_CONFIGURED',
          message: `API key for provider '${provider}' is not configured`,
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // 3. Provider 엔드포인트로 요청 전송
    const endpoint = PROVIDER_ENDPOINTS[provider];
    const url = `${endpoint}/chat/completions`;

    // 콘솔에 요청 시작 로그
    this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    this.logger.log(`📤 REQUEST`);
    this.logger.log(`   Key: ${keyInfo?.name || 'Anonymous'} (${keyInfo?.prefix || 'N/A'}...)`);
    this.logger.log(`   Provider: ${provider.toUpperCase()}`);
    this.logger.log(`   Model: ${model}`);
    this.logger.log(`   Messages: ${request.messages.length}`);
    this.logger.log(`   URL: ${url}`);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...request,
          stream: false,
        }),
      });

      const latencyMs = Date.now() - startTime;

      if (!response.ok) {
        const errorBody = await response.text();
        this.logger.error(`Provider error: ${response.status} - ${errorBody}`);

        let errorMessage = `Provider '${provider}' returned error`;
        let errorDetails: any = {};

        try {
          errorDetails = JSON.parse(errorBody);
          errorMessage = errorDetails?.error?.message || errorMessage;
        } catch {
          errorMessage = errorBody || errorMessage;
        }

        // 에러 로깅
        if (keyInfo) {
          this.apiKeysService.logUsage({
            timestamp: new Date(),
            keyId: keyInfo.id,
            keyName: keyInfo.name,
            model,
            provider,
            inputTokens: 0,
            outputTokens: 0,
            latencyMs,
            status: 'error',
            errorMessage,
          });
        }

        this.logger.log(`📥 RESPONSE (ERROR)`);
        this.logger.log(`   Status: ${response.status}`);
        this.logger.log(`   Error: ${errorMessage}`);
        this.logger.log(`   Latency: ${latencyMs}ms`);
        this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

        throw new HttpException(
          {
            code: 'PROVIDER_ERROR',
            message: errorMessage,
            details: {
              provider,
              status: response.status,
              error: errorDetails,
            },
          },
          response.status >= 500 ? HttpStatus.BAD_GATEWAY : response.status,
        );
      }

      const result = await response.json();
      const inputTokens = result?.usage?.prompt_tokens || 0;
      const outputTokens = result?.usage?.completion_tokens || 0;

      // 성공 로깅
      if (keyInfo) {
        this.apiKeysService.logUsage({
          timestamp: new Date(),
          keyId: keyInfo.id,
          keyName: keyInfo.name,
          model,
          provider,
          inputTokens,
          outputTokens,
          latencyMs,
          status: 'success',
        });
      }

      this.logger.log(`📥 RESPONSE (SUCCESS)`);
      this.logger.log(`   Input Tokens: ${inputTokens}`);
      this.logger.log(`   Output Tokens: ${outputTokens}`);
      this.logger.log(`   Total Tokens: ${inputTokens + outputTokens}`);
      this.logger.log(`   Latency: ${latencyMs}ms`);
      this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      const latencyMs = Date.now() - startTime;

      // 연결 에러 로깅
      if (keyInfo) {
        this.apiKeysService.logUsage({
          timestamp: new Date(),
          keyId: keyInfo.id,
          keyName: keyInfo.name,
          model,
          provider,
          inputTokens: 0,
          outputTokens: 0,
          latencyMs,
          status: 'error',
          errorMessage: error.message,
        });
      }

      this.logger.error(`Request failed: ${error.message}`);
      throw new HttpException(
        {
          code: 'PROVIDER_CONNECTION_ERROR',
          message: `Failed to connect to provider '${provider}': ${error.message}`,
        },
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  private getApiKey(provider: ProviderName): string | undefined {
    const keyMap: Record<ProviderName, string> = {
      openai: 'OPENAI_API_KEY',
      anthropic: 'ANTHROPIC_API_KEY',
      google: 'GOOGLE_API_KEY',
      xai: 'XAI_API_KEY',
    };

    return this.configService.get<string>(keyMap[provider]);
  }

  getSupportedModels(): { models: string[]; providers: Record<string, string[]> } {
    const providers: Record<string, string[]> = {
      openai: [],
      anthropic: [],
      google: [],
      xai: [],
    };

    for (const model of SUPPORTED_MODELS) {
      const provider = getProviderForModel(model);
      if (provider) {
        providers[provider].push(model);
      }
    }

    return {
      models: SUPPORTED_MODELS,
      providers,
    };
  }
}
