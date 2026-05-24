import { ValidationError as YupValidationError } from 'yup';
import { ErrorWithProps, PermissionError } from './errors';
import axios from 'axios';

export function safeStringify(value: unknown, space?: string | number): string {
  const seen = new Set<unknown>();

  return JSON.stringify(value, (_fieldName, fieldValue): unknown => {
    if (fieldValue != null && typeof fieldValue === 'object' && seen.has(fieldValue)) {
      const objKind = typeof fieldValue?.construstor?.name === 'string' ? fieldValue?.construstor?.name : 'Some Value';

      return `* Circular reference to ${objKind} *`;
    }

    seen.add(fieldValue);

    if (typeof fieldValue === 'string' && fieldValue.length > 300) {
      return `${fieldValue.substring(0, 300)} ... * ${fieldValue.length - 300} more characters *`;
    }

    if (Buffer.isBuffer(fieldValue)) {
      return '* Buffer *';
    }

    if (Array.isArray(fieldValue) && fieldValue.length > 15) {
      return [
        ...fieldValue.slice(0, 15),
        `* And ${fieldValue.length - 15} more items *`,
      ];
    }

    return fieldValue;
  }, space);
}

type YupValidationErrorLogData = {
  path: string,
  issues: string[],
  rawProvidedValue: unknown,
  parsedProvidedValue: unknown,
}[];

function getYupValidationErrorLogData(error: YupValidationError) {
  return error.inner.reduce<YupValidationErrorLogData>((allErrors, innerError) => {
    if (innerError.path) {
      allErrors.push({
        path: innerError.path,
        issues: innerError.errors,
        parsedProvidedValue: innerError.value,
        rawProvidedValue: innerError.params != null && 'originalValue' in innerError.params ? innerError.params.originalValue : innerError.value,
      });
    }

    innerError.inner.forEach((childError) => {
      allErrors.push(...getYupValidationErrorLogData(childError));
    });

    return allErrors;
  }, []);
}

type TypeSpecificErrorData = {
  errorName: string,
  errorData: object,
};

type ErrorAsLoggable = TypeSpecificErrorData & {
  errorMessage: string,
  errorStack?: string,
};

export function getErrorLogData(error: Error): TypeSpecificErrorData {
  if (error instanceof ErrorWithProps || error instanceof PermissionError) {
    return { errorName: error.constructor.name, errorData: unknownToLoggable(error.props) || {} };
  }

  if (error instanceof YupValidationError) {
    return {
      errorName: 'YupValidationError',
      errorData: getYupValidationErrorLogData(error),
    };
  }

  if (axios.isAxiosError(error)) {
    return {
      errorName: error.name || 'AxiosError',
      errorData: {
        requestedUrl: error.config?.url,
        sentQueryParams: error.config?.params,
        sentBody: error.config?.data,
        sentHeaders: error.config?.headers,
        status: error.status,
        responseData: error.response?.data,
      },
    };
  }

  return {
    errorName: error.name || error.constructor?.name || 'Unknown error',
    errorData: {
      serializedErrorObject: safeStringify(error),
    },
  };
}

export function errorToLoggable(error: Error): ErrorAsLoggable {
  return {
    errorMessage: error.message,
    errorStack: error.stack,
    ...getErrorLogData(error),
  };
}

export function unknownToLoggable(value: unknown, seen = new Set<unknown>()): unknown {
  if (value != null && typeof value === 'object') {
    if (seen.has(value)) {
      return '* Circular reference *';
    } else {
      seen.add(value);
    }
  }

  if (value instanceof Error) {
    return errorToLoggable(value);
  }

  if (Array.isArray(value)) {
    return value.reduce<unknown[]>((list, item) => {
      const loggableItem = unknownToLoggable(item, seen);

      if (Array.isArray(loggableItem)) {
        list.push(...loggableItem);
      } else {
        list.push(loggableItem);
      }

      return list;
    }, []);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === 'object' && value != null) {
    return Object.entries(value).reduce<Record<string, unknown>>((loggable, [fieldName, fieldValue]) => {
      loggable[fieldName] = unknownToLoggable(fieldValue, seen);
      return loggable;
    }, {});
  }

  return value;
}
