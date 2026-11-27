import { Logger } from '@nestjs/common';

/**
 * Environment Configuration Validator
 * 
 * Ensures all critical environment variables are properly configured
 * for the current environment (development, staging, production).
 * 
 * Enforces production safety:
 * - Strong JWT secrets
 * - No hardcoded credentials
 * - Disabled test funding in production
 * - Valid database configuration
 */
export class EnvironmentValidator {
  private static readonly logger = new Logger(EnvironmentValidator.name);

  /**
   * Validates all required environment variables
   * Throws error if any critical variable is missing or invalid
   */
  static validate(): void {
    const env = process.env.NODE_ENV || 'development';
    const isDev = env === 'development';
    const isProd = env === 'production';
    const isStaging = env === 'staging';

    this.logger.log(`🔍 Validating environment configuration for: ${env}`);

    // Database configuration
    this.validateDatabase();

    // JWT configuration
    this.validateJWT(isProd);

    // Admin configuration
    this.validateAdmin(isProd);

    // Simulated test funding
    this.validateTestFunding(isProd);

    // Market data configuration
    this.validateMarketData(isProd);

    // Environment-specific validation
    if (isProd) {
      this.validateProduction();
    }

    this.logger.log(`✅ Environment configuration is valid`);
  }

  /**
   * Validates database configuration
   */
  private static validateDatabase(): void {
    const required = ['DATABASE_URL', 'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_NAME'];

    for (const key of required) {
      if (!process.env[key]) {
        throw new Error(`❌ Missing required environment variable: ${key}`);
      }
    }

    // Validate database URL format
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl.includes('mysql://')) {
      throw new Error(`❌ DATABASE_URL must use mysql:// protocol, got: ${dbUrl}`);
    }

    this.logger.debug(`✅ Database configuration valid`);
  }

  /**
   * Validates JWT configuration
   * In production, enforces strong secret requirements
   */
  private static validateJWT(isProd: boolean): void {
    const jwtSecret = process.env.JWT_SECRET;
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!jwtSecret) {
      throw new Error(`❌ Missing JWT_SECRET environment variable`);
    }

    if (!jwtRefreshSecret) {
      throw new Error(`❌ Missing JWT_REFRESH_SECRET environment variable`);
    }

    // Production: Enforce strong secrets
    if (isProd) {
      if (jwtSecret.length < 32) {
        throw new Error(
          `❌ Production JWT_SECRET must be at least 32 characters. ` +
          `Current: ${jwtSecret.length} chars. ` +
          `Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
        );
      }

      if (jwtRefreshSecret.length < 32) {
        throw new Error(
          `❌ Production JWT_REFRESH_SECRET must be at least 32 characters. ` +
          `Current: ${jwtRefreshSecret.length} chars. ` +
          `Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
        );
      }

      // Check for default/placeholder secrets
      const defaultSecrets = [
        'day13-trading-platform',
        'change-in-production',
        'change-this',
        'CHANGE_ME',
        'secret-jwt-key',
      ];

      for (const defaultSecret of defaultSecrets) {
        if (jwtSecret.toLowerCase().includes(defaultSecret.toLowerCase())) {
          throw new Error(
            `❌ JWT_SECRET appears to be a placeholder/default value. ` +
            `Must use unique production secret.`
          );
        }
        if (jwtRefreshSecret.toLowerCase().includes(defaultSecret.toLowerCase())) {
          throw new Error(
            `❌ JWT_REFRESH_SECRET appears to be a placeholder/default value. ` +
            `Must use unique production secret.`
          );
        }
      }
    }

    // Validate expiration times
    const accessExpires = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
    const refreshExpires = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

    if (!this.isValidDuration(accessExpires)) {
      throw new Error(`❌ Invalid JWT_ACCESS_EXPIRES_IN format: ${accessExpires}`);
    }

    if (!this.isValidDuration(refreshExpires)) {
      throw new Error(`❌ Invalid JWT_REFRESH_EXPIRES_IN format: ${refreshExpires}`);
    }

    this.logger.debug(`✅ JWT configuration valid`);
  }

  /**
   * Validates admin account configuration
   * In production, admin must not be created via seed
   */
  private static validateAdmin(isProd: boolean): void {
    const adminEmail = process.env.ADMIN_EMAIL?.trim();
    const adminPassword = process.env.ADMIN_PASSWORD?.trim();

    // Production: Admin credentials should not be in environment
    if (isProd) {
      if (adminEmail || adminPassword) {
        this.logger.warn(
          `⚠️  ADMIN_EMAIL and ADMIN_PASSWORD are set in production environment. ` +
          `These should be managed through secure admin creation, not seed script.`
        );
      }
    }

    // If admin credentials are provided, validate them
    if (adminEmail || adminPassword) {
      if (!adminEmail) {
        throw new Error(`❌ ADMIN_EMAIL is required if ADMIN_PASSWORD is provided`);
      }

      if (!adminPassword) {
        throw new Error(`❌ ADMIN_PASSWORD is required if ADMIN_EMAIL is provided`);
      }

      if (adminPassword.length < 8) {
        throw new Error(`❌ ADMIN_PASSWORD must be at least 8 characters`);
      }

      // Validate email format
      if (!this.isValidEmail(adminEmail)) {
        throw new Error(`❌ ADMIN_EMAIL is not a valid email address: ${adminEmail}`);
      }
    }

    this.logger.debug(`✅ Admin configuration valid`);
  }

  /**
   * Validates simulated test funding configuration
   * In production, test funding must be disabled
   */
  private static validateTestFunding(isProd: boolean): void {
    const enabled = process.env.SIMULATED_TEST_FUNDING_ENABLED === 'true';
    const userIds = process.env.SIMULATED_TEST_USER_IDS?.trim();

    // Production: Test funding must be disabled
    if (isProd && enabled) {
      throw new Error(
        `❌ SIMULATED_TEST_FUNDING_ENABLED must be false in production. ` +
        `Current: ${process.env.SIMULATED_TEST_FUNDING_ENABLED}`
      );
    }

    // If enabled, check user IDs
    if (enabled && userIds === '*') {
      throw new Error(
        `❌ SIMULATED_TEST_USER_IDS cannot be "*" (wildcard). ` +
        `Must specify explicit user IDs in development only.`
      );
    }

    // Validate initial balance if test funding is enabled
    if (enabled) {
      const balance = process.env.SIMULATED_TEST_INITIAL_BALANCE;
      if (!balance || isNaN(parseFloat(balance))) {
        throw new Error(`❌ Invalid SIMULATED_TEST_INITIAL_BALANCE: ${balance}`);
      }
    }

    this.logger.debug(`✅ Test funding configuration valid`);
  }

  /**
   * Validates market data configuration
   */
  private static validateMarketData(isProd: boolean): void {
    const baseUrl = process.env.TWELVE_DATA_API_BASE_URL;

    // Validate base URL if configured
    if (baseUrl && !baseUrl.includes('api.twelvedata.com')) {
      this.logger.warn(`⚠️  Unusual TWELVE_DATA_API_BASE_URL: ${baseUrl}`);
    }

    // Expected URL
    const expectedUrl = 'https://api.twelvedata.com';
    if (baseUrl && baseUrl !== expectedUrl) {
      throw new Error(
        `❌ TWELVE_DATA_API_BASE_URL must be exactly: ${expectedUrl} ` +
        `Current: ${baseUrl}`
      );
    }

    // Validate rate limiting configuration
    const quoteCacheTtl = parseInt(process.env.MARKET_DATA_QUOTE_CACHE_TTL || '900000', 10);
    const candleCacheTtl = parseInt(process.env.MARKET_DATA_CANDLE_CACHE_TTL || '300000', 10);
    const minRequestInterval = parseInt(process.env.TWELVE_DATA_MIN_REQUEST_INTERVAL_MS || '8000', 10);

    if (quoteCacheTtl < 0) {
      throw new Error(`❌ MARKET_DATA_QUOTE_CACHE_TTL must be positive`);
    }

    if (candleCacheTtl < 0) {
      throw new Error(`❌ MARKET_DATA_CANDLE_CACHE_TTL must be positive`);
    }

    if (minRequestInterval < 0) {
      throw new Error(`❌ TWELVE_DATA_MIN_REQUEST_INTERVAL_MS must be positive`);
    }

    this.logger.debug(`✅ Market data configuration valid`);
  }

  /**
   * Production-specific validation
   */
  private static validateProduction(): void {
    this.logger.log(`🔐 Running production-specific validation...`);

    // HTTPS should be enforced
    const appUrl = process.env.APP_URL;
    if (appUrl && appUrl.startsWith('http://')) {
      throw new Error(
        `❌ In production, APP_URL must use https:// protocol. ` +
        `Current: ${appUrl}`
      );
    }

    // Node environment must be explicitly set to 'production'
    if (process.env.NODE_ENV !== 'production') {
      throw new Error(`❌ NODE_ENV must be 'production' in production environment`);
    }

    this.logger.log(`✅ Production configuration validated`);
  }

  /**
   * Validates email format
   */
  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validates duration format (e.g., "15m", "7d")
   */
  private static isValidDuration(duration: string): boolean {
    const durationRegex = /^\d+[smhd]$/;
    return durationRegex.test(duration);
  }

  /**
   * Logs environment configuration summary (safe for logs)
   */
  static logSummary(): void {
    const env = process.env.NODE_ENV || 'development';
    const isProd = env === 'production';

    this.logger.log(`📋 Environment Configuration Summary:`);
    this.logger.log(`   Environment: ${env}`);
    this.logger.log(`   Database: ${process.env.DB_NAME}`);
    this.logger.log(`   JWT Secret Length: ${(process.env.JWT_SECRET || '').length} chars`);
    this.logger.log(
      `   Test Funding: ${process.env.SIMULATED_TEST_FUNDING_ENABLED === 'true' ? 'ENABLED (DEV ONLY)' : 'DISABLED'}`
    );
    this.logger.log(
      `   Admin Seed: ${process.env.ADMIN_EMAIL ? 'CONFIGURED' : 'NOT CONFIGURED'}`
    );
    this.logger.log(`   Market Data: Twelve Data API`);
    this.logger.log(`   Rate Limit Protection: ENABLED`);

    if (isProd) {
      this.logger.log(`   🔒 Production Mode: SECURITY ENFORCED`);
    }
  }
}

/**
 * Call this in your main.ts or app.module.ts
 * 
 * Example usage:
 * 
 * ```typescript
 * import { EnvironmentValidator } from './common/utils/environment-validation.util';
 * 
 * async function bootstrap() {
 *   // Validate environment FIRST, before any other initialization
 *   EnvironmentValidator.validate();
 *   EnvironmentValidator.logSummary();
 *   
 *   const app = await NestFactory.create(AppModule);
 *   // ... rest of bootstrap
 * }
 * 
 * bootstrap();
 * ```
 */
