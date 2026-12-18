import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import { FEEDBACK_LINE_HEIGHT } from '../constants/layout';
import { COPY_ACTIONS, type CopyAction, type IconName } from '../constants/types';
import { resolveCopyFeedbackText } from '../utils/copyFeedback';
import ListHeaderActionButton from './ListHeaderActionButton';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

const ACTION_GAP = 8;

interface ActionsProps {
  locked: boolean;
  hasItems: boolean;
  copiedAction: CopyAction | null;
  onCopyNames: () => void;
  onCopyNotes: () => void;
  onLock: () => void;
  /** Opens the secondary actions menu (copy to / move / merge / duplicate / delete). */
  onMore?: () => void;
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
  onPress: () => void;
}

/**
 * Copy + lock controls for the list header, plus the button that opens the
 * list's actions menu. Rendered from one spec array so the checkmark/active
 * color logic lives in a single place. The lock action is always available;
 * the copy actions need items and an unlocked list.
 */
export function CopyActions({
  locked,
  hasItems,
  copiedAction,
  onCopyNames,
  onCopyNotes,
  onLock,
  onMore,
}: ActionsProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  const actions: CopyActionSpec[] = [
    { key: COPY_ACTIONS.names, icon: ICONS.copyNames, label: labels.list_copy_names, onPress: onCopyNames },
    { key: COPY_ACTIONS.all, icon: ICONS.copyNotes, label: labels.list_copy_all, onPress: onCopyNotes },
  ];

  const canCopy = !locked && hasItems;

  return (
    <View style={styles.group}>
      {canCopy
        ? actions.map(action => (
          <ListHeaderActionButton
            key={action.key}
            icon={copiedAction === action.key ? ICONS.copied : action.icon}
            accessibilityLabel={action.label}
            color={copiedAction === action.key ? c.green : c.text}
            onPress={action.onPress}
          />
        ))
        : null}
      <ListHeaderActionButton
        icon={locked ? ICONS.key : ICONS.lock}
        accessibilityLabel={locked ? labels.list_change_passphrase : labels.list_lock_action}
        color={c.text}
        onPress={onLock}
      />
      {onMore ? (
        <ListHeaderActionButton
          icon={ICONS.more}
          accessibilityLabel={labels.list_more_actions}
          color={c.text}
          onPress={onMore}
        />
      ) : null}
    </View>
  );
}

/** The reserved confirmation line under the actions (empty when there is no message). */
export function CopyFeedback({ copiedAction, copiedToName, notice }: CopyFeedbackProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  if (!notice && !copiedAction) return null;

  const text = resolveCopyFeedbackText({ copiedAction, copiedToName, notice, labels });

  return (
    <Text
      numberOfLines={1}
      accessibilityLiveRegion="polite"
      style={[styles.feedback, { color: c.green, fontSize: fs(TYPE_SCALE.caption), lineHeight: fs(FEEDBACK_LINE_HEIGHT) }]}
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
  feedback: {
    flexShrink: 1,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
