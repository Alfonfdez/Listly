import type { LanguageId } from '../../constants/languages';
import { renderFlag } from './flagRenderers';

interface Props {
  code: LanguageId;
  size?: number;
}

export default function FlagIcon({ code, size = 16 }: Props) {
  return renderFlag(code, size);
}
