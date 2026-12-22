import { Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { TYPE_SCALE } from '../../constants/typography';
import { textStyles } from '../textStyles';
import CheckboxRow from './CheckboxRow';
import { settingsStyles } from './settingsStyles';

interface OptionalFieldsCardProps {
  title: string;
  subtitle: string;
  notes: { label: string; checked: boolean; onToggle: () => void };
  photos: { label: string; checked: boolean; onToggle: () => void };
}

/** Settings card with Notes/Photos visibility checkboxes for an item form group. */
export default function OptionalFieldsCard({ title, subtitle, notes, photos }: OptionalFieldsCardProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
      <Text style={[textStyles.sectionTitle, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
        {title}
      </Text>
      <Text
        style={[textStyles.sectionSubtitle, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label) }]}
      >
        {subtitle}
      </Text>
      <CheckboxRow label={notes.label} checked={notes.checked} onToggle={notes.onToggle} />
      <CheckboxRow label={photos.label} checked={photos.checked} onToggle={photos.onToggle} />
    </View>
  );
}
