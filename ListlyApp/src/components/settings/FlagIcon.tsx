import { Text } from 'react-native';
import { LANGUAGES, type LanguageId } from '../../constants/languages';
import { BasqueFlag, GalicianFlag, SenyeraFlag } from './flagShapes';

interface Props {
  code: LanguageId;
  size?: number;
}

const FLAG_EMOJI: Partial<Record<LanguageId, string>> = {
  [LANGUAGES.en]: '\u{1F1EC}\u{1F1E7}',
  [LANGUAGES.es]: '\u{1F1EA}\u{1F1F8}',
  [LANGUAGES.fr]: '\u{1F1EB}\u{1F1F7}',
  [LANGUAGES.de]: '\u{1F1E9}\u{1F1EA}',
  [LANGUAGES.pt]: '\u{1F1F5}\u{1F1F9}',
  [LANGUAGES.it]: '\u{1F1EE}\u{1F1F9}',
};

export default function FlagIcon({ code, size = 16 }: Props) {
  if (code === LANGUAGES.ca) return <SenyeraFlag size={size} />;
  if (code === LANGUAGES.gl) return <GalicianFlag size={size} />;
  if (code === LANGUAGES.eu) return <BasqueFlag size={size} />;
  return <Text style={{ fontSize: size }}>{FLAG_EMOJI[code] ?? ''}</Text>;
}
