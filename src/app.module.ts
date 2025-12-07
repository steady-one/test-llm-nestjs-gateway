import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { LlmProxyModule } from './llm-proxy/llm-proxy.module';
import { ApiKeysModule } from './api-keys/api-keys.module';
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    ApiKeysModule,
    LlmProxyModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
