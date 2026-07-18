/**
 * Data Model Store Tests
 */

import {
  isPathBoundValue,
  getValueAtPath,
  setValueAtPath,
  resolveBoundValue,
  resolveValue,
  resolveStyleValues,
  cloneDataModel,
  formatString,
  resolveFunctionCall,
} from '../state/data-model-store';

describe('BoundValue type guards', () => {
  describe('isPathBoundValue', () => {
    it('should return true only for path type', () => {
      expect(isPathBoundValue({ path: '/user' })).toBe(true);
      expect(isPathBoundValue({ path: '/user/name' })).toBe(true);
      expect(isPathBoundValue({ path: 'user' })).toBe(true);
    });

    it('should return false for non-path objects', () => {
      expect(isPathBoundValue({ call: 'formatString' })).toBe(false);
      expect(isPathBoundValue({ value: 'hello' })).toBe(false);
    });
  });
});

describe('getValueAtPath', () => {
  it('should get values at simple paths', () => {
    const data = { name: 'John', age: 30 };
    expect(getValueAtPath(data, ['name'])).toBe('John');
    expect(getValueAtPath(data, ['age'])).toBe(30);
  });

  it('should get values at nested paths', () => {
    const data = {
      user: {
        profile: {
          name: 'John',
          address: {
            city: 'NYC',
          },
        },
      },
    };
    expect(getValueAtPath(data, ['user', 'profile', 'name'])).toBe('John');
    expect(getValueAtPath(data, ['user', 'profile', 'address', 'city'])).toBe('NYC');
  });

  it('should return undefined for missing paths', () => {
    const data = { name: 'John' };
    expect(getValueAtPath(data, ['missing'])).toBeUndefined();
    expect(getValueAtPath(data, ['name', 'nested'])).toBeUndefined();
  });

  it('should handle empty path', () => {
    const data = { name: 'John' };
    expect(getValueAtPath(data, [])).toEqual(data);
  });

  it('should handle arrays in path', () => {
    const data = {
      items: [
        { name: 'Item 1' },
        { name: 'Item 2' },
      ],
    };
    expect(getValueAtPath(data, ['items', '0', 'name'])).toBe('Item 1');
    expect(getValueAtPath(data, ['items', '1', 'name'])).toBe('Item 2');
  });

  it('should return undefined when traversing null/undefined', () => {
    const data = { user: null };
    expect(getValueAtPath(data, ['user', 'name'])).toBeUndefined();
  });
});

describe('setValueAtPath', () => {
  it('should set values at simple paths', () => {
    const data: Record<string, unknown> = {};
    setValueAtPath(data, ['name'], 'John');
    expect(data.name).toBe('John');
  });

  it('should set values at nested paths, creating intermediates', () => {
    const data: Record<string, unknown> = {};
    setValueAtPath(data, ['user', 'profile', 'name'], 'John');
    expect(data).toEqual({
      user: {
        profile: {
          name: 'John',
        },
      },
    });
  });

  it('should overwrite existing values', () => {
    const data: Record<string, unknown> = { name: 'Old' };
    setValueAtPath(data, ['name'], 'New');
    expect(data.name).toBe('New');
  });

  it('should handle empty path gracefully', () => {
    const data: Record<string, unknown> = { name: 'John' };
    setValueAtPath(data, [], 'value');
    expect(data).toEqual({ name: 'John' });
  });

  it('should replace non-object intermediates', () => {
    const data: Record<string, unknown> = { user: 'string' };
    setValueAtPath(data, ['user', 'name'], 'John');
    expect(data).toEqual({
      user: {
        name: 'John',
      },
    });
  });
});

describe('resolveBoundValue', () => {
  it('should resolve path values', () => {
    const data = {
      user: { name: 'John' },
      count: 5,
    };
    expect(resolveBoundValue({ path: '/user/name' }, data)).toBe('John');
    expect(resolveBoundValue({ path: '/count' }, data)).toBe(5);
    expect(resolveBoundValue({ path: 'user/name' }, data)).toBe('John');
  });

  it('should return undefined for missing paths', () => {
    const data = { name: 'John' };
    expect(resolveBoundValue({ path: '/missing' }, data)).toBeUndefined();
  });
});

describe('resolveValue', () => {
  it('should pass through primitive values', () => {
    const data = {};
    expect(resolveValue('hello', data)).toBe('hello');
    expect(resolveValue(42, data)).toBe(42);
    expect(resolveValue(true, data)).toBe(true);
    expect(resolveValue(null, data)).toBe(null);
  });

  it('should resolve BoundValue objects', () => {
    const data = { color: 'blue' };
    expect(resolveValue({ path: '/color' }, data)).toBe('blue');
  });

  it('should handle mixed usage', () => {
    const data = { dynamicLabel: 'Click Me' };

    // Static value
    expect(resolveValue('Submit', data)).toBe('Submit');

    // Dynamic value
    expect(resolveValue({ path: '/dynamicLabel' }, data)).toBe('Click Me');
  });
});

describe('resolveStyleValues', () => {
  it('should resolve all values in a style object', () => {
    const data = { primaryColor: '#007bff', spacing: 16 };
    const style = {
      backgroundColor: { path: '/primaryColor' },
      padding: { path: '/spacing' },
      margin: 8,
    };

    const resolved = resolveStyleValues(style, data);

    expect(resolved).toEqual({
      backgroundColor: '#007bff',
      padding: 16,
      margin: 8,
    });
  });

  it('should handle undefined style', () => {
    expect(resolveStyleValues(undefined, {})).toEqual({});
  });

  it('should skip undefined values', () => {
    const style = {
      color: 'red',
      background: undefined,
    };

    const resolved = resolveStyleValues(style, {});
    expect(resolved).toEqual({ color: 'red' });
    expect('background' in resolved).toBe(false);
  });
});

describe('formatString', () => {
  it('should return string as-is when no interpolation', () => {
    const data = { name: 'John' };
    expect(formatString('Hello World', data)).toBe('Hello World');
    expect(formatString('', data)).toBe('');
    expect(formatString('Plain text with $ symbol', data)).toBe('Plain text with $ symbol');
  });

  it('should resolve single path interpolation', () => {
    const data = { user: { name: 'Alice' } };
    expect(formatString('Hello ${/user/name}', data)).toBe('Hello Alice');
    expect(formatString('${user/name}', data)).toBe('Alice');
  });

  it('should resolve multiple path interpolations', () => {
    const data = { firstName: 'John', lastName: 'Doe', appName: 'MyApp' };
    expect(formatString('${firstName} ${lastName}', data)).toBe('John Doe');
    expect(formatString('Welcome ${firstName} to ${appName}', data)).toBe('Welcome John to MyApp');
  });

  it('should handle missing paths gracefully', () => {
    const data = { name: 'John' };
    expect(formatString('Hello ${/missing}', data)).toBe('Hello ');
    expect(formatString('${/user/name}', data)).toBe('');
  });

  it('should handle escaped dollar signs', () => {
    const data = { name: 'John' };
    expect(formatString('Price: \\${100}', data)).toBe('Price: ${100}');
    expect(formatString('\\${name} ${name}', data)).toBe('${name} John');
  });

  it('should handle mixed text and interpolations', () => {
    const data = { product: 'Coffee', price: 5 };
    expect(formatString('A cup of ${product} costs $${price}', data)).toBe('A cup of Coffee costs $5');
  });

  it('should handle nested paths', () => {
    const data = {
      user: {
        profile: {
          name: 'Bob',
          address: {
            city: 'NYC',
          },
        },
      },
    };
    expect(formatString('${/user/profile/name} lives in ${/user/profile/address/city}', data)).toBe('Bob lives in NYC');
  });
});

describe('resolveFunctionCall', () => {
  it('should resolve formatString function call', () => {
    const data = { name: 'Alice' };
    expect(resolveFunctionCall({ call: 'formatString', args: { value: 'Hello ${name}' } }, data)).toBe('Hello Alice');
  });

  it('should return string value when formatString arg is not a string', () => {
    const data = {};
    expect(resolveFunctionCall({ call: 'formatString', args: { value: 42 } }, data)).toBe('42');
  });

  it('should return empty string for formatString with undefined value', () => {
    const data = {};
    expect(resolveFunctionCall({ call: 'formatString' }, data)).toBe('');
  });

  it('should return undefined for unsupported function call', () => {
    const data = {};
    expect(resolveFunctionCall({ call: 'unknownFunction' }, data)).toBeUndefined();
  });
});

describe('cloneDataModel', () => {
  it('should create a deep copy', () => {
    const original = {
      user: {
        name: 'John',
        settings: { theme: 'dark' },
      },
    };

    const clone = cloneDataModel(original);

    expect(clone).toEqual(original);
    expect(clone).not.toBe(original);
    expect((clone.user as Record<string, unknown>).settings).not.toBe(
      original.user.settings
    );
  });

  it('should handle arrays', () => {
    const original = {
      items: [1, 2, { nested: true }],
    };

    const clone = cloneDataModel(original);

    expect(clone.items).toEqual(original.items);
    expect(clone.items).not.toBe(original.items);
  });
});
