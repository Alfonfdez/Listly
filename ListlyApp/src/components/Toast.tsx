import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { isNative } from '../utils/platform';
import { MODAL_BORDER_RADIUS } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import { SPACING } from '../constants/layout';

interface Props {
  message: string | null;
}

export default function Toast({ message }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: message ? 1 : 0,
      duration: 200,
      useNativeDriver: isNative,
    }).start();
  }, [message, opacity]);

  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        { opacity, backgroundColor: c.surface, borderColor: c.border, pointerEvents: 'none' },
      ]}
    >
      <Text style={[textWeightStyles.medium, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]} numberOfLines={2}>
        {message ?? ''}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 96,
    alignSelf: 'center',
    maxWidth: '90%',
    paddingVertical: SPACING.smMid,
    paddingHorizontal: SPACING.lg,
    borderRadius: MODAL_BORDER_RADIUS,
    borderWidth: 1,
  },
});
