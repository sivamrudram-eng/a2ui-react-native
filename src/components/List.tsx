/**
 * A2UI List Component
 *
 * Renders a list of items using FlatList for performance.
 */

import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { ListComponent, BoundValue, ChildrenTemplate } from '../types/a2ui-types';
import { resolveValue, resolveStyleValues } from '../state/data-model-store';
import { normalizeFlexAlignment } from '../protocol/legacy-protocol-adapter';

export interface A2UIListProps {
  component: ListComponent;
  dataModel: Record<string, unknown>;
  renderItem: (itemDataModel: Record<string, unknown>, index: number) => React.ReactNode;
}

export const A2UIList: React.FC<A2UIListProps> = ({
  component,
  dataModel,
  renderItem,
}) => {
  const visible = component.visible !== undefined
    ? resolveValue(component.visible, dataModel)
    : true;

  const items = resolveValue(
    { path: (component.children as ChildrenTemplate).path },
    dataModel
  );

  const keyExtractor = useCallback((item: Record<string, unknown>, index: number) => {
    if (component.keyExtractor && typeof item === 'object' && item !== null) {
      const key = (item as Record<string, unknown>)[component.keyExtractor];
      if (key !== undefined) {
        return String(key);
      }
    }
    return String(index);
  }, [component.keyExtractor]);
  const renderItemWrapper = useCallback(({ item, index }: { item: Record<string, unknown>; index: number }) => {
    return (
      <View key={keyExtractor(item, index)}>
        {renderItem(item, index)}
      </View>
    );
  }, [dataModel, keyExtractor, renderItem]);

  if (!visible) {
    return null;
  }

  if (!Array.isArray(items)) {
    console.warn('[A2UI List] Items must be an array, got:', typeof items);
    return null;
  }

  // Resolve any custom style BoundValues
  const customStyle = resolveStyleValues(
    component.style as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );

  const alignItems = normalizeFlexAlignment(component.align);

  const contentContainerStyle = {
    flexGrow: 1,
  };
  if(alignItems) {
    contentContainerStyle.alignItems = alignItems;
  }

  return (
    <FlatList
      data={items}
      horizontal={component.direction === 'horizontal'}
      keyExtractor={keyExtractor}
      renderItem={renderItemWrapper}
      style={[styles.list, customStyle]}
      contentContainerStyle={contentContainerStyle}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
});

export default A2UIList;
