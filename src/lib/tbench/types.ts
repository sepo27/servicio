export type TMock = jest.Mock & { readonly $clone: TMock };
