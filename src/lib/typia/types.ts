import typia from 'typia';

export type TypiaValiator<T> = ((input: unknown) => typia.IValidation<T>) & typia.StandardSchemaV1<T, T>;
