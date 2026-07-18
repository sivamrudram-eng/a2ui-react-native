/**
 * A2UI Icon Component
 *
 * Displays an icon by name.
 * Note: For production, integrate with react-native-vector-icons or similar.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { IconComponent, BoundValue } from '../types/a2ui-types';
import { resolveValue, resolveStyleValues } from '../state/data-model-store';
import { EXTERNAL_MARGIN_VERTICAL, EXTERNAL_MARGIN_HORIZONTAL } from '../theme';

export interface A2UIIconProps {
  component: IconComponent;
  dataModel: Record<string, unknown>;
}

// Basic icon mapping using emoji/unicode as fallback
// In production, replace with react-native-vector-icons
const ICON_MAP: Record<string, string> = {
  // Navigation
  'home': '🏠',
  'menu': '☰',
  'back': '←',
  'arrowback': '←',
  'forward': '→',
  'arrowforward': '→',
  'up': '↑',
  'down': '↓',
  'close': '✕',
  'check': '✓',

  // Actions
  'add': '+',
  'remove': '−',
  'edit': '✏️',
  'delete': '🗑️',
  'search': '🔍',
  'settings': '⚙️',
  'refresh': '🔄',
  'share': '📤',
  'send': '📤',
  'download': '⬇️',
  'upload': '⬆️',
  'attachfile': '📎',
  'print': '🖨️',

  // Status
  'info': 'ℹ️',
  'warning': '⚠️',
  'error': '❌',
  'success': '✅',
  'loading': '⏳',
  'help': '❓',

  // Communication
  'email': '📧',
  'mail': '📧',
  'phone': '📞',
  'call': '📞',
  'message': '💬',
  'notification': '🔔',
  'notifications': '🔔',
  'notificationsoff': '🔕',

  // Content
  'file': '📄',
  'folder': '📁',
  'image': '🖼️',
  'photo': '🖼️',
  'video': '🎬',
  'audio': '🎵',
  'calendar': '📅',
  'calendartoday': '📅',
  'event': '✈️',
  'clock': '🕐',
  'location': '📍',
  'locationon': '📍',
  'camera': '📷',
  'payment': '💳',
  'shoppingcart': '🛒',

  // User
  'user': '👤',
  'person': '👤',
  'accountcircle': '👤',
  'users': '👥',
  'star': '⭐',
  'starhalf': '⭐',
  'staroff': '⭕',
  'heart': '❤️',
  'favorite': '❤️',
  'favoriteoff': '🤍',
  'bookmark': '🔖',
  'lock': '🔒',
  'lockopen': '🔓',
  'visibility': '👁️',
  'visibilityoff': '👁️‍🗨️',

  // Media controls
  'play': '▶️',
  'pause': '⏸️',
  'stop': '⏹️',
  'next': '⏭️',
  'previous': '⏮️',
  'volume': '🔊',
  'mute': '🔇',
  'morevert': '⋮',
  'morehoriz': '☰',
};

export const A2UIIcon: React.FC<A2UIIconProps> = ({
  component,
  dataModel,
}) => {
  // Resolve visibility
  const visible = component.visible !== undefined
    ? resolveValue(component.visible, dataModel)
    : true;

  if (!visible) {
    return null;
  }

  // Resolve icon name
  const iconName = String(resolveValue(component.name, dataModel) ?? '');

  if (!iconName) {
    return null;
  }

  // Resolve size
  const size = typeof component.size === 'object'
    ? Number(resolveValue(component.size, dataModel) ?? 16)
    : (component.size ?? 16);

  // Resolve color
  const color = typeof component.color === 'object'
    ? String(resolveValue(component.color, dataModel) ?? '#333')
    : (component.color ?? '#333');

  // Resolve custom styles
  const customStyle = resolveStyleValues(
    component.style as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );

  // Get icon character
  const iconChar = ICON_MAP[iconName.toLowerCase()];

  if (!iconChar) {
    return null;
  }

  return (
    <View style={[styles.container, customStyle]}>
      <Text style={[styles.icon, { fontSize: size, color }]}>
        {iconChar}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: EXTERNAL_MARGIN_VERTICAL,
    marginHorizontal: EXTERNAL_MARGIN_HORIZONTAL,
  },
  icon: {
    textAlign: 'center',
  },
});

export default A2UIIcon;
