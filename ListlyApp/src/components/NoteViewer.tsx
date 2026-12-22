import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import FullscreenViewer from './FullscreenViewer';
import { CARD_BORDER_RADIUS } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

const NOTE_BODY_LINE_HEIGHT = 22;

interface Props {
  note: string;
  visible: boolean;
  onClose: () => void;
}

export default function NoteViewer({ note, visible, onClose }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <FullscreenViewer visible={visible} onClose={onClose}>
      <View style={[styles.card, { backgroundColor: c.surface }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={{ color: c.text, fontSize: fs(TYPE_SCALE.control), lineHeight: fs(NOTE_BODY_LINE_HEIGHT) }}>{note}</Text>
        </ScrollView>
      </View>
    </FullscreenViewer>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '88%',
    maxHeight: '75%',
    borderRadius: CARD_BORDER_RADIUS,
    overflow: 'hidden',
  },
  scrollContent: {
    padding: SPACING.xl,
  },
});
