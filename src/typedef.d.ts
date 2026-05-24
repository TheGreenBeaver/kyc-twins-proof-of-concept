// Interface definitions must match exactly, we can't afford eslint rules
/* eslint-disable @typescript-eslint/consistent-type-definitions,@typescript-eslint/no-explicit-any,@typescript-eslint/no-unused-vars */
import type * as Yup from 'yup';

declare module 'yup' {
  interface ObjectSchema<
    TIn extends Yup.Maybe<Yup.AnyObject>,
    TContext = Yup.AnyObject,
    TDefault = any,
    TFlags extends Yup.Flags = '',
  > {
    fromJsonString(delimiter?: string): this,
  }

  interface ArraySchema<TIn extends any[] | null | undefined, TContext, TDefault = undefined, TFlags extends Yup.Flags = ''> {
    fromListString(): this,
  }

  interface Schema<TType = any, TContext = any, TDefault = any, TFlags extends Yup.Flags = ''> {
    notLocal(): this,
  }

  interface DateSchema<
    TType extends Yup.Maybe<Date>,
    TContext = Yup.AnyObject,
    TDefault = undefined,
    TFlags extends Yup.Flags = '',
  > {
    fromFormat(format?: string): this,
  }
}
