import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ApiKeysService } from './api-keys.service';
import { CreateKeyDto } from './dto/create-key.dto';

@Controller('api/keys')
export class ApiKeysController {
  private readonly logger = new Logger(ApiKeysController.name);

  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Post()
  createKey(@Body() createKeyDto: CreateKeyDto) {
    const result = this.apiKeysService.generateApiKey(createKeyDto.name);

    return {
      message: 'API Key created successfully. Save this key - it will not be shown again!',
      id: result.id,
      name: createKeyDto.name,
      key: result.key,
      prefix: result.prefix,
    };
  }

  @Get()
  getAllKeys() {
    return {
      keys: this.apiKeysService.getAllKeys(),
    };
  }

  @Delete(':id')
  deleteKey(@Param('id') id: string) {
    const deleted = this.apiKeysService.deleteKey(id);

    if (!deleted) {
      throw new NotFoundException('API Key not found');
    }

    return { message: 'API Key deleted successfully' };
  }

  @Get('usage')
  getUsageLogs(
    @Query('keyId') keyId?: string,
    @Query('limit') limit?: string,
  ) {
    const logs = this.apiKeysService.getUsageLogs(
      keyId,
      limit ? parseInt(limit, 10) : 100,
    );

    return { logs };
  }

  @Get('stats')
  getStats() {
    return this.apiKeysService.getStats();
  }
}
