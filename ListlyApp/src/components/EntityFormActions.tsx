import { ACTION_TONES } from '../constants/types';
import { SPACING } from '../constants/layout';
import EntityFormSubmitButton from './EntityFormSubmitButton';
import EntityFormOutlineButton from './EntityFormOutlineButton';

const FORM_ACTION_TOP_MARGIN = 28;

export interface SecondaryAction {
  key: string;
  label: string;
  onPress: () => void;
  tone?: typeof ACTION_TONES.primary | typeof ACTION_TONES.warning;
}

interface Props {
  submitLabel: string;
  canSubmit: boolean;
  onSubmit: () => void | Promise<void>;
  deleteLabel?: string;
  onDelete?: () => void;
  secondaryActions?: SecondaryAction[];
}

/** Delete/secondary/submit buttons at the bottom of the entity form. */
export default function EntityFormActions({
  submitLabel,
  canSubmit,
  onSubmit,
  deleteLabel,
  onDelete,
  secondaryActions,
}: Props) {
  const hasDelete = Boolean(deleteLabel && onDelete);

  return (
    <>
      {hasDelete && deleteLabel && onDelete ? (
        <EntityFormOutlineButton
          label={deleteLabel}
          tone={ACTION_TONES.danger}
          marginTop={FORM_ACTION_TOP_MARGIN}
          onPress={onDelete}
        />
      ) : null}

      {secondaryActions?.map(action => (
        <EntityFormOutlineButton
          key={action.key}
          label={action.label}
          tone={action.tone ?? ACTION_TONES.primary}
          marginTop={hasDelete ? SPACING.md : FORM_ACTION_TOP_MARGIN}
          onPress={action.onPress}
        />
      ))}

      <EntityFormSubmitButton
        label={submitLabel}
        canSubmit={canSubmit}
        onSubmit={onSubmit}
      />
    </>
  );
}
