import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import { FEEDBACK_LINE_HEIGHT } from '../constants/layout';
import { COPY_ACTIONS, type CopyAction, type IconName } from '../constants/types';
import { HIT_SLOP } from './componentStyles';

const ACTION_ICON_SIZE = 20;
const ACTION_GAP = 8;
const ACTION_PADDING = 4;

interface ActionsProps {
  locked: boolean;
  hasItems: boolean;
  hasOtherLists: boolean;
  copiedAction: CopyAction | null;
  onCopyNames: () => void;
  onCopyNotes: () => void;
  onCopyToList: () => void;
  /** Optional move-between-collections action; omitted when there is nowhere to move. */
  move?: { label: string; onPress: () => void };
  onLock: () => void;
}

interface CopyFeedbackProps {
  copiedAction: CopyAction | null;
  copiedToName: string | null;
  /** Transient non-copy message (e.g. after moving the list); takes precedence. */
  notice?: string;
}

interface CopyActionSpec {
  key: CopyAction;
  icon: IconName;
  label: string;
  hint?: string;
  onPress: () => void;
}

/**
 * Copy + lock controls for the list header, plus an optional move action when
 * the list can be moved between collections. Rendered from one spec array so
 * the checkmark/active color logic lives in a single place. The lock action is
 * always available; the copy actions need items and an unlocked list.
 */
export function CopyActions({
  locked,
  hasItems,
  hasOtherLists,
  copiedAction,
  onCopyNames,
  onCopyNotes,
  onCopyToList,
  move,
  onLock,
}: ActionsProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  const actions: CopyActionSpec[] = [
    { key: COPY_ACTIONS.names, icon: ICONS.copyNames, label: labels.list_copy_names, onPress: onCopyNames },
    { key: COPY_ACTIONS.all, icon: ICONS.copyNotes, label: labels.list_copy_all, onPress: onCopyNotes },
    ...(hasOtherLists
      ? [{
        key: COPY_ACTIONS.toList,
        icon: ICONS.copyToList,
        label: labels.list_copy_to,
        hint: labels.list_picker_hint,
        onPress: onCopyToList,
      } satisfies CopyActionSpec]
      : []),
  ];

  const canCopy = !locked && hasItems;

  return (
    <View style={styles.group}>
      {canCopy
        ? actions.map(action => (
          <TouchableOpacity
            key={action.key}
            onPress={action.onPress}
            style={styles.button}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            accessibilityHint={action.hint}
            hitSlop={HIT_SLOP}
          >
            <Ionicons
              name={copiedAction === action.key ? ICONS.copied : action.icon}
              size={ACTION_ICON_SIZE}
              color={copiedAction === action.key ? c.green : c.text}
            />
          </TouchableOpacity>
        ))
        : null}
      {move ? (
        <TouchableOpacity
          onPress={move.onPress}
          style={styles.button}
          accessibilityRole="button"
          accessibilityLabel={move.label}
          hitSlop={HIT_SLOP}
        >
          <Ionicons name={ICONS.collection} size={ACTION_ICON_SIZE} color={c.text} />
        </TouchableOpacity>
      ) : null}
      <TouchableOpacity
        onPress={onLock}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={locked ? labels.list_change_passphrase : labels.list_lock_action}
        hitSlop={HIT_SLOP}
      >
        <Ionicons name={locked ? ICONS.key : ICONS.lock} size={ACTION_ICON_SIZE} color={c.text} />
      </TouchableOpacity>
    </View>
  );
}

/** The reserved confirmation line under the actions (empty when there is no message). */
export function CopyFeedback({ copiedAction, copiedToName, notice }: CopyFeedbackProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  if (!notice && !copiedAction) return null;

  const text = notice ?? (copiedAction === COPY_ACTIONS.toList && copiedToName
    ? labels.list_copied_to(copiedToName)
    : copiedAction === COPY_ACTIONS.all
      ? labels.list_copied_notes
      : labels.list_copied_names);

  return (
    <Text
      numberOfLines={1}
      accessibilityLiveRegion="polite"
      style={[styles.feedback, { color: c.green, fontSize: fs(12), lineHeight: fs(FEEDBACK_LINE_HEIGHT) }]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 1,
    gap: ACTION_GAP,
  },
  button: {
    padding: ACTION_PADDING,
  },
  feedback: {
    flexShrink: 1,
    fontWeight: '600',
  },
});
