import {
  Controller,
  Post,
  Get,
  Body,
  Logger,
  UseGuards,
  Req,
} from '@nestjs/common';
import { LlmProxyService } from './llm-proxy.service';
import {
  ChatCompletionRequestDto,
  ChatCompletionResponseDto,
} from './dto/chat-completion.dto';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { ApiKeyInfo } from '../api-keys/api-keys.service';

interface RequestWithApiKey extends Request {
  apiKeyInfo?: ApiKeyInfo;
}

@Controller()
export class LlmProxyController {
  private readonly logger = new Logger(LlmProxyController.name);

  constructor(private readonly llmProxyService: LlmProxyService) {}

  @Post('v1/chat/completions')
  @UseGuards(ApiKeyGuard)
  async chatCompletions(
    @Body() request: ChatCompletionRequestDto,
    @Req() req: RequestWithApiKey,
  ): Promise<ChatCompletionResponseDto> {
    return this.llmProxyService.chatCompletion(request, req.apiKeyInfo);
  }

  @Get('v1/models')
  getModels() {
    return this.llmProxyService.getSupportedModels();
  }
}
