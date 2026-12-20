import { LegalPage } from '@/features/legal/LegalPage';
import { TERMS } from '@/features/legal/documents';

export default function Terms() {
  return <LegalPage doc={TERMS} />;
}
