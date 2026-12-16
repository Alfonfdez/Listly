import { type ReactNode } from 'react';
import {
  type AccessibilityActionEvent,
  type AccessibilityActionInfo,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { ALPHA_TINT } from './componentStyles';
import { withAlpha } from '../utils/color';
import SortablePressable from './SortablePressable';

interface TileShellProps {
  name: string;
  selectMode: boolean;
  selected: boolean;
  locked?: boolean;
  onPress: () => void;
  dropTarget?: boolean;
  accessibilityHint?: string;
  /** Screen-reader actions (e.g. Move up / Move down); ignored on web. */
  accessibilityActions?: AccessibilityActionInfo[];
  onAccessibilityAction?: (event: AccessibilityActionEvent) => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function TileShell({
  name,
  selectMode,
  selected,
  locked = false,
  onPress,
  dropTarget = false,
  accessibilityHint,
  accessibilityActions,
  onAccessibilityAction,
  style,
  children,
}: TileShellProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  // The lock glyph is decorative, so the state lives in the tile's label. The
  // selected state is exposed through `accessibilityState.checked` instead of
  // repeating it in the label.
  const label = [name, locked ? labels.home_locked : null]
    .filter(Boolean)
    .join(', ');

  return (
    <SortablePressable
      style={[
        style,
        // The selected border is the theme primary so it never blends into the
        // entity-coloured tint behind the card.
        selectMode && selected && { borderColor: c.primary },
        selectMode && !selected && { borderColor: c.border },
        dropTarget && { borderColor: c.primary, backgroundColor: withAlpha(c.primary, ALPHA_TINT) },
      ]}
      onPress={onPress}
      accessibilityRole={selectMode ? 'checkbox' : undefined}
      accessibilityState={selectMode ? { checked: selected } : undefined}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={onAccessibilityAction}
    >
      {children}
    </SortablePressable>
  );
}
