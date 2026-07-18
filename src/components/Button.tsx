/**
 * A2UI Button Component
 *
 * Renders an interactive button with customizable appearance.
 */

import React, { useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
} from 'react-native';
import type { ButtonComponent, BoundValue } from '../types/a2ui-types';
import { resolveValue, resolveStyleValues } from '../state/data-model-store';
import { handleAction } from '../protocol/action-handler';
import { EXTERNAL_MARGIN_VERTICAL, EXTERNAL_MARGIN_HORIZONTAL } from '../theme';

export interface A2UIButtonProps {
  component: ButtonComponent;
  dataModel: Record<string, unknown>;
  surfaceId: string;
  onAction?: (payload: any) => void;
  renderChild?: (childId: string) => React.ReactNode;
  onButtonPress?: () => void;
}

export const A2UIButton: React.FC<A2UIButtonProps> = ({
  component,
  dataModel,
  surfaceId,
  onAction,
  renderChild,
  onButtonPress,
}) => {
  // Resolve label
  const label = resolveValue(component.label, dataModel);

  // Resolve disabled state
  const disabled = component.disabled !== undefined
    ? Boolean(resolveValue(component.disabled, dataModel))
    : false;

  // Resolve visibility
  const visible = component.visible !== undefined
    ? resolveValue(component.visible, dataModel)
    : true;

  // Handle press - must be before any early returns
  const handlePress = useCallback(() => {
    if (disabled) return;

    if (onButtonPress) {
      onButtonPress();
    }

    handleAction(component.action, component.checks ?? [], {
      surfaceId,
      componentId: component.id,
      dataModel,
      onAction,
    });
  }, [disabled, component.action, component.checks, component.id, surfaceId, dataModel, onAction, onButtonPress]);

  if (!visible) {
    return null;
  }

  // Get variant styles
  const variant = component.variant;
  const variantStyles = getVariantStyles(variant, disabled);

  // Resolve any custom style BoundValues
  const customStyle = resolveStyleValues(
    component.style as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );
  return (
    <Pressable
      style={({ pressed }: { pressed: boolean }) => [
        styles.button,
        variantStyles.button,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        customStyle,
      ]}
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={String(label ?? '')}
      accessibilityState={{ disabled }}
    >
      {component.child && renderChild(component.child)}
    </Pressable>
  );
};

function getVariantStyles(
  variant: 'primary' | 'default' | 'borderless',
  _disabled: boolean
) {
  switch (variant) {
    case 'primary':
      return {
        button: {
          backgroundColor: '#007AFF',
        },
        label: {
          color: '#FFFFFF',
        },
      };

    case 'borderless':
      return {
        button: {
          backgroundColor: 'transparent',
        },
        label: {
          color: '#007AFF',
        },
      };

    default:
      return {
        button: {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: '#007AFF',
        },
        label: {
          color: '#007AFF',
        },
      };
  }
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginVertical: EXTERNAL_MARGIN_VERTICAL,
    marginHorizontal: EXTERNAL_MARGIN_HORIZONTAL,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  labelDisabled: {
    color: '#8E8E93',
  },
});

export default A2UIButton;
