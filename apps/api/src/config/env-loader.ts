import { config } from 'dotenv';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';

export function getBackendEnvFilePath(): string {
  return resolve(__dirname, '..', '..', '.env');
}

export function loadBackendEnvironment(): void {
  const envPath = getBackendEnvFilePath();
  
  // Load from .env file
  const result = config({ path: envPath });
  const error = result.error as NodeJS.ErrnoException | undefined;
  if (error && error.code !== 'ENOENT') {
    throw error;
  }

  // Validate critical environment variables
  const requiredVars = ['TWELVE_DATA_API_KEY', 'TWELVE_DATA_API_BASE_URL'];
  const missing: string[] = [];
  
  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (!value || !value.trim()) {
      missing.push(varName);
    }
  }

  // Log loading status for debugging
  console.log(`[env-loader] Loaded from: ${envPath}`);
  console.log(`[env-loader] File exists: ${existsSync(envPath)}`);
  console.log(`[env-loader] TWELVE_DATA_API_KEY present: ${Boolean(process.env.TWELVE_DATA_API_KEY?.trim())}`);
  console.log(`[env-loader] TWELVE_DATA_API_BASE_URL present: ${Boolean(process.env.TWELVE_DATA_API_BASE_URL?.trim())}`);
  
  if (missing.length > 0) {
    console.error(`[env-loader] Missing critical environment variables: ${missing.join(', ')}`);
  }
}
