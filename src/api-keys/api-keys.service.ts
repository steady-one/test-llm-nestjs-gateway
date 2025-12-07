import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

export interface ApiKeyInfo {
  id: string;
  name: string;
  prefix: string;
  keyHash: string;
  createdAt: Date;
  lastUsedAt: Date | null;
  requestCount: number;
}

export interface ApiKeyUsageLog {
  timestamp: Date;
  keyId: string;
  keyName: string;
  model: string;
  provider: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  status: 'success' | 'error';
  errorMessage?: string;
}

@Injectable()
export class ApiKeysService {
  private readonly logger = new Logger(ApiKeysService.name);

  // 메모리 저장소 (서버 재시작 시 초기화)
  private apiKeys: Map<string, ApiKeyInfo> = new Map();
  private usageLogs: ApiKeyUsageLog[] = [];

  generateApiKey(name: string): { id: string; key: string; prefix: string } {
    // 랜덤 32바이트 생성
    const randomBytes = crypto.randomBytes(32);
    const keyBody = randomBytes.toString('base64url');
    const key = `llm_sk_${keyBody}`;

    // SHA-256 해시 생성 (저장용)
    const keyHash = crypto.createHash('sha256').update(key).digest('hex');

    // Prefix 추출 (표시용)
    const prefix = key.substring(0, 12);

    // ID 생성
    const id = crypto.randomUUID();

    // 저장
    this.apiKeys.set(keyHash, {
      id,
      name,
      prefix,
      keyHash,
      createdAt: new Date(),
      lastUsedAt: null,
      requestCount: 0,
    });

    this.logger.log(`🔑 New API Key created: ${name} (${prefix}...)`);

    return { id, key, prefix };
  }

  validateApiKey(key: string): ApiKeyInfo | null {
    const keyHash = crypto.createHash('sha256').update(key).digest('hex');
    const keyInfo = this.apiKeys.get(keyHash);

    if (keyInfo) {
      // 마지막 사용 시간 업데이트
      keyInfo.lastUsedAt = new Date();
      keyInfo.requestCount++;
    }

    return keyInfo || null;
  }

  getAllKeys(): Omit<ApiKeyInfo, 'keyHash'>[] {
    return Array.from(this.apiKeys.values()).map(({ keyHash, ...rest }) => rest);
  }

  deleteKey(id: string): boolean {
    for (const [hash, info] of this.apiKeys.entries()) {
      if (info.id === id) {
        this.apiKeys.delete(hash);
        this.logger.log(`🗑️ API Key deleted: ${info.name} (${info.prefix}...)`);
        return true;
      }
    }
    return false;
  }

  logUsage(log: ApiKeyUsageLog): void {
    this.usageLogs.push(log);

    // 콘솔에 상세 로그 출력
    const statusIcon = log.status === 'success' ? '✅' : '❌';
    const tokens = log.status === 'success'
      ? `${log.inputTokens} → ${log.outputTokens} tokens`
      : log.errorMessage;

    this.logger.log(
      `${statusIcon} [${log.keyName}] ${log.provider}/${log.model} | ${tokens} | ${log.latencyMs}ms`
    );
  }

  getUsageLogs(keyId?: string, limit = 100): ApiKeyUsageLog[] {
    let logs = this.usageLogs;

    if (keyId) {
      logs = logs.filter(log => log.keyId === keyId);
    }

    return logs.slice(-limit).reverse();
  }

  getStats(): {
    totalKeys: number;
    totalRequests: number;
    requestsByProvider: Record<string, number>;
    requestsByModel: Record<string, number>;
  } {
    const requestsByProvider: Record<string, number> = {};
    const requestsByModel: Record<string, number> = {};

    for (const log of this.usageLogs) {
      requestsByProvider[log.provider] = (requestsByProvider[log.provider] || 0) + 1;
      requestsByModel[log.model] = (requestsByModel[log.model] || 0) + 1;
    }

    return {
      totalKeys: this.apiKeys.size,
      totalRequests: this.usageLogs.length,
      requestsByProvider,
      requestsByModel,
    };
  }
}
