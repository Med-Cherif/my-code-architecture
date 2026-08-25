import { ValidationError } from 'class-validator';

export interface FormattedFieldError {
  message: string;
  errorCode: string;
}

export type FormattedErrors = {
  [field: string]: FormattedFieldError | FormattedErrors;
};

export const handleBadRequestErrors = (
  errors: ValidationError[],
): FormattedErrors => {
  const formatted: FormattedErrors = {};

  errors.forEach((error) => {
    if (!error.constraints && error.children?.length) {
      formatted[error.property] = handleBadRequestErrors(error.children);
      return;
    }

    const entries = Object.entries(error.constraints ?? {});
    if (!entries.length) return;

    const [errorCode, message] = entries[0];
    formatted[error.property] = { message, errorCode };
  });

  return formatted;
};
