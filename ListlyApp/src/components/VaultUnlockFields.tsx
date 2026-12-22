import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { FIELD_BOX, fieldBorderColor } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import FieldError from './FieldError';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import { SPACING } from '../constants/layout';

const BADGE_SIZE = 72;

interface Props {
  passphrase: string;
  onChangePassphrase: (value: string) => void;
  wrongPassphrase: boolean;
}

/** Lock icon badge, unlock title/hint, passphrase input and error state. */
export default function VaultUnlockFields({
  passphrase,
  onChangePassphrase,
  wrongPassphrase,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <>
      <View style={[styles.badge, { backgroundColor: c.surface }]}>
        <Ionicons name={ICONS.lockFilled} size={ICON_SIZES.hero} color={c.primary} />
      </View>
      <Text style={[textWeightStyles.bold, { color: c.text, fontSize: fs(TYPE_SCALE.heading) }]}>
        {labels.list_unlock_title}
      </Text>
      <Text style={[styles.hint, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label) }]}>
        {labels.list_unlock_hint}
      </Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: c.background,
            borderColor: fieldBorderColor(c, wrongPassphrase),
            color: c.text,
            fontSize: fs(TYPE_SCALE.control),
          },
        ]}
        value={passphrase}
        onChangeText={onChangePassphrase}
        placeholder={labels.vault_passphrase_label}
        placeholderTextColor={c.textSecondary}
        secureTextEntry
        autoCapitalize="none"
        accessibilityLabel={labels.vault_passphrase_label}
      />
      {wrongPassphrase ? (
        <FieldError message={labels.vault_wrong_passphrase} style={textWeightStyles.semibold} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.medium,
  },
  input: {
    alignSelf: 'stretch',
    ...FIELD_BOX,
    marginTop: SPACING.xs,
  },
});
