/**
 * A2UI TextField Component
 *
 * Text input field with optional label and validation.
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';
import type { TextFieldComponent, BoundValue, PathBoundValue } from '../types/a2ui-types';
import { resolveValue, resolveStyleValues, isPathBoundValue, setValueAtPath, parsePath } from '../state/data-model-store';
import { EXTERNAL_MARGIN_VERTICAL, EXTERNAL_MARGIN_HORIZONTAL } from '../theme';

export interface A2UITextFieldProps {
  component: TextFieldComponent;
  dataModel: Record<string, unknown>;
  surfaceId: string;
  onAction?: (payload: ActionPayload) => void;
}

export const A2UITextField: React.FC<A2UITextFieldProps> = ({
  component,
  dataModel,
  surfaceId,
  onAction,
}) => {
  // Resolve initial value
  const initialValue = resolveValue(component.value, dataModel);
  const [localValue, setLocalValue] = useState(String(initialValue ?? ''));

  // Resolve visibility
  const visible = component.visible !== undefined
    ? resolveValue(component.visible, dataModel)
    : true;

  // Handle text change - must be before any early returns
  const handleChange = useCallback((text: string) => {
    setLocalValue(text);

    if (isPathBoundValue(component.value)) {
      const boundValue = component.value as PathBoundValue;
      setValueAtPath(dataModel, parsePath(boundValue.path), text);
    }
    if (onAction && component.onChangeAction) {
      onAction({
        name: component.onChangeAction,
        surfaceId,
        sourceComponentId: component.id,
        timestamp: new Date().toISOString(),
        context: { value: text },
      });
    }
  }, [onAction, component.onChangeAction, component.id, surfaceId]);

  if (!visible) {
    return null;
  }

  // Resolve placeholder
  const placeholder = component.placeholder !== undefined
    ? String(resolveValue(component.placeholder, dataModel) ?? '')
    : undefined;

  // Resolve label
  const label = component.label !== undefined
    ? String(resolveValue(component.label, dataModel) ?? '')
    : undefined;

  // Resolve any custom style BoundValues
  const customStyle = resolveStyleValues(
    component.style as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );
  const customTextStyle = resolveStyleValues(
    component.textStyle as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );

  return (
    <View style={[styles.container, customStyle]}>
      {label && (
        <Text style={styles.label}>{label}
          {component.required && <Text style={styles.requiredLabel}>*</Text>}
        </Text>
      )}
      <TextInput
        style={[
          styles.input,
          component.multiline && styles.multilineInput,
          customTextStyle,
        ]}
        value={localValue}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor="#8E8E93"
        multiline={component.multiline}
        maxLength={component.maxLength}
        keyboardType={component.keyboardType || 'default'}
        secureTextEntry={component.secureTextEntry}
        accessibilityLabel={label || placeholder}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    marginVertical: EXTERNAL_MARGIN_VERTICAL,
    marginHorizontal: EXTERNAL_MARGIN_HORIZONTAL,
  },
  label: {
    fontSize: 14,
    color: '#13161A',
    marginBottom: EXTERNAL_MARGIN_VERTICAL,
  },
  requiredLabel: {
    color: '#FF4D4F',
  },
  input: {
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#000000',
    backgroundColor: '#FFFFFF',
    minHeight: 44,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
});

export default A2UITextField;
