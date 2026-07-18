/**
 * A2UI Type Definitions
 * Based on the A2UI specification from Google
 * https://a2ui.org/
 */
 
import type React from 'react';
 
// =============================================================================
// Bound Values - For data binding
// =============================================================================

export interface PathBoundValue {
  path: string;
}

export interface FunctionCall {
  call: string;
  args?: Record<string, unknown>;
  returnType?: string;
}

export type BoundValue = PathBoundValue | FunctionCall;

// =============================================================================
// Base Component Definition
// =============================================================================

export interface BaseComponent {
  id: string;
  component: string;
  children?: string[]; // IDs of child components
  style?: Record<string, BoundValue | string | number>;
  visible?: BoundValue | boolean;
}


// =============================================================================
// Content Components
// =============================================================================

export interface TextComponent extends BaseComponent {
  component: 'Text';
  text: BoundValue | string;
  textStyle?: {
    fontSize?: number;
    fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
    color?: string;
    textAlign?: 'left' | 'center' | 'right';
  };
  variant?: string;
}

export interface ImageComponent extends BaseComponent {
  component: 'Image';
  url?: BoundValue | string;
  description?: BoundValue | string;
  fit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  variant?: string;
}

export interface IconComponent extends BaseComponent {
  component: 'Icon';
  name: BoundValue | string;
}

export interface DividerComponent extends BaseComponent {
  component: 'Divider';
  thickness?: number;
  color?: string;
  axis?: 'horizontal' | 'vertical';
}

export interface VideoComponent extends BaseComponent {
  component: 'Video';
  url: BoundValue | string;
  poster?: BoundValue | string;
  autoplay?: boolean;
  controls?: boolean;
  loop?: boolean;
  muted?: boolean;
  onPlayAction?: string;
  onPauseAction?: string;
  onEndAction?: string;
}

export interface AudioPlayerComponent extends BaseComponent {
  component: 'AudioPlayer';
  url: BoundValue | string;
  title?: BoundValue | string;
  artist?: BoundValue | string;
  artwork?: BoundValue | string;
  autoplay?: boolean;
  loop?: boolean;
  onPlayAction?: string;
  onPauseAction?: string;
  onEndAction?: string;
}

// =============================================================================
// Layout Components
// =============================================================================

export interface ChildrenTemplate {
  componentId: string;
  path: string;
}

export interface RowComponent extends BaseComponent {
  component: 'Row';
  gap?: BoundValue | number;
  justify?: 'center' | 'end' | 'spaceAround' | 'spaceBetween' | 'spaceEvenly' | 'start' | "stretch";
  align?: 'start' | 'end' | 'center' | 'stretch';
  children?: string[] | ChildrenTemplate;
}

export interface ColumnComponent extends BaseComponent {
  component: 'Column';
  gap?: BoundValue | number;
  justify?: 'start' | 'center' | 'end' | 'spaceAround' | 'spaceBetween' | 'spaceEvenly' | "stretch";
  align?: 'start' | 'end' | 'center' | 'stretch';
  children?: string[] | ChildrenTemplate;
}

export interface CardComponent extends BaseComponent {
  component: 'Card';
  elevation?: number;
  borderRadius?: number;
  padding?: number;
  child?: string;
}

export interface ListComponent extends BaseComponent {
  component: 'List';
  direction: "vertical" | "horizontal";
  children: string[] | ChildrenTemplate;
  keyExtractor?: string; // Path to key field in item
  align?: 'start' | 'end' | 'center' | 'stretch';
}

// =============================================================================
// Interactive Components
// =============================================================================
export interface CheckCondition {
  call: string;
  args?: Record<string, unknown>;
}

export interface CheckItem {
  condition?: CheckCondition;
  call?: string;
  args?: Record<string, unknown>;
  message: string;
}

export interface ButtonComponent extends BaseComponent {
  component: 'Button';
  label?: BoundValue | string;
  action: any; // Action to trigger
  variant?: 'primary' | 'default' | 'borderless';
  disabled?: BoundValue | boolean;
  checks?: CheckItem[];
  child?: string;
}

export interface TextFieldComponent extends BaseComponent {
  textStyle: Record<string, string | number | BoundValue> | undefined;
  component: 'TextField';
  value: BoundValue | string;
  placeholder?: BoundValue | string;
  required?: boolean;
  label?: BoundValue | string;
  onChangeAction?: string;
  multiline?: boolean;
  maxLength?: number;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'url';
  secureTextEntry?: boolean;
}

export interface CheckboxComponent extends BaseComponent {
  component: 'CheckBox';
  value: BoundValue | boolean;
  label?: BoundValue | string;
  disabled?: BoundValue | boolean;
  onChangeAction?: string;
}

export interface SliderComponent extends BaseComponent {
  component: 'Slider';
  value: BoundValue | number;
  min?: number;
  max?: number;
  step?: number;
  label?: BoundValue | string;
  onChangeAction?: string;
}

export interface DateTimeInputComponent extends BaseComponent {
  component: 'DateTimeInput';
  value: BoundValue | string;
  required?: BoundValue | boolean;
  label?: BoundValue | string;
  enableDate?: BoundValue | boolean;
  enableTime?: BoundValue | boolean;
  min?: BoundValue | string;
  max?: BoundValue | string;
  onChangeAction?: string;
}

export interface ChoicePickerComponent extends BaseComponent {
  component: 'ChoicePicker';
  options: Array<{ value: string; label: BoundValue | string }>;
  value: BoundValue | string;
  required?: boolean;
  label?: BoundValue | string;
  placeholder?: string;
  onChangeAction?: string;
  variant?: 'multipleSelection' | 'mutuallyExclusive';
  filterable?: boolean;
}

export interface SelectPersonComponent extends BaseComponent {
  component: 'SelectPerson';
  value: BoundValue | string;
  required?: boolean;
  label?: BoundValue | string;
  placeholder?: string;
  max?: number;
}

// =============================================================================
// Modal/Container Components
// =============================================================================

export interface ModalComponent extends BaseComponent {
  component: 'Modal';
  trigger: string; // Component ID for trigger
  content: string; // Component ID for modal content
  onDismissAction?: string;
}

export interface TabsComponent extends BaseComponent {
  component: 'Tabs';
  tabs: Array<{ id: string; title: BoundValue | string; child: string }>;
  selectedIndex?: BoundValue | number;
  onChangeAction?: string;
}

// =============================================================================
// Union Type for All Components
// =============================================================================

export type A2UIComponent =
  | TextComponent
  | ImageComponent
  | IconComponent
  | DividerComponent
  | VideoComponent
  | AudioPlayerComponent
  | RowComponent
  | ColumnComponent
  | CardComponent
  | ListComponent
  | ButtonComponent
  | TextFieldComponent
  | CheckboxComponent
  | SliderComponent
  | DateTimeInputComponent
  | ChoicePickerComponent
  | SelectPersonComponent
  | ModalComponent
  | TabsComponent;

// =============================================================================
// Action Payloads (Client → Server)
// =============================================================================

export interface ActionPayload {
  name: string;
  surfaceId: string;
  sourceComponentId: string;
  timestamp: string;
  context: Record<string, unknown>;
}

// =============================================================================
// Custom Component Props
// =============================================================================

export interface CustomComponentProps {
  component: A2UIComponent;
  dataModel: Record<string, unknown>;
  surfaceId: string;
  onAction?: (payload: ActionPayload) => void;
}

// =============================================================================
// A2UI Messages (JSONL Protocol)
// =============================================================================

export interface CreateSurfaceMessage {
  type: 'createSurface';
  surfaceId: string;
}

export interface UpdateComponentsMessage {
  type: 'updateComponents';
  surfaceId: string;
  components: A2UIComponent[];
}

export interface UpdateDataModelMessage {
  type: 'updateDataModel';
  surfaceId: string;
  path: string[];
  value: unknown;
}

export interface DeleteSurfaceMessage {
  type: 'deleteSurface';
  surfaceId: string;
}

export interface ErrorMessage {
  type: 'error';
  surfaceId?: string;
  code: string;
  message: string;
}

export type A2UIMessage =
  | CreateSurfaceMessage
  | UpdateComponentsMessage
  | UpdateDataModelMessage
  | DeleteSurfaceMessage
  | ErrorMessage;

export interface CapabilityReport {
  type: 'capabilities';
  supportedComponents: string[];
  version: string;
}

// =============================================================================
// Surface State
// =============================================================================

export interface Surface {
  id: string;
  components: Map<string, A2UIComponent>;
  dataModel: Record<string, unknown>;
}

// =============================================================================
// Renderer Props
// =============================================================================

export interface A2UIRendererProps {
  /** The A2UI specification to render */
  spec?: {
    surfaceId: string;
    components: A2UIComponent[];
    dataModel?: Record<string, unknown>;
  };

  /** Called when a user action is triggered */
  onAction?: (payload: ActionPayload) => void;

  /** Custom component overrides */
  customComponents?: Record<string, React.ComponentType<CustomComponentProps>>;

  /** Loading indicator to show while rendering */
  loadingComponent?: React.ReactNode;

  /** Error component to show on render errors */
  errorComponent?: React.ComponentType<{ error: Error }>;

  /** Language to use for rendering */
  locale?: string;
}
