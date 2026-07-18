/**
 * A2UI ChoicePicker Component
 *
 * Selection from multiple options (dropdown/picker).
 * Supports both single and multiple selection modes.
 */

import React, { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  TextInput,
} from 'react-native';
import type { ChoicePickerComponent, ActionPayload, BoundValue, PathBoundValue } from '../types/a2ui-types';
import { resolveValue, resolveStyleValues, isPathBoundValue, setValueAtPath, parsePath } from '../state/data-model-store';
import { EXTERNAL_MARGIN_VERTICAL, EXTERNAL_MARGIN_HORIZONTAL, } from '../theme';

export interface A2UIChoicePickerProps {
  component: ChoicePickerComponent;
  dataModel: Record<string, unknown>;
  surfaceId: string;
  onAction?: (payload: ActionPayload) => void;
}

interface ChoiceOption {
  label: BoundValue | string;
  value: string;
}

const isValidValue = (val: unknown): val is string => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  return trimmed !== '' &&
    trimmed !== 'undefined' &&
    trimmed !== 'null' &&
    trimmed !== '[]' &&
    trimmed !== '{}';
};

const normalizeValue = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter(isValidValue);
  }
  if (typeof value === 'string' && isValidValue(value)) {
    return value.split(',').filter(isValidValue);
  }
  return [];
};

export const A2UIChoicePicker: React.FC<A2UIChoicePickerProps> = ({
  component,
  dataModel,
  surfaceId,
  onAction,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const variant = component.variant ?? 'mutuallyExclusive';
  const isMultiple = variant === 'multipleSelection';
  const isFilterable = component.filterable ?? false;

  const initialValue = resolveValue(component.value, dataModel);
  const initialSelectedValues = normalizeValue(initialValue);

  const [selectedValues, setSelectedValues] = useState<string[]>(initialSelectedValues);
  const isUpdatingFromUser = useRef(false);

  useEffect(() => {
    if (isUpdatingFromUser.current) {
      isUpdatingFromUser.current = false;
      return;
    }

    const newValue = resolveValue(component.value, dataModel);
    const newSelectedValues = normalizeValue(newValue);

    setSelectedValues(newSelectedValues);
  }, [component.value, dataModel]);

  // Handle selection
  const handleSelect = useCallback((value: string) => {
    let newSelectedValues: string[];

    if (isMultiple) {
      if (selectedValues.includes(value)) {
        newSelectedValues = selectedValues.filter(v => v !== value);
      } else {
        newSelectedValues = [...selectedValues, value];
      }
    } else {
      newSelectedValues = [value];
      setIsOpen(false);
    }

    isUpdatingFromUser.current = true;
    setSelectedValues(newSelectedValues);

    // Update dataModel with string array
    if (isPathBoundValue(component.value)) {
      const boundValue = component.value as PathBoundValue;
      setValueAtPath(dataModel, parsePath(boundValue.path), newSelectedValues);
    }
    if (onAction && component.onChangeAction) {
      onAction({
        name: component.onChangeAction,
        surfaceId,
        sourceComponentId: component.id,
        timestamp: new Date().toISOString(),
        context: { value: newSelectedValues },
      });
    }
  }, [selectedValues, component.variant, onAction, component.onChangeAction, component.value, dataModel]);

  // Handle modal close for multiple mode
  const handleCloseModal = useCallback(() => {
    setIsOpen(false);
    setSearchText('');
  }, []);

  // Resolve visibility
  const visible = component.visible !== undefined
    ? resolveValue(component.visible, dataModel)
    : true;

  if (!visible) {
    return null;
  }

  // Resolve options
  const options: ChoiceOption[] = component.options || [];

  // Filter options based on search text
  const filteredOptions = useMemo(() => {
    if (!searchText) {
      return options;
    }
    const searchLower = searchText.toLowerCase();
    return options.filter(option => {
      const optionLabel = typeof option.label === 'object'
        ? String(resolveValue(option.label, dataModel) ?? '')
        : String(option.label);
      return optionLabel.toLowerCase().includes(searchLower);
    });
  }, [options, searchText, dataModel]);

  // Get selected option labels for display
  const getSelectedLabels = () => {
    const selectedLabels = options
      .filter(opt => selectedValues.includes(opt.value))
      .map(opt => typeof opt.label === 'object'
        ? String(resolveValue(opt.label, dataModel) ?? '')
        : String(opt.label));

    if (selectedLabels.length > 0) {
      return selectedLabels.join(', ');
    }
    return component.placeholder || 'Select';
  };

  // Resolve label
  const label = component.label !== undefined
    ? String(resolveValue(component.label, dataModel) ?? '')
    : '';

  // Resolve custom styles
  const customStyle = resolveStyleValues(
    component.style as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );

  return (
    <View style={[styles.container, customStyle]}>
      {label && (
        <Text style={styles.label}>{label}
          {component.required && <Text style={styles.requiredLabel}>*</Text>}
        </Text>
      )}

      <TouchableOpacity
        style={styles.selector}
        onPress={() => setIsOpen(true)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.selectorText,
            selectedValues.length === 0 && styles.placeholderText,
          ]}
        >
          {getSelectedLabels()}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={handleCloseModal}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {label || (isMultiple ? 'Multi-select' : 'Select')}
              </Text>
              <TouchableOpacity onPress={handleCloseModal}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {isFilterable && (
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search"
                  placeholderTextColor="#999"
                  value={searchText}
                  onChangeText={setSearchText}
                />
              </View>
            )}

            <FlatList
              data={filteredOptions}
              keyboardShouldPersistTaps='handled'
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => {
                const optionLabel = typeof item.label === 'object'
                  ? resolveValue(item.label, dataModel)
                  : item.label;
                const isSelected = selectedValues.includes(item.value);

                return (
                  <TouchableOpacity
                    style={[
                      styles.option,
                      isSelected && styles.optionSelected,
                    ]}
                    onPress={() => handleSelect(item.value)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {String(optionLabel)}
                    </Text>
                    {isSelected && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              }}
              style={styles.optionsList}
            />

            {isMultiple && (
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={[styles.buttonRoot, { marginEnd: 8, backgroundColor: '#f5f5f5' }]}
                  onPress={() => {
                    isUpdatingFromUser.current = true;
                    setSelectedValues([]);
                    if (isPathBoundValue(component.value)) {
                      const boundValue = component.value as PathBoundValue;
                      setValueAtPath(dataModel, parsePath(boundValue.path), []);
                    }
                  }}
                >
                  <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.buttonRoot}
                  onPress={handleCloseModal}
                >
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  selectorText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  placeholderText: {
    color: '#999',
  },
  arrow: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '80%',
    maxHeight: '60%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchContainer: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    backgroundColor: '#f5f5f5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    fontSize: 20,
    color: '#666',
    padding: 4,
  },
  optionsList: {
    maxHeight: 300,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionSelected: {
    backgroundColor: '#f0f7ff',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  optionTextSelected: {
    color: '#007AFF',
    fontWeight: '500',
  },
  checkmark: {
    fontSize: 18,
    color: '#007AFF',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  clearButtonText: {
    fontSize: 16,
    color: '#666',
  },
  buttonRoot: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
});

export default A2UIChoicePicker;
