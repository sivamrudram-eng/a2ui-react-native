/**
 * A2UI Image Component
 *
 * Renders images with loading states and error handling.
 */

import React, { useState } from 'react';
import {
  Image as RNImage,
  View,
  ActivityIndicator,
  StyleSheet,
  ImageResizeMode,
} from 'react-native';
import type { ImageComponent, BoundValue } from '../types/a2ui-types';
import { resolveValue, resolveStyleValues } from '../state/data-model-store';
import { EXTERNAL_MARGIN_VERTICAL, EXTERNAL_MARGIN_HORIZONTAL } from '../theme';

export interface A2UIImageProps {
  component: ImageComponent;
  dataModel: Record<string, unknown>;
}

export const A2UIImage: React.FC<A2UIImageProps> = ({ component, dataModel }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Resolve url - could be string or BoundValue
  const src = resolveValue(component.url, dataModel);

  // Resolve alt text
  const description = component.description;
  const alt = description !== undefined
    ? String(resolveValue(description, dataModel) ?? '')
    : undefined;

  // Resolve visibility
  const visible = component.visible !== undefined
    ? resolveValue(component.visible, dataModel)
    : true;

  if (!visible) {
    return null;
  }

  // Resolve any custom style BoundValues
  const customStyle = resolveStyleValues(
    component.style as Record<string, BoundValue | string | number> | undefined,
    dataModel
  );

  // Handle variant styles
  const variantStyles: Record<string, Record<string, any>> = {
    icon: {
      width: 24,
      height: 24,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
    },
    smallFeature: {
      width: 60,
      height: 60,
      borderRadius: 8,
    },
    mediumFeature: {
      width: 120,
      height: 120,
      borderRadius: 12,
    },
    largeFeature: {
      width: "100%",
      height: 240,
      borderRadius: 12,
    },
    header: {
      width: "100%",
      height: 200,
    },
  };

  let variantStyle: Record<string, any> = {};
  if (component.variant && variantStyles[String(component.variant)]) {
    variantStyle = variantStyles[String(component.variant)];
  }

  function normalizeImageFit(value: unknown): unknown {
    if (typeof value !== 'string') return 'cover';
    switch (value) {
      case 'fill':
        return 'stretch';
      case 'none':
      case 'scale-down':
        return 'center';
      default:
        return 'cover';
    }
}

  // Handle resize mode
  const resizeMode = normalizeImageFit(component.fit) || 'cover';

  // Validate src
  if (!src || typeof src !== 'string') {
    return (
      <View style={[styles.placeholder, customStyle]}>
        <ActivityIndicator size="small" color="#8E8E93" />
      </View>
    );
  }

  return (
    <View style={[styles.container, variantStyle, customStyle]}>
      {loading && !error && (
        <View style={[styles.loadingOverlay]}>
          <ActivityIndicator size="small" color="#007AFF" />
        </View>
      )}

      {error ? (
        <View style={[styles.errorContainer, variantStyle, customStyle]}>
          <RNImage
            source={require('../res/images/unCertain.png')}
            style={[styles.image, variantStyle, customStyle]}
            resizeMode={resizeMode as ImageResizeMode}
          />
        </View>
      ) : (
        <RNImage
          source={{ uri: src }}
          style={[styles.image, variantStyle, customStyle]}
          resizeMode={resizeMode as ImageResizeMode}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
          accessibilityLabel={alt}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 12,
    marginVertical: EXTERNAL_MARGIN_VERTICAL,
    marginHorizontal: EXTERNAL_MARGIN_HORIZONTAL,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default A2UIImage;
