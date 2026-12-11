import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, Not, Repository } from 'typeorm';

import { PermissionsService } from '../permissions/permissions.service';
import { SessionService } from '../session/session.service';
import { User } from '../entity/user.entity';
import { UserRole, UserStatus } from '../common/enums/user.enums';
import { SearchParamsRule } from '../common/filter/filter.types';
import { filterWithFind } from '../common/filter/find-filter.utils';
import { hash } from '../common/utils/hash.utils';
import {
  UserCannotBeModifiedException,
  UserDuplicateFieldsException,
  UserNotFoundException,
} from '../exceptions/user.exceptions';
import type { CreateUserDto } from './dto/create-user.dto';
import type { GetUsersDto } from './dto/get-users.dto';
import type { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly permissionsService: PermissionsService,
    private readonly sessionService: SessionService,
  ) {}

  private async validateUniqueFields(
    dto: CreateUserDto | UpdateUserDto,
    userId?: string,
  ) {
    const duplicatedFields: string[] = [];

    const uniqueFields: { field: keyof User; attribute: string; value?: string }[] =
      [
        { field: 'email', attribute: 'email', value: dto.email },
        { field: 'phone', attribute: 'phone', value: dto.phone },
      ];

    const filteredFields = uniqueFields.filter(
      (field) => field.value !== undefined,
    );

    const results = await Promise.all(
      filteredFields.map((field) =>
        this.userRepository.exists({
          where: {
            [field.field]: field.value,
            ...(userId && { id: Not(userId) }),
          },
        }),
      ),
    );

    filteredFields.forEach((field, index) => {
      if (results[index] === true) duplicatedFields.push(field.attribute);
    });

    if (duplicatedFields.length > 0) {
      throw new UserDuplicateFieldsException(duplicatedFields);
    }
  }

  private validateModifiable(user: User, actorId: string) {
    if (user.role === UserRole.OWNER) {
      throw new UserCannotBeModifiedException(
        'The owner account cannot be modified this way',
      );
    }

    if (user.id === actorId) {
      throw new UserCannotBeModifiedException(
        'Users cannot modify their own account this way',
      );
    }
  }

  private async updateStatus(
    userId: string,
    actorId: string,
    status: UserStatus,
  ) {
    const user = await this.getDetails({ where: { id: userId } });

    this.validateModifiable(user, actorId);

    const instance = this.userRepository.create({ ...user, status });
    const updated = await this.userRepository.save(instance);

    if (status === UserStatus.SUSPENDED) {
      await this.sessionService.revokeAllForUser(userId);
    }

    return updated;
  }

  getAll(query: GetUsersDto) {
    return filterWithFind(
      this.userRepository,
      query as never,
      {
        filters: {
          status: { path: 'status', rule: SearchParamsRule.EQUALS },
          role: { path: 'role', rule: SearchParamsRule.EQUALS },
        },
        smartSearch: [
          { path: 'id', isId: true },
          { path: 'name' },
          { path: 'email' },
          { path: 'phone' },
        ],
        sort: {
          allowed: ['createdAt', 'name', 'email'],
          default: { field: 'createdAt', order: 'DESC' },
        },
      },
      { relations: { userPermissions: true } },
    );
  }

  async getStats() {
    const [total, active, suspended] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { status: UserStatus.ACTIVE } }),
      this.userRepository.count({ where: { status: UserStatus.SUSPENDED } }),
    ]);

    return { total, active, suspended };
  }

  async getDetails(options: FindOneOptions<User>) {
    const user = await this.userRepository.findOne(options);

    if (!user) throw new UserNotFoundException();

    return user;
  }

  async create(data: CreateUserDto) {
    await this.validateUniqueFields(data);

    const instance = this.userRepository.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role,
      passwordHash: await hash(data.password),
      status: UserStatus.ACTIVE,
    });

    const user = await this.userRepository.save(instance);

    await this.permissionsService.assignDefaultPermissions(user.id, user.role);

    return this.getDetails({ where: { id: user.id } });
  }

  async update(userId: string, actorId: string, data: UpdateUserDto) {
    const user = await this.getDetails({ where: { id: userId } });

    this.validateModifiable(user, actorId);
    await this.validateUniqueFields(data, userId);

    const instance = this.userRepository.create({ ...user, ...data });

    return this.userRepository.save(instance);
  }

  suspend(userId: string, actorId: string) {
    return this.updateStatus(userId, actorId, UserStatus.SUSPENDED);
  }

  activate(userId: string, actorId: string) {
    return this.updateStatus(userId, actorId, UserStatus.ACTIVE);
  }

  async delete(userId: string, actorId: string) {
    const user = await this.getDetails({ where: { id: userId } });

    this.validateModifiable(user, actorId);
    await this.sessionService.revokeAllForUser(userId);
    await user.softRemove();

    return user;
  }
}
