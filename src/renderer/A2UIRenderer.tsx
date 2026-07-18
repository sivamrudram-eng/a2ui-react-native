/**
 * A2UI Renderer
 *
 * The main component that renders an A2UI specification.
 * Handles component tree traversal and renders the appropriate components.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import type {
  A2UIComponent,
  A2UIRendererProps,
  TextComponent,
  ButtonComponent,
  ImageComponent,
  RowComponent,
  ColumnComponent,
  CardComponent,
  ListComponent,
  TextFieldComponent,
  ModalComponent,
  TabsComponent,
  CheckboxComponent,
  SliderComponent,
  DateTimeInputComponent,
  ChoicePickerComponent,
  IconComponent,
  DividerComponent,
  VideoComponent,
  AudioPlayerComponent,
} from '../types/a2ui-types';
import { A2UIText } from '../components/Text';
import { A2UIButton } from '../components/Button';
import { A2UIImage } from '../components/Image';
import { A2UIRow } from '../components/Row';
import { A2UIColumn } from '../components/Column';
import { A2UICard } from '../components/Card';
import { A2UIList } from '../components/List';
import { A2UITextField } from '../components/TextField';
import { A2UIModal } from '../components/Modal';
import { A2UITabs } from '../components/Tabs';
import { A2UICheckbox } from '../components/CheckBox';
import { A2UISlider } from '../components/Slider';
import { A2UIDateTimeInput } from '../components/DateTimeInput';
import { A2UIChoicePicker } from '../components/ChoicePicker';
import { A2UIIcon } from '../components/Icon';
import { A2UIDivider } from '../components/Divider';
import { A2UIVideo } from '../components/Video';
import { A2UIAudioPlayer } from '../components/AudioPlayer';

interface ComponentLookup {
  [id: string]: A2UIComponent;
}

function isTemplated(children: any): boolean {
  return typeof children === 'object' && children !== null && !Array.isArray(children);
}

export const A2UIRenderer: React.FC<A2UIRendererProps> = ({
  spec,
  onAction,
  customComponents = {},
  loadingComponent,
  errorComponent: ErrorComponent,
}) => {
  // Build component lookup map
  const componentLookup = useMemo<ComponentLookup>(() => {
    if (!spec?.components) {
      return {};
    }

    const lookup: ComponentLookup = {};
    for (const component of spec.components) {
      lookup[component.id] = component;
    }
    return lookup;
  }, [spec?.components]);

  // Get data model
  const dataModel = useMemo(() => {
    return spec?.dataModel ?? {};
  }, [spec?.dataModel]);

  // Get surface ID
  const surfaceId = spec?.surfaceId ?? 'default';

  // Render children if component has them
  const renderChildren = (children: any[], itemDataModel?: Record<string, unknown>) => {
    if (!children || children.length === 0) {
      return null;
    }

    return children.map((childId, index) =>
      renderComponent(childId, index, itemDataModel)
    );
  };


  const renderList = useCallback((
    listComponent: ListComponent,
    dataModel: Record<string, unknown>,
    key: string | number | undefined,
    itemKeyPrefix?: string
  ): React.ReactNode => {
    const templateId = (listComponent.children as any).componentId;
    return (
      <A2UIList
        key={key ?? listComponent.id}
        component={listComponent}
        dataModel={dataModel}
        surfaceId={surfaceId}
        onAction={onAction}
        renderItem={(_itemData: unknown, index: number) => {
          if (templateId) {
            const templateComponent = componentLookup[templateId];
            if (templateComponent) {
              return renderComponentWithDataModel(
                templateComponent,
                _itemData,
                `${itemKeyPrefix ?? 'item'}-${index}`
              );
            }
          }
          return null;
        }}
      />
    );
  }, [surfaceId, onAction, componentLookup]);

  const renderRow = useCallback((
    rowComponent: RowComponent,
    dataModel: Record<string, unknown>,
    key: string | number | undefined,
    children: any[]
  ): React.ReactNode => {
    return (
      <A2UIRow
        key={key ?? rowComponent.id}
        component={rowComponent}
        dataModel={dataModel}
      >
        {renderChildren(children, dataModel)}
      </A2UIRow>
    );
  }, []);

  const renderColumn = useCallback((
    columnComponent: ColumnComponent,
    dataModel: Record<string, unknown>,
    key: string | number | undefined,
    children: any[]
  ): React.ReactNode => {
    return (
      <A2UIColumn
        key={key ?? columnComponent.id}
        component={columnComponent}
        dataModel={dataModel}
      >
        {renderChildren(children, dataModel)}
      </A2UIColumn>
    );
  }, []);

  const renderListComponent = useCallback((
    listComponent: ListComponent,
    key: string | number | undefined,
    itemDataModel?: Record<string, unknown>
  ): React.ReactNode => {
    const currentDataModel = itemDataModel ?? dataModel;
    if (isTemplated(listComponent.children)) {
      return renderList(listComponent, currentDataModel, key);
    }

    if (listComponent.direction === 'horizontal') {
      const rowComponent: RowComponent = {
        ...listComponent,
        component: 'Row',
      } as RowComponent;
      return renderRow(rowComponent, currentDataModel, key, listComponent.children);
    } else {
      const columnComponent: ColumnComponent = {
        ...listComponent,
        component: 'Column',
      } as ColumnComponent;
      return renderColumn(columnComponent, currentDataModel, key, listComponent.children);
    }
  }, [dataModel, componentLookup, renderList, renderRow, renderColumn]);

  const renderRowComponent = useCallback((
    rowComponent: RowComponent,
    key: string | number | undefined,
    itemDataModel?: Record<string, unknown>
  ): React.ReactNode => {
    const currentDataModel = itemDataModel ?? dataModel;
    if (isTemplated(rowComponent.children)) {
      const listComponent: ListComponent = {
        ...rowComponent,
        component: 'List',
        direction: 'horizontal',
        children: rowComponent.children,
      } as ListComponent;
      return renderList(listComponent, currentDataModel, key);
    }
    return renderRow(rowComponent, currentDataModel, key, rowComponent.children);
  }, [dataModel, componentLookup, renderList, renderRow]);

  const renderColumnComponent = useCallback((
    columnComponent: ColumnComponent,
    key: string | number | undefined,
    itemDataModel?: Record<string, unknown>
  ): React.ReactNode => {
    const currentDataModel = itemDataModel ?? dataModel;
    if (isTemplated(columnComponent.children)) {
      const listComponent: ListComponent = {
        ...columnComponent,
        component: 'List',
        direction: 'vertical',
        children: columnComponent.children,
      } as ListComponent;
      return renderList(listComponent, currentDataModel, key);
    }
    return renderColumn(columnComponent, currentDataModel, key, columnComponent.children);
  }, [dataModel, componentLookup, renderList, renderColumn]);

  // Render a single component
  const renderComponent = useCallback((
    componentId: string,
    key?: string | number,
    itemDataModel?: Record<string, unknown>
  ): React.ReactNode => {
    const component = componentLookup[componentId];
    const currentDataModel = itemDataModel ?? dataModel;

    if (!component) {
      console.warn(`[A2UI] Component not found: ${componentId}`);
      return null;
    }

    // Check for custom component override
    const CustomComponent = customComponents[component.component];
    if (CustomComponent) {
      return (
        <CustomComponent
          key={key ?? component.id}
          component={component}
          dataModel={currentDataModel}
          surfaceId={surfaceId}
          onAction={onAction}
        />
      );
    }

    // Render based on component type
    switch (component.component) {
      case 'Text':
        return (
          <A2UIText
            key={key ?? component.id}
            component={component as TextComponent}
            dataModel={currentDataModel}
          />
        );

      case 'Button':
        return (
          <A2UIButton
            key={key ?? component.id}
            component={component as ButtonComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
            renderChild={(childId: string) => renderComponent(childId, undefined, currentDataModel)}
          />
        );

      case 'Image':
        return (
          <A2UIImage
            key={key ?? component.id}
            component={component as ImageComponent}
            dataModel={currentDataModel}
          />
        );

      case 'Row': {
        const rowComponent = component as RowComponent;
        return renderRowComponent(rowComponent, key, currentDataModel);
      }

      case 'Column': {
        const columnComponent = component as ColumnComponent;
        return renderColumnComponent(columnComponent, key, currentDataModel);
      }

      case 'Card':
        return (
          <A2UICard
            key={key ?? component.id}
            component={component as CardComponent}
            dataModel={currentDataModel}
            renderChild={(childId: string) => renderComponent(childId, undefined, currentDataModel)}
          />
        );

      case 'List': {
        const listComponent = component as ListComponent;
        return renderListComponent(listComponent, key, currentDataModel);
      }

      case 'TextField':
        return (
          <A2UITextField
            key={key ?? component.id}
            component={component as TextFieldComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'Modal': {
        const modalComponent = component as ModalComponent;
        return (
          <A2UIModal
            key={key ?? component.id}
            component={modalComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
            renderChild={(trigger: string, onChildPress?: () => void) => {
              const triggerComponent = componentLookup[trigger];
              if (triggerComponent?.component === 'Button') {
                return (
                  <A2UIButton
                    key={trigger}
                    component={triggerComponent as ButtonComponent}
                    dataModel={currentDataModel}
                    surfaceId={surfaceId}
                    onAction={onAction}
                    renderChild={(childId: string) => renderComponent(childId, undefined, currentDataModel)}
                    onButtonPress={onChildPress}
                  />
                );
              }
              return renderComponent(trigger, undefined, currentDataModel);
            }}
          />
        );
      }

      case 'Tabs': {
        const tabsComponent = component as TabsComponent;
        return (
          <A2UITabs
            key={key ?? component.id}
            component={tabsComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
            renderChild={(childId: string) => renderComponent(childId, undefined, currentDataModel)}
          />
        );
      }

      case 'CheckBox':
        return (
          <A2UICheckbox
            key={key ?? component.id}
            component={component as CheckboxComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'Slider':
        return (
          <A2UISlider
            key={key ?? component.id}
            component={component as SliderComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'DateTimeInput':
        return (
          <A2UIDateTimeInput
            key={key ?? component.id}
            component={component as DateTimeInputComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'ChoicePicker':
        return (
          <A2UIChoicePicker
            key={key ?? component.id}
            component={component as ChoicePickerComponent}
            dataModel={currentDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );
      case 'Icon':
        return (
          <A2UIIcon
            key={key ?? component.id}
            component={component as IconComponent}
            dataModel={dataModel}
          />
        );

      case 'Divider':
        return (
          <A2UIDivider
            key={key ?? component.id}
            component={component as DividerComponent}
            dataModel={dataModel}
          />
        );

      case 'Video':
        return (
          <A2UIVideo
            key={key ?? component.id}
            component={component as VideoComponent}
            dataModel={dataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'AudioPlayer':
        return (
          <A2UIAudioPlayer
            key={key ?? component.id}
            component={component as AudioPlayerComponent}
            dataModel={dataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      default: {
        const unknownComponent = component as unknown as { component: string; id: string };
        console.warn(`[A2UI] Unknown component: ${unknownComponent.component}`);
        return (
          <View key={key ?? unknownComponent.id} style={styles.unknownComponent}>
            <Text style={styles.unknownText}>
              Unknown: {unknownComponent.component}
            </Text>
          </View>
        );
      }
    }
  }, [componentLookup, dataModel, surfaceId, onAction, customComponents]);

  // Render component with a different data model (for list items)
  const renderComponentWithDataModel = useCallback((
    component: A2UIComponent,
    itemDataModel: Record<string, unknown>,
    key: string
  ): React.ReactNode => {
    // Check for custom component override
    const CustomComponent = customComponents[component.component];
    if (CustomComponent) {
      return (
        <CustomComponent
          key={key}
          component={component}
          dataModel={itemDataModel}
          surfaceId={surfaceId}
          onAction={onAction}
        />
      );
    }

    // Render based on type with item data model
    switch (component.component) {
      case 'Text':
        return (
          <A2UIText
            key={key}
            component={component as TextComponent}
            dataModel={itemDataModel}
          />
        );

      case 'Button':
        return (
          <A2UIButton
            key={key}
            component={component as ButtonComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
            renderChild={(childId: string) => renderComponent(childId)}
          />
        );

      case 'Image':
        return (
          <A2UIImage
            key={key}
            component={component as ImageComponent}
            dataModel={itemDataModel}
          />
        );

      case 'Row': {
        const rowComponent = component as RowComponent;
        return renderRowComponent(rowComponent, key, itemDataModel);
      }

      case 'Column': {
        const columnComponent = component as ColumnComponent;
        return renderColumnComponent(columnComponent, key, itemDataModel);
      }

      case 'Card':
        return (
          <A2UICard
            key={key}
            component={component as CardComponent}
            dataModel={itemDataModel}
            renderChild={(childId: string) => renderComponent(childId, key, itemDataModel)}
          />
        );

      case 'TextField':
        return (
          <A2UITextField
            key={key}
            component={component as TextFieldComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'CheckBox':
        return (
          <A2UICheckbox
            key={key}
            component={component as CheckboxComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'Slider':
        return (
          <A2UISlider
            key={key}
            component={component as SliderComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'DateTimeInput':
        return (
          <A2UIDateTimeInput
            key={key}
            component={component as DateTimeInputComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'ChoicePicker':
        return (
          <A2UIChoicePicker
            key={key}
            component={component as ChoicePickerComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'Icon':
        return (
          <A2UIIcon
            key={key}
            component={component as IconComponent}
            dataModel={itemDataModel}
          />
        );

      case 'Divider':
        return (
          <A2UIDivider
            key={key}
            component={component as DividerComponent}
            dataModel={itemDataModel}
          />
        );

      case 'Video':
        return (
          <A2UIVideo
            key={key}
            component={component as VideoComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      case 'AudioPlayer':
        return (
          <A2UIAudioPlayer
            key={key}
            component={component as AudioPlayerComponent}
            dataModel={itemDataModel}
            surfaceId={surfaceId}
            onAction={onAction}
          />
        );

      default:
        return null;
    }
  }, [componentLookup, surfaceId, onAction, customComponents]);

  // Handle loading state
  if (!spec) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }

    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  // Handle empty spec
  if (Object.keys(componentLookup).length === 0) {
    return null;
  }

  // Handle missing root component
  if (!componentLookup['root']) {
    const error = new Error('Root component not found: root');

    if (ErrorComponent) {
      return <ErrorComponent error={error} />;
    }

    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          Error: Root component &quot;root&quot; not found
        </Text>
      </View>
    );
  }

  // Render the component tree starting from root
  return (
    <View style={styles.container}>
      {renderComponent('root')}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 16,
    textAlign: 'center',
  },
  unknownComponent: {
    padding: 10,
    backgroundColor: '#FFF3CD',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFC107',
  },
  unknownText: {
    color: '#856404',
    fontSize: 14,
  },
});

export default A2UIRenderer;
