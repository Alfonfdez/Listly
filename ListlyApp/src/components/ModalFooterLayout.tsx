import { MODAL_TEST_IDS } from '../constants/testIds';
import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { MODAL_FOOTER_GAP, MODAL_FOOTER_TOP_MARGIN, STACKED_COLUMN } from './componentStyles';
import ModalFooterDangerAction from './ModalFooterDangerAction';
import type { IconName } from '../constants/types';

interface DangerAction {
  label: string;
  icon?: IconName;
  onPress: () => void;
  disabled?: boolean;
}

interface Props {
  dangerAction?: DangerAction;
  stacked: boolean;
  borderTop: boolean;
  borderColor: string;
  actions: ReactNode;
}

/** Row layout for the shared modal footer: optional danger trigger + action group. */
export default function ModalFooterLayout({
  dangerAction,
  stacked,
  borderTop,
  borderColor,
  actions,
}: Props) {
  return (
    <View
      style={[
        styles.row,
        dangerAction && styles.rowSplit,
        stacked && styles.rowStacked,
        borderTop && styles.borderTop,
        borderTop && { borderTopColor: borderColor },
      ]}
    >
      {dangerAction ? (
        <ModalFooterDangerAction
          label={dangerAction.label}
          icon={dangerAction.icon}
          disabled={dangerAction.disabled}
          stacked={stacked}
          onPress={dangerAction.onPress}
        />
      ) : null}
      {dangerAction ? (
        <View testID={MODAL_TEST_IDS.footerActions} style={[styles.actionsGroup, stacked && styles.actionsGroupStacked]}>
          {actions}
        </View>
      ) : (
        actions
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: MODAL_FOOTER_GAP,
    marginTop: MODAL_FOOTER_TOP_MARGIN,
  },
  // An inline destructive trigger is pinned to the left edge and sized to its
  // content; Cancel and the primary action stay together on the right.
  rowSplit: {
    justifyContent: 'space-between',
  },
  rowStacked: {
    ...STACKED_COLUMN,
  },
  actionsGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: MODAL_FOOTER_GAP,
  },
  actionsGroupStacked: {
    ...STACKED_COLUMN,
    flex: 0,
  },
  borderTop: {
    borderTopWidth: 1,
    paddingTop: MODAL_FOOTER_TOP_MARGIN,
    marginTop: 0,
  },
});
