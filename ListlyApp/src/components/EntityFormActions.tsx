import EntityFormSubmitButton from './EntityFormSubmitButton';
import EntityFormOutlineButton from './EntityFormOutlineButton';

export interface SecondaryAction {
  key: string;
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'warning';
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
          tone="danger"
          marginTop={28}
          onPress={onDelete}
        />
      ) : null}

      {secondaryActions?.map(action => (
        <EntityFormOutlineButton
          key={action.key}
          label={action.label}
          tone={action.tone ?? 'primary'}
          marginTop={hasDelete ? 12 : 28}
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
