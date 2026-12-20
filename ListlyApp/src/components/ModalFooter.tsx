import { useConfig } from '../context/ConfigContext';
import { useStackedLayout } from '../hooks/useStackedLayout';
import { resolveModalFooterState } from '../utils/modalFooter';
import ModalFooterActions from './ModalFooterActions';
import ModalFooterLayout from './ModalFooterLayout';
import type { IconName } from '../constants/types';

interface DangerAction {
  /** Screen-reader label; the trigger itself is icon-only. */
  label: string;
  icon?: IconName;
  onPress: () => void;
  disabled?: boolean;
}

interface Props {
  /** Single neutral button (close/cancel) used by action-only dialogs. */
  closeLabel?: string;
  onClose?: () => void;
  /** Outlined red third button for an inline destructive trigger. */
  dangerAction?: DangerAction;
  cancelLabel?: string;
  confirmLabel?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  /** The action started by the confirm button is running: spinner, no second press. */
  confirmLoading?: boolean;
  /** Block cancelling while the action is in flight. */
  cancelDisabled?: boolean;
  borderTop?: boolean;
  destructive?: boolean;
}

export default function ModalFooter({
  closeLabel,
  onClose,
  dangerAction,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmDisabled = false,
  confirmLoading = false,
  cancelDisabled = false,
  borderTop = false,
  destructive = false,
}: Props) {
  const { activeColors: c } = useConfig();
  const stacked = useStackedLayout();

  const footer = resolveModalFooterState({
    closeLabel,
    cancelLabel,
    hasOnCancel: Boolean(onCancel),
    confirmLabel,
    confirmDisabled,
    confirmLoading,
    destructive,
  });

  const actions = (
    <ModalFooterActions
      footer={footer}
      stacked={stacked}
      closeLabel={closeLabel}
      onClose={onClose}
      cancelLabel={cancelLabel}
      onCancel={onCancel}
      cancelDisabled={cancelDisabled}
      confirmLabel={confirmLabel}
      onConfirm={onConfirm}
      confirmLoading={confirmLoading}
    />
  );

  return (
    <ModalFooterLayout
      dangerAction={dangerAction}
      stacked={stacked}
      borderTop={borderTop}
      borderColor={c.border}
      actions={actions}
    />
  );
}
