// For compatibility with wide generic Yup types
/* eslint-disable @typescript-eslint/no-unsafe-return */
import * as Yup from 'yup';
import { DateTime } from 'luxon';
import { isLocalDevMode } from '../utils/env';

Yup.addMethod(Yup.object, 'fromJsonString', function fromJsonString() {
  return this.transform((_value, originalValue) => {
    if (typeof originalValue === 'string') {
      try {
        return JSON.parse(originalValue);
      } catch {}
    }

    return originalValue;
  });
});

Yup.addMethod(Yup.array, 'fromListString', function fromListString(delimiter: string = ',') {
  return this.transform((_value, originalValue) => {
    if (typeof originalValue === 'string') {
      try {
        return originalValue.split(delimiter);
      } catch {}
    }

    return originalValue;
  });
});

Yup.addMethod(Yup.Schema, 'notLocal', function notLocal() {
  return isLocalDevMode ? this.optional() : this.required();
});

Yup.addMethod(Yup.date, 'fromFormat', function fromFormat(
  format: string = 'yyyy-MM-dd HH:mm:ss',
) {
  return this.transform((_value, originalValue) => {
    if (typeof originalValue === 'string') {
      const asLuxon = DateTime.fromFormat(originalValue, format);

      if (asLuxon.isValid) {
        return asLuxon.toJSDate();
      }
    }

    return originalValue;
  });
});
