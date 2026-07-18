import { Linking } from 'react-native';
import { resolveValue } from '../state/data-model-store';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export type ActionHandlerOptions = {
  surfaceId: string;
  componentId: string;
  dataModel: Record<string, unknown>;
  onAction?: (payload: any) => void;
};

export function handleAction(action: any, checks: any[], options: ActionHandlerOptions): void {
  if (!action) return;

  const { surfaceId, componentId, dataModel, onAction } = options;

  if (action.functionCall) {
    handleFunctionCall(action.functionCall, dataModel);
  } else if (action.event && onAction) {
    handleEvent(action.event, { surfaceId, componentId, dataModel, onAction });
  }
}

function handleFunctionCall(functionCall: any, dataModel: Record<string, unknown>): void {
  const { call, args } = functionCall;
  if (!call) return;

  switch (call) {
    case 'openUrl':
      if (args?.url) {
        const url = resolveValue(args.url, dataModel);
        if (typeof url === 'string') {
          Linking.openURL(url).catch(console.error);
        }
      }
      break;
    default:
      console.warn(`Unknown functionCall: ${call}`);
  }
}

function handleEvent(
  event: any,
  options: {
    surfaceId: string;
    componentId: string;
    dataModel: Record<string, unknown>;
    onAction: (payload: any) => void;
  }
): void {
  const { name, context } = event;
  const resolvedContext: Record<string, unknown> = {};

  if (isObject(context)) {
    for (const key of Object.keys(context)) {
      resolvedContext[key] = resolveValue(context[key], options.dataModel);
    }
  }

  options.onAction({
    version: 'v0.9.1',
    action: {
      name: String(name ?? ''),
      surfaceId: options.surfaceId,
      sourceComponentId: options.componentId,
      timestamp: new Date().toISOString(),
      context: resolvedContext,
    }
  });
}
