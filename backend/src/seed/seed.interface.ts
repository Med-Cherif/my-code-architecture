import { DataSource } from 'typeorm';

export default abstract class SeedInterface {
  abstract run(dataSource: DataSource): Promise<void>;
}
