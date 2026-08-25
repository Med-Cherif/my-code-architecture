import { HttpStatus } from '@nestjs/common';

import { BaseException } from './base.exception';
import { ErrorCode } from '../common/enums/error.enums';

export class UserNotFoundException extends BaseException {
  constructor() {
    super(ErrorCode.USER_NOT_FOUND, 'User not found', HttpStatus.NOT_FOUND);
  }
}

export class UserDuplicateFieldsException extends BaseException {
  constructor(duplicatedFields: string[]) {
    super(
      ErrorCode.USER_DUPLICATE_FIELDS,
      'Duplicate user fields detected',
      HttpStatus.CONFLICT,
      { duplicatedFields },
    );
  }
}

export class UserCannotBeModifiedException extends BaseException {
  constructor(reason = 'This user cannot be modified') {
    super(ErrorCode.USER_CANNOT_BE_MODIFIED, reason, HttpStatus.CONFLICT);
  }
}
