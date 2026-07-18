/**
 * A2UI React Native Complete Demo
 *
 * Demonstrates ALL A2UI components including new additions.
 * Use this as a reference for component usage.
 */

import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  A2UIRenderer,
  A2UIThemeProvider,
  ActionPayload,
} from '../src';

// Complete A2UI spec demonstrating all components
const completeSpec = {
        surfaceId: 'complete-demo',
        components: [
          {
            id: 'root',
            component: 'Column',
            children: [
              'header',
              'divider1',
              'text-section',
              'text-row',
              'divider2',
              'input-section',
              'divider3',
              'selection-section',
              'divider4',
              'interactive-section',
              'divider5',
              'media-section',
            ]
          },
          {
            id: 'header',
            component: 'Text',
            text: 'A2UI Component Showcase',
            textStyle: {
              fontSize: 28,
              fontWeight: 'bold',
              color: '#1a1a1a',
              textAlign: 'center',
            },
          },
          {
            id: 'divider1',
            component: 'Divider',
            thickness: 1,
            color: '#e0e0e0'
          },
          {
            id: 'divider2',
            component: 'Divider',
            thickness: 1,
            color: '#e0e0e0'
          },
          {
            id: 'divider3',
            component: 'Divider',
            thickness: 1,
            color: '#e0e0e0'
          },
          {
            id: 'divider4',
            component: 'Divider',
            thickness: 1,
            color: '#e0e0e0'
          },
          {
            id: 'divider5',
            component: 'Divider',
            thickness: 1,
            color: '#e0e0e0'
          },
          {
            id: 'text-section',
            component: 'Card',
            child: 'text-title',
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'text-title',
            component: 'Text',
            text: 'Text & Icons',
            textStyle: {
              fontSize: 18,
              fontWeight: '600'
            },
          },
          {
            id: 'text-row',
            component: 'Row',
            children: ['icon-home', 'text-home', 'icon-settings', 'text-settings'],
            style: {
              alignItems: 'center',
              marginTop: 8,
              gap: 8
            },
          },
          {
            id: 'icon-home',
            component: 'Icon',
            name: 'home',
            size: 24,
            color: '#007AFF'
          },
          {
            id: 'text-home',
            component: 'Text',
            text: 'Home'
          },
          {
            id: 'icon-settings',
            component: 'Icon',
            name: 'settings',
            size: 24,
            color: '#666'
          },
          {
            id: 'text-settings',
            component: 'Text',
            text: 'Settings'
          },
          {
            id: 'input-section',
            component: 'Column',
            children: ['input-title', 'text-input', 'datetime-input'],
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'input-title',
            component: 'Text',
            text: 'Input Components',
            textStyle: {
              fontSize: 18,
              fontWeight: '600'
            },
          },
          {
            id: 'text-input',
            component: 'TextField',
            value: {
              path: '/username',
            },
            placeholder: 'Enter your name',
            label: 'Username',
            onChangeAction: 'username_changed',
          },
          {
            id: 'datetime-input',
            component: 'DateTimeInput',
            value: {
              path: '/selectedDate',
            },
            label: 'Select Date',
            enableDate: true,
            enableTime: false,
            onChangeAction: 'date_changed',
          },
          {
            id: 'selection-section',
            component: 'Card',
            child: 'selection-section-column',
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'selection-section-column',
            component: 'Column',
            children: ['selection-title', 'checkbox-row', 'slider-demo', 'dropdown-demo'],
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'selection-title',
            component: 'Text',
            text: 'Selection Components',
            textStyle: {
              fontSize: 18,
              fontWeight: '600'
            },
          },
          {
            id: 'checkbox-row',
            component: 'Column',
            children: ['checkbox1', 'checkbox2'],
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'checkbox1',
            component: 'CheckBox',
            value: {
              path: '/notifications',
            },
            label: 'Enable notifications',
            onChangeAction: 'toggle_notifications',
          },
          {
            id: 'checkbox2',
            component: 'CheckBox',
            value: {
              path: '/darkMode',
            },
            label: 'Dark mode',
            onChangeAction: 'toggle_dark_mode',
          },
          {
            id: 'slider-demo',
            component: 'Column',
            children: ['slider-label', 'slider1'],
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'slider-label',
            component: 'Text',
            text: 'Volume',
            textStyle: {
              fontWeight: '500'
            },
          },
          {
            id: 'slider1',
            component: 'Slider',
            value: {
              type: 'path',
              path: ['volume']
            },
            min: 0,
            max: 100,
            step: 1,
            onChangeAction: 'volume_changed',
          },
          {
            id: 'dropdown-demo',
            component: 'ChoicePicker',
            value: {
              path: '/country',
            },
            label: 'Country',
            placeholder: 'Select your country',
            options: [{
              value: 'us',
              label: 'United States'
            },
            {
              value: 'uk',
              label: 'United Kingdom'
            },
            {
              value: 'ca',
              label: 'Canada'
            },
            {
              value: 'au',
              label: 'Australia'
            },
            ],
            onChangeAction: 'country_changed',
          },
          {
            id: 'media-section',
            component: 'Card',
            child: 'media-section-column',
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'media-section-column',
            component: 'Column',
            children: ['media-title', 'image-demo', 'video-demo', 'audio-demo'],
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'media-title',
            component: 'Text',
            text: 'Media Components',
            textStyle: {
              fontSize: 18,
              fontWeight: '600'
            },
          },
          {
            id: 'image-demo',
            component: 'Image',
            url: 'https://via.placeholder.com/300x150/007AFF/FFFFFF?text=A2UI+Image',
            alt: 'Placeholder image',
            style: {
              borderRadius: 8,
              marginVertical: 8
            },
          },
          {
            id: 'video-demo',
            component: 'Video',
            url: 'https://example.com/sample-video.mp4',
            poster: 'https://via.placeholder.com/300x169/333/FFF?text=Video',
            onPlayAction: 'video_played',
          },
          {
            id: 'audio-demo',
            component: 'AudioPlayer',
            url: 'https://example.com/sample-audio.mp3',
            title: 'Sample Audio Track',
            onPlayAction: 'audio_played',
          },
          {
            id: 'interactive-section',
            component: 'Card',
            child: "interactive-section-column",
            style: {
              marginVertical: 8
            },
          },
          {
            id: 'interactive-section-column',
            component: 'Column',
            children: ['interactive-title', 'button-row', 'tabs-demo', 'modal-trigger'],
          },
          {
            id: 'interactive-title',
            component: 'Text',
            text: 'Interactive Components',
            textStyle: {
              fontSize: 18,
              fontWeight: '600'
            },
          },
          {
            id: 'button-row',
            component: 'Row',
            children: ['btn-primary', 'btn-default', 'btn-borderless'],
            justify: 'space-around',
            style: {
              marginVertical: 8,
              gap: 8
            },
          },
          {
            id: 'btn-text',
            component: 'Text',
            text: 'btn-text',
          },
          {
            id: 'btn-primary',
            component: 'Button',
            child: 'btn-text',
            variant: 'primary',
          },
          {
            id: 'btn-default',
            component: 'Button',
            child: 'btn-text',
            variant: 'default',
          },
          {
            id: 'btn-borderless',
            component: 'Button',
            child: 'btn-text',
            variant: 'borderless',
          },
          {
            id: 'tabs-demo',
            component: 'Tabs',
            tabs: [{
              id: 'tab1',
              title: 'Overview',
              child: 'tab1-content'
            },
            {
              id: 'tab2',
              title: 'Details',
              child: 'tab2-content'
            },
            {
              id: 'tab3',
              title: 'Settings',
              child: 'tab3-content'
            },
            ],
            onChangeAction: 'tab_changed',
          },
          {
            id: 'tab1-content',
            component: 'Text',
            text: 'This is the Overview tab content.',
          },
          {
            id: 'tab2-content',
            component: 'Text',
            text: 'This is the Details tab with more information.',
          },
          {
            id: 'tab3-content',
            component: 'Text',
            text: 'Settings and configuration options go here.',
          },
          {
            id: 'modal-trigger',
            component: 'Modal',
            trigger: 'modal-btn',
            content: 'modal-content',
          },
          {
            id: 'modal-btn',
            component: 'Button',
            child: 'btn-text',
          },
          {
            id: 'modal-content',
            component: 'Column',
            children: ['modal-title', 'modal-body', 'modal-close'],
          },
          {
            id: 'modal-title',
            component: 'Text',
            text: 'Modal Dialog',
            textStyle: {
              fontSize: 20,
              fontWeight: '600'
            },
          },
          {
            id: 'modal-body',
            component: 'Text',
            text: 'This is a modal dialog rendered by A2UI. Tap outside or press the button to close.',
            style: {
              marginVertical: 16
            },
          },
          {
            id: 'modal-close',
            component: 'Button',
            label: 'Close',
            child: 'btn-text',
            variant: 'primary',
          },
        ],
        dataModel: {
          username: '',
          selectedDate: '',
          notifications: true,
          darkMode: false,
          volume: 50,
          country: '',
        },
      };

export default function CompleteDemo() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [lastAction, setLastAction] = useState<ActionPayload | null>(null);

  const handleAction = (payload: ActionPayload) => {
    console.log('Action received:', payload);
    setLastAction(payload);

    // Handle dark mode toggle
    if (payload.actionId === 'toggle_dark_mode') {
      setIsDarkMode(!isDarkMode);
    }
  };

  return (
    <A2UIThemeProvider theme={isDarkMode ? 'dark' : 'light'}>
      <SafeAreaView style={[styles.container, isDarkMode && styles.darkContainer]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Theme toggle */}
          <View style={styles.themeToggle}>
            <TouchableOpacity
              style={[styles.themeButton, !isDarkMode && styles.activeTheme]}
              onPress={() => setIsDarkMode(false)}
            >
              <Text style={[styles.themeText, !isDarkMode && styles.activeThemeText]}>Light</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeButton, isDarkMode && styles.activeTheme]}
              onPress={() => setIsDarkMode(true)}
            >
              <Text style={[styles.themeText, isDarkMode && styles.activeThemeText]}>Dark</Text>
            </TouchableOpacity>
          </View>

          {/* Render the complete A2UI spec */}
          <A2UIRenderer spec={completeSpec} onAction={handleAction} />

          {/* Show last action for debugging */}
          {lastAction && (
            <View style={styles.debugContainer}>
              <Text style={styles.debugTitle}>Last Action:</Text>
              <Text style={styles.debugText}>
                {JSON.stringify(lastAction, null, 2)}
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </A2UIThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  darkContainer: {
    backgroundColor: '#1c1c1e',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  themeToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  themeButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 4,
  },
  activeTheme: {
    backgroundColor: '#007AFF',
  },
  themeText: {
    fontSize: 14,
    color: '#666',
  },
  activeThemeText: {
    color: '#fff',
    fontWeight: '600',
  },
  debugContainer: {
    marginTop: 24,
    padding: 12,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  debugTitle: {
    fontWeight: '600',
    marginBottom: 8,
    color: '#856404',
  },
  debugText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#856404',
  },
});
