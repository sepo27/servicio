import { Router } from './Router.js';

describe('Router', () => {
  beforeEach(() => {
  });

  afterEach(() => {
  });

  it('constructs with the path', () => {
    const path = '/users';
    expect(new Router(path).path).toBe(path);
  });

  // it('Extends Routable', () => {
  //   const router = new Router('/dummy');
  //   expect(router).toBeInstanceOf(Routable);
  // });
});
