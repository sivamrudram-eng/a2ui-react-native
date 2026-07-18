/**
 * A2UI Message Dispatcher
 *
 * Routes incoming A2UI messages to appropriate handlers and manages
 * the overall message processing flow.
 */

import type {
  A2UIMessage,
  CreateSurfaceMessage,
  UpdateComponentsMessage,
  UpdateDataModelMessage,
  DeleteSurfaceMessage,
  ErrorMessage,
} from '../types/a2ui-types';

export interface MessageHandlers {
  onCreateSurface?: (message: CreateSurfaceMessage) => void;
  onUpdateComponents?: (message: UpdateComponentsMessage) => void;
  onUpdateDataModel?: (message: UpdateDataModelMessage) => void;
  onDeleteSurface?: (message: DeleteSurfaceMessage) => void;
  onError?: (message: ErrorMessage) => void;
  onUnknown?: (message: A2UIMessage) => void;
}

export interface MessageDispatcherOptions {
  /** Handlers for each message type */
  handlers: MessageHandlers;

  /** Called before dispatching any message */
  onBeforeDispatch?: (message: A2UIMessage) => void;

  /** Called after dispatching any message */
  onAfterDispatch?: (message: A2UIMessage) => void;

  /** Enable debug logging */
  debug?: boolean;
}

export interface MessageDispatcher {
  /** Dispatch a single message to the appropriate handler */
  dispatch: (message: A2UIMessage) => void;

  /** Update handlers dynamically */
  setHandlers: (handlers: Partial<MessageHandlers>) => void;

  /** Get current handlers */
  getHandlers: () => MessageHandlers;
}

/**
 * Creates a message dispatcher that routes A2UI messages to handlers
 *
 * @example
 * ```typescript
 * const dispatcher = createMessageDispatcher({
 *   handlers: {
 *     onCreateSurface: (msg) => initializeSurface(msg),
 *     onUpdateComponents: (msg) => updateComponents(msg),
 *     onUpdateDataModel: (msg) => updateDataModel(msg),
 *   },
 *   debug: true,
 * });
 *
 * // Use with JSONL parser
 * const parser = createJSONLParser({
 *   onMessage: dispatcher.dispatch,
 * });
 * ```
 */
export function createMessageDispatcher(options: MessageDispatcherOptions): MessageDispatcher {
  let handlers = { ...options.handlers };
  const { onBeforeDispatch, onAfterDispatch, debug = false } = options;

  function log(message: string, data?: unknown): void {
    if (debug) {
      console.log(`[A2UI Dispatcher] ${message}`, data ?? '');
    }
  }

  function dispatch(message: A2UIMessage): void {
    if (onBeforeDispatch) {
      onBeforeDispatch(message);
    }

    log(`Dispatching message type: ${message.type}`, message);

    switch (message.type) {
      case 'createSurface':
        if (handlers.onCreateSurface) {
          handlers.onCreateSurface(message as CreateSurfaceMessage);
        } else {
          log('No handler for createSurface');
        }
        break;

      case 'updateComponents':
        if (handlers.onUpdateComponents) {
          handlers.onUpdateComponents(message as UpdateComponentsMessage);
        } else {
          log('No handler for updateComponents');
        }
        break;

      case 'updateDataModel':
        if (handlers.onUpdateDataModel) {
          handlers.onUpdateDataModel(message as UpdateDataModelMessage);
        } else {
          log('No handler for updateDataModel');
        }
        break;

      case 'deleteSurface':
        if (handlers.onDeleteSurface) {
          handlers.onDeleteSurface(message as DeleteSurfaceMessage);
        } else {
          log('No handler for deleteSurface');
        }
        break;

      case 'error':
        if (handlers.onError) {
          handlers.onError(message as ErrorMessage);
        } else {
          // Always log errors even in non-debug mode
          console.error('[A2UI Error]', message);
        }
        break;

      default: {
        // Use type assertion since message is exhaustively typed but
        // the API may receive unknown message types from the server
        const unknownMessage = message as { type: string };
        if (handlers.onUnknown) {
          handlers.onUnknown(unknownMessage as A2UIMessage);
        } else {
          log(`Unknown message type: ${unknownMessage.type}`);
        }
      }
    }

    if (onAfterDispatch) {
      onAfterDispatch(message);
    }
  }

  function setHandlers(newHandlers: Partial<MessageHandlers>): void {
    handlers = { ...handlers, ...newHandlers };
  }

  function getHandlers(): MessageHandlers {
    return { ...handlers };
  }

  return {
    dispatch,
    setHandlers,
    getHandlers,
  };
}

/**
 * Type guard for checking if a message is a specific type
 */
export function isCreateSurfaceMessage(msg: A2UIMessage): msg is CreateSurfaceMessage {
  return msg.type === 'createSurface';
}

export function isUpdateComponentsMessage(msg: A2UIMessage): msg is UpdateComponentsMessage {
  return msg.type === 'updateComponents';
}

export function isUpdateDataModelMessage(msg: A2UIMessage): msg is UpdateDataModelMessage {
  return msg.type === 'updateDataModel';
}

export function isDeleteSurfaceMessage(msg: A2UIMessage): msg is DeleteSurfaceMessage {
  return msg.type === 'deleteSurface';
}

export function isErrorMessage(msg: A2UIMessage): msg is ErrorMessage {
  return msg.type === 'error';
}
