import { StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import type { useItemDraft } from '../hooks/useItemDraft';
import { MAX_ITEM_NAME_LENGTH } from '../constants/types';
import { fieldSurface } from './componentStyles';
import { ItemNameField } from './ItemFields';
import FormField from './FormField';
import CharCounter from './CharCounter';
import { SPACING } from '../constants/layout';

interface Props {
  draft: Pick<ReturnType<typeof useItemDraft>, 'name' | 'onNameChange' | 'error'>;
  fieldLineHeight: number;
  nameInputHeight: number;
}

/** Edit-item modal name field with its counter, validation error and sizing. */
export default function ItemFormNameField({
  draft,
  fieldLineHeight,
  nameInputHeight,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <FormField
      label={labels.item_name_label}
      right={<CharCounter current={draft.name.length} max={MAX_ITEM_NAME_LENGTH} />}
      error={draft.error ? labels[draft.error] : null}
    >
      <ItemNameField
        value={draft.name}
        onChangeText={draft.onNameChange}
        placeholder={labels.item_name_label}
        accessibilityLabel={labels.item_name_label}
        multiline
        showCounter={false}
        style={[
          styles.input,
          fieldSurface(c, draft.error !== null),
          { height: nameInputHeight, lineHeight: fieldLineHeight },
        ]}
      />
    </FormField>
  );
}

const styles = StyleSheet.create({
  input: {
    paddingVertical: SPACING.smMid,
  },
});
