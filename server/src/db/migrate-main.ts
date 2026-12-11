import { ConfigError, loadMigrateConfig } from '../config';
import { migrate } from './migrate';

try {
  await migrate(loadMigrateConfig(process.env));
} catch (err) {
  console.error(err instanceof ConfigError ? `Cấu hình sai: ${err.message}` : `Migration thất bại: ${(err as Error).message}`);
  process.exit(1);
}
