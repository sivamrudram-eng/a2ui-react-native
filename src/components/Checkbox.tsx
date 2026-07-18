/**
 * A2UI CheckBox Component
 *
 * Boolean input with label.
 */

import React, { useCallback, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import type { CheckboxComponent, ActionPayload, BoundValue, PathBoundValue } from '../types/a2ui-types';
import { resolveValue, resolveStyleValues, setValueAtPath, isPathBoundValue, parsePath } from '../state/data-model-store';
import { EXTERNAL_MARGIN_VERTICAL, EXTERNAL_MARGIN_HORIZONTAL } from '../theme';

export interface A2UICheckboxProps {
  component: CheckboxComponent;
  dataModel: Record<string, unknown>;
  surfaceId: string;
  onAction?: (payload: ActionPayload) => void;
}

export const A2UICheckbox: React.FC<A2UICheckboxProps> = ({
  component,
  dataModel,
  surfaceId,
  onAction,
}) => {
  // Resolve initial value
  const initialValue = resolveValue(component.value, dataModel);
  const [checked, setChecked] = useState(Boolean(initialValue));

  // Update local state when dataModel changes
  useEffect(() => {
    const newValue = resolveValue(component.value, dataModel);
    setChecked(Boolean(newValue));
  }, [component.value, dataModel]);

  // Handle toggle - must be before any early returns
  const handleToggle = useCallback(() => {
    const newValue = !checked;
    setChecked(newValue);

    if (isPathBoundValue(component.value)) {
      const boundValue = component.value as PathBoundValue;
      setValueAtPath(dataModel, parsePath(boundValue.path), newValue);
      if (onAction && component.onChangeAction) {
          onAction({
            name: component.onChangeAction,
            surfaceId,
            sourceComponentId: component.id,
            timestamp: new Date().toISOString(),
            context: { value: newValue },
          });
      }
    }
  }, [checked, onAction, component.onChangeAction, component.id, surfaceId]);

  // Resolve visibility
  const visible = component.visible !== undefined
    ? resolveValue(component.visible, dataModel)
    : true;

  if (!visible) {
    return null;
  }

  // Resolve label
  const label = component.label !== undefined
    ? String(resolveValue(component.label, dataModel) ?? '')
    : '';

  // Resolve disabled state
  const disabled = component.disabled !== undefined
    ? Boolean(resolveValue(component.disabled, dataModel))
    : false;

  // Resolve custom styles
  const customStyle = resolveStyleValues(
    component.style as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );

  return (
    <TouchableOpacity
      onPress={handleToggle}
      disabled={disabled}
      activeOpacity={0.7}
      style={[styles.container, customStyle, disabled && styles.disabled]}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && (
          <Text style={styles.checkmark}>✓</Text>
        )}
      </View>
      {label && (
        <Text style={[styles.label, disabled && styles.labelDisabled]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: EXTERNAL_MARGIN_VERTICAL,
    marginHorizontal: EXTERNAL_MARGIN_HORIZONTAL,
  },
  disabled: {
    opacity: 0.5,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: '#007AFF',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  label: {
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  labelDisabled: {
    color: '#999',
  },
});

export default A2UICheckbox;
