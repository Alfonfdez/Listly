import { MODAL_TEST_IDS } from '../constants/testIds';
import { type ReactNode } from 'react';
import { Modal, View, StyleSheet, useWindowDimensions, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useConfig } from '../context/ConfigContext';
import { useKeyboardInset } from '../hooks/useKeyboardInset';
import { isAndroid, isWeb } from '../utils/platform';
import { resolveModalShellLayout } from '../utils/modalShell';
import { OVERLAY_BG, MODAL_BORDER_RADIUS, MODAL_ELEVATION, MODAL_MAX_HEIGHT, MODAL_OVERLAY_PADDING, MODAL_PADDING, MODAL_SIZES, MODAL_WEB_SHADOW } from './componentStyles';

interface Props {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: number;
  padding?: number;
  overlayPadding?: number;
  maxHeight?: DimensionValue;
  backgroundColor?: string;
  shadow?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function ModalShell({
  visible,
  onClose,
  children,
  maxWidth = MODAL_SIZES.narrow,
  padding = MODAL_PADDING.comfortable,
  overlayPadding = MODAL_OVERLAY_PADDING.default,
  maxHeight = MODAL_MAX_HEIGHT.default,
  backgroundColor,
  shadow = false,
  style,
}: Props) {
  const { activeColors: c } = useConfig();
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboardInset = useKeyboardInset();
  const { boundedMaxHeight, overlayPaddingBottom } = resolveModalShellLayout({
    windowHeight,
    maxHeight,
    keyboardInset,
    isAndroid,
    bottomInset: insets.bottom,
    overlayPadding,
  });
  const shadowStyle = isWeb
    ? { boxShadow: MODAL_WEB_SHADOW }
    : { elevation: MODAL_ELEVATION };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        testID={MODAL_TEST_IDS.overlay}
        style={[
          styles.overlay,
          { padding: overlayPadding, paddingBottom: overlayPaddingBottom },
        ]}
      >
        <View
          testID={MODAL_TEST_IDS.card}
          style={[
            styles.modal,
            { backgroundColor: backgroundColor ?? c.surface, maxWidth, padding, maxHeight: boundedMaxHeight },
            shadow && shadowStyle,
            style,
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: OVERLAY_BG,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    width: '100%',
    borderRadius: MODAL_BORDER_RADIUS,
  },
});
