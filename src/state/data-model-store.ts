/**
 * Data Model Store
 *
 * Handles A2UI data binding resolution. Components can reference values
 * in the data model using BoundValue objects with path-based references.
 */

import type { BoundValue, PathBoundValue, FunctionCall } from '../types/a2ui-types';

export function isFunctionCall(value: unknown): value is FunctionCall {
  return (
    typeof value === 'object' &&
    value !== null &&
    'call' in value &&
    typeof (value as FunctionCall).call === 'string'
  );
}

export function parsePath(pathStr: string): string[] {
  const p = pathStr.startsWith('/') ? pathStr.slice(1) : pathStr;
  return p.split('/').filter(Boolean);
}

/**
 * Check if a value is a path BoundValue
 */
export function isPathBoundValue(value: unknown): value is PathBoundValue {
  return (
    typeof value === 'object' &&
    value !== null &&
    'path' in value &&
    typeof (value as PathBoundValue).path === 'string'
  );
}

/**
 * Get a value from the data model at a given path
 *
 * @example
 * ```typescript
 * const data = { user: { name: 'John', address: { city: 'NYC' } } };
 * getValueAtPath(data, ['user', 'name']); // 'John'
 * getValueAtPath(data, ['user', 'address', 'city']); // 'NYC'
 * getValueAtPath(data, ['user', 'missing']); // undefined
 * ```
 */
export function getValueAtPath(
  dataModel: Record<string, unknown>,
  path: string[]
): unknown {
  let current: unknown = dataModel;

  for (const key of path) {
    if (current === null || current === undefined) {
      return undefined;
    }

    if (typeof current !== 'object') {
      return undefined;
    }

    current = (current as Record<string, unknown>)[key];
  }

  return current;
}

/**
 * Set a value in the data model at a given path
 * Creates intermediate objects as needed.
 *
 * @example
 * ```typescript
 * const data = {};
 * setValueAtPath(data, ['user', 'name'], 'John');
 * // data = { user: { name: 'John' } }
 * ```
 */
export function setValueAtPath(
  dataModel: Record<string, unknown>,
  path: string[],
  value: unknown
): void {
  if (path.length === 0) {
    return;
  }

  let current = dataModel;

  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];

    if (!(key in current) || typeof current[key] !== 'object' || current[key] === null) {
      current[key] = {};
    }

    current = current[key] as Record<string, unknown>;
  }

  current[path[path.length - 1]] = value;
}

/**
 * Resolve a BoundValue to its actual value
 *
 * @example
 * ```typescript
 * const data = { userName: 'Alice' };
 *
 * resolveBoundValue({ type: 'path', path: ['userName'] }, data);
 * // 'Alice'
 * ```
 */
export function resolveBoundValue(
  boundValue: BoundValue,
  dataModel: Record<string, unknown>
): unknown {
  if (isFunctionCall(boundValue)) {
    return resolveFunctionCall(boundValue, dataModel);
  }

  if ('path' in boundValue) {
    const path = parsePath(boundValue.path);
    return getValueAtPath(dataModel, path);
  }

  return undefined;
}

const FORMAT_STRING_REGEX = /(\\\$\{)|(\$\{([^}]*)\})/g;

interface TemplatePart {
  type: 'text' | 'path';
  content: string;
  path?: string[];
}

const templateCache = new Map<string, TemplatePart[]>();

function parseFormatStringTemplate(template: string): TemplatePart[] {
  const cached = templateCache.get(template);
  if (cached) {
    return cached;
  }

  const parts: TemplatePart[] = [];
  let lastIndex = 0;

  FORMAT_STRING_REGEX.lastIndex = 0;
  let match;

  while ((match = FORMAT_STRING_REGEX.exec(template)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: template.slice(lastIndex, match.index) });
    }

    if (match[1]) {
      parts.push({ type: 'text', content: '${' });
    } else if (match[3]) {
      const expr = match[3];
      const path = expr.startsWith('/')
        ? expr.slice(1).split('/').filter(Boolean)
        : expr.split('/').filter(Boolean);
      parts.push({ type: 'path', content: expr, path });
    }

    lastIndex = FORMAT_STRING_REGEX.lastIndex;
  }

  if (lastIndex < template.length) {
    parts.push({ type: 'text', content: template.slice(lastIndex) });
  }

  templateCache.set(template, parts);
  return parts;
}

/**
 * Parse formatString template and resolve interpolated expressions
 * 
 * @example
 * ```typescript
 * const data = { user: { firstName: 'Alice' }, appName: 'MyApp' };
 * formatString('Hello, ${/user/firstName}! Welcome to ${/appName}.', data);
 * // 'Hello, Alice! Welcome to MyApp.'
 * ```
 */
export function formatString(
  template: string,
  dataModel: Record<string, unknown>
): string {
  if (!template.includes('$')) {
    return template;
  }

  const parts = parseFormatStringTemplate(template);
  const result: string[] = [];

  for (const part of parts) {
    if (part.type === 'text') {
      result.push(part.content);
    } else if (part.path) {
      const resolvedValue = getValueAtPath(dataModel, part.path);
      result.push(String(resolvedValue ?? ''));
    }
  }

  return result.join('');
}

/**
 * Resolve a FunctionCall to its actual value
 */
export function resolveFunctionCall(
  funcCall: FunctionCall,
  dataModel: Record<string, unknown>
): unknown {
  const { call, args } = funcCall;

  switch (call) {
    case 'formatString': {
      const value = args?.value;
      if (typeof value === 'string') {
        return formatString(value, dataModel);
      }
      return String(value ?? '');
    }
    default:
      console.warn(`Unsupported function call: ${call}`);
      return undefined;
  }
}

/**
 * Resolve a value that may or may not be a BoundValue
 * If it's a primitive, return as-is. If it's a BoundValue, resolve it.
 *
 * @example
 * ```typescript
 * const data = { color: 'blue' };
 *
 * resolveValue('red', data); // 'red'
 * resolveValue({ type: 'path', path: ['color'] }, data); // 'blue'
 * resolveValue(42, data); // 42
 * ```
 */
export function resolveValue<T>(
  value: T | BoundValue,
  dataModel: Record<string, unknown>
): T | unknown {
  if (isFunctionCall(value)) {
    return resolveFunctionCall(value, dataModel);
  }

  if (isPathBoundValue(value)) {
    return resolveBoundValue(value, dataModel);
  }

  return value;
}

/**
 * Resolve multiple values in a style object
 *
 * @example
 * ```typescript
 * const data = { primaryColor: '#007bff' };
 * const style = {
 *   backgroundColor: { type: 'path', path: ['primaryColor'] },
 *   padding: 10,
 * };
 *
 * resolveStyleValues(style, data);
 * // { backgroundColor: '#007bff', padding: 10 }
 * ```
 */
export function resolveStyleValues(
  style: Record<string, BoundValue | string | number | undefined> | undefined,
  dataModel: Record<string, unknown>
): Record<string, unknown> {
  if (!style) {
    return {};
  }

  const resolved: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(style)) {
    if (value !== undefined) {
      resolved[key] = resolveValue(value, dataModel);
    }
  }

  return resolved;
}

/**
 * Deep clone a data model (for immutable updates)
 */
export function cloneDataModel(dataModel: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(dataModel));
}
