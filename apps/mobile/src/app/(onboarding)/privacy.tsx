import { LegalPage } from '@/features/legal/LegalPage';
import { PRIVACY } from '@/features/legal/documents';

export default function Privacy() {
  return <LegalPage doc={PRIVACY} />;
}
