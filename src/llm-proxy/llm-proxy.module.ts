import { Module } from '@nestjs/common';
import { LlmProxyController } from './llm-proxy.controller';
import { LlmProxyService } from './llm-proxy.service';

@Module({
  controllers: [LlmProxyController],
  providers: [LlmProxyService],
  exports: [LlmProxyService],
})
export class LlmProxyModule {}
