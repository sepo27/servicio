import { TMockCache } from './TMockCache.js';
import { TMock } from './types.js';

describe('TMockCache', () => {
  let mockCache: TMockCache;

  beforeEach(() => {
    mockCache = new TMockCache();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('mock() creates a mock for a key', () => {
    const
      mock = jest.fn(),
      factory = jest.fn(() => mock);

    expect(mockCache.mock('key', factory)).toBe(mock);
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('mock() reuses the mock cached for a key', () => {
    const
      mock = jest.fn(),
      factory = jest.fn(() => mock),
      unusedFactory = jest.fn(() => jest.fn());

    mockCache.mock('key', factory);

    expect(mockCache.mock('key', unusedFactory)).toBe(mock);
    expect(unusedFactory).not.toHaveBeenCalled();
  });

  it('mock.$clone creates an independent mock with the same implementation', () => {
    const mock: TMock = mockCache.mock('key', () => jest.fn(() => 'result'));

    const cloneMock = mock.$clone;

    expect(cloneMock).not.toBe(mock);
    expect(cloneMock()).toBe('result');
    expect(mock).not.toHaveBeenCalled();
  });

  it('reset() clears the cached mocks', () => {
    const cachedMock = jest.fn();
    mockCache.mock('key', () => cachedMock);

    mockCache.reset();

    const freshMock = jest.fn();
    const factory = jest.fn(() => freshMock);

    expect(mockCache.mock('key', factory)).toBe(freshMock);
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('mockRecord() resolves mocks lazily from record property keys', () => {
    const record = { info: jest.fn() };
    const recordMock = mockCache.mockRecord('logger', record);

    const mock = recordMock.info;

    expect(recordMock.info).toBe(mock);
  });

  it('mockRecord() falls back to mocks from the record', () => {
    const mock = jest.fn();
    const recordMock = mockCache.mockRecord('logger', { info: mock });

    expect(recordMock.info).toBe(mock);
  });

  it('mockRecord() leaves non-mock values unchanged', () => {
    const formatter = () => 'debug';
    const record = { level: 'debug', formatter, info: jest.fn() };
    const recordMock = mockCache.mockRecord('logger', record);

    expect(recordMock.level).toBe('debug');
    expect(Object.getOwnPropertyDescriptor(recordMock, 'level')?.get).toBeUndefined();
    expect(recordMock.formatter).toBe(formatter);
  });
});
