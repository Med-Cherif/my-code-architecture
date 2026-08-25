import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, Repository } from 'typeorm';

import { User } from '../entity/user.entity';
import { SearchParamsRule } from '../common/filter/filter.types';
import { filterWithFind } from '../common/filter/find-filter.utils';
import { UserNotFoundException } from '../exceptions/user.exceptions';
import type { GetThingsDto } from './dto/get-things.dto';

@Injectable()
export class ThingsService {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  getAll(query: GetThingsDto) {
    return filterWithFind(this.repository, query as never, {
      filters: {
        status: { path: 'status', rule: SearchParamsRule.EQUALS },
      },
      smartSearch: [{ path: 'id', isId: true }, { path: 'name' }],
      sort: {
        allowed: ['createdAt', 'name'],
        default: { field: 'createdAt', order: 'DESC' },
      },
    });
  }

  async getDetails(options: FindOneOptions<User>) {
    const thing = await this.repository.findOne(options);

    if (!thing) throw new UserNotFoundException();

    return thing;
  }
}
