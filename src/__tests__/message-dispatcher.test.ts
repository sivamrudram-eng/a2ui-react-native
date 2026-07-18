/**
 * Message Dispatcher Tests
 */

import {
  createMessageDispatcher,
  isCreateSurfaceMessage,
  isUpdateComponentsMessage,
  isUpdateDataModelMessage,
  isDeleteSurfaceMessage,
  isErrorMessage,
} from '../dispatcher/message-dispatcher';
import type {
  CreateSurfaceMessage,
  UpdateComponentsMessage,
  UpdateDataModelMessage,
  DeleteSurfaceMessage,
  ErrorMessage,
  A2UIMessage,
} from '../types/a2ui-types';

describe('createMessageDispatcher', () => {
  describe('dispatching messages', () => {
    it('should dispatch createSurface messages', () => {
      const onCreateSurface = jest.fn();
      const dispatcher = createMessageDispatcher({
        handlers: { onCreateSurface },
      });

      const message: CreateSurfaceMessage = {
        type: 'createSurface',
        surfaceId: 'main',
      };

      dispatcher.dispatch(message);

      expect(onCreateSurface).toHaveBeenCalledTimes(1);
      expect(onCreateSurface).toHaveBeenCalledWith(message);
    });

    it('should dispatch updateComponents messages', () => {
      const onUpdateComponents = jest.fn();
      const dispatcher = createMessageDispatcher({
        handlers: { onUpdateComponents },
      });

      const message: UpdateComponentsMessage = {
        type: 'updateComponents',
        surfaceId: 'main',
        components: [
          { id: 'text1', component: 'Text', text: 'Hello' },
        ],
      };

      dispatcher.dispatch(message);

      expect(onUpdateComponents).toHaveBeenCalledTimes(1);
      expect(onUpdateComponents).toHaveBeenCalledWith(message);
    });

    it('should dispatch updateDataModel messages', () => {
      const onUpdateDataModel = jest.fn();
      const dispatcher = createMessageDispatcher({
        handlers: { onUpdateDataModel },
      });

      const message: UpdateDataModelMessage = {
        type: 'updateDataModel',
        surfaceId: 'main',
        path: ['user', 'name'],
        value: 'John',
      };

      dispatcher.dispatch(message);

      expect(onUpdateDataModel).toHaveBeenCalledTimes(1);
      expect(onUpdateDataModel).toHaveBeenCalledWith(message);
    });

    it('should dispatch deleteSurface messages', () => {
      const onDeleteSurface = jest.fn();
      const dispatcher = createMessageDispatcher({
        handlers: { onDeleteSurface },
      });

      const message: DeleteSurfaceMessage = {
        type: 'deleteSurface',
        surfaceId: 'main',
      };

      dispatcher.dispatch(message);

      expect(onDeleteSurface).toHaveBeenCalledTimes(1);
      expect(onDeleteSurface).toHaveBeenCalledWith(message);
    });

    it('should dispatch error messages', () => {
      const onError = jest.fn();
      const dispatcher = createMessageDispatcher({
        handlers: { onError },
      });

      const message: ErrorMessage = {
        type: 'error',
        code: 'E001',
        message: 'Something went wrong',
      };

      dispatcher.dispatch(message);

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith(message);
    });

    it('should dispatch unknown messages to onUnknown handler', () => {
      const onUnknown = jest.fn();
      const dispatcher = createMessageDispatcher({
        handlers: { onUnknown },
      });

      const message = {
        type: 'customExtension',
        data: { custom: 'value' },
      } as unknown as A2UIMessage;

      dispatcher.dispatch(message);

      expect(onUnknown).toHaveBeenCalledTimes(1);
      expect(onUnknown).toHaveBeenCalledWith(message);
    });
  });

  describe('lifecycle hooks', () => {
    it('should call onBeforeDispatch before handlers', () => {
      const callOrder: string[] = [];
      const onBeforeDispatch = jest.fn(() => callOrder.push('before'));
      const onCreateSurface = jest.fn(() => callOrder.push('handler'));

      const dispatcher = createMessageDispatcher({
        handlers: { onCreateSurface },
        onBeforeDispatch,
      });

      dispatcher.dispatch({
        type: 'createSurface',
        surfaceId: 'main',
      });

      expect(callOrder).toEqual(['before', 'handler']);
    });

    it('should call onAfterDispatch after handlers', () => {
      const callOrder: string[] = [];
      const onAfterDispatch = jest.fn(() => callOrder.push('after'));
      const onCreateSurface = jest.fn(() => callOrder.push('handler'));

      const dispatcher = createMessageDispatcher({
        handlers: { onCreateSurface },
        onAfterDispatch,
      });

      dispatcher.dispatch({
        type: 'createSurface',
        surfaceId: 'main',
      });

      expect(callOrder).toEqual(['handler', 'after']);
    });
  });

  describe('handler management', () => {
    it('should allow updating handlers dynamically', () => {
      const handler1 = jest.fn();
      const handler2 = jest.fn();

      const dispatcher = createMessageDispatcher({
        handlers: { onCreateSurface: handler1 },
      });

      const message: CreateSurfaceMessage = {
        type: 'createSurface',
        surfaceId: 'main',
      };

      dispatcher.dispatch(message);
      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledTimes(0);

      dispatcher.setHandlers({ onCreateSurface: handler2 });

      dispatcher.dispatch(message);
      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledTimes(1);
    });

    it('should return current handlers', () => {
      const onCreateSurface = jest.fn();
      const onUpdateComponents = jest.fn();

      const dispatcher = createMessageDispatcher({
        handlers: { onCreateSurface, onUpdateComponents },
      });

      const handlers = dispatcher.getHandlers();

      expect(handlers.onCreateSurface).toBe(onCreateSurface);
      expect(handlers.onUpdateComponents).toBe(onUpdateComponents);
    });

    it('should handle missing handlers gracefully', () => {
      const dispatcher = createMessageDispatcher({
        handlers: {},
      });

      // Should not throw
      expect(() =>
        dispatcher.dispatch({
          type: 'createSurface',
          surfaceId: 'main',
        })
      ).not.toThrow();
    });
  });
});

describe('message type guards', () => {
  describe('isCreateSurfaceMessage', () => {
    it('should return true for createSurface messages', () => {
      const message: A2UIMessage = {
        type: 'createSurface',
        surfaceId: 'main',
      };
      expect(isCreateSurfaceMessage(message)).toBe(true);
    });

    it('should return false for other message types', () => {
      const message: A2UIMessage = {
        type: 'updateComponents',
        surfaceId: 'main',
        components: [],
      };
      expect(isCreateSurfaceMessage(message)).toBe(false);
    });
  });

  describe('isUpdateComponentsMessage', () => {
    it('should return true for updateComponents messages', () => {
      const message: A2UIMessage = {
        type: 'updateComponents',
        surfaceId: 'main',
        components: [],
      };
      expect(isUpdateComponentsMessage(message)).toBe(true);
    });

    it('should return false for other message types', () => {
      const message: A2UIMessage = {
        type: 'createSurface',
        surfaceId: 'main',
      };
      expect(isUpdateComponentsMessage(message)).toBe(false);
    });
  });

  describe('isUpdateDataModelMessage', () => {
    it('should return true for updateDataModel messages', () => {
      const message: A2UIMessage = {
        type: 'updateDataModel',
        surfaceId: 'main',
        path: ['user'],
        value: 'John',
      };
      expect(isUpdateDataModelMessage(message)).toBe(true);
    });

    it('should return false for other message types', () => {
      const message: A2UIMessage = {
        type: 'updateComponents',
        surfaceId: 'main',
        components: [],
      };
      expect(isUpdateDataModelMessage(message)).toBe(false);
    });
  });

  describe('isDeleteSurfaceMessage', () => {
    it('should return true for deleteSurface messages', () => {
      const message: A2UIMessage = {
        type: 'deleteSurface',
        surfaceId: 'main',
      };
      expect(isDeleteSurfaceMessage(message)).toBe(true);
    });

    it('should return false for other message types', () => {
      const message: A2UIMessage = {
        type: 'updateComponents',
        surfaceId: 'main',
        components: [],
      };
      expect(isDeleteSurfaceMessage(message)).toBe(false);
    });
  });

  describe('isErrorMessage', () => {
    it('should return true for error messages', () => {
      const message: A2UIMessage = {
        type: 'error',
        code: 'E001',
        message: 'Error',
      };
      expect(isErrorMessage(message)).toBe(true);
    });

    it('should return false for other message types', () => {
      const message: A2UIMessage = {
        type: 'updateComponents',
        surfaceId: 'main',
        components: [],
      };
      expect(isErrorMessage(message)).toBe(false);
    });
  });
});
