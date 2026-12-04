import { Hotel } from 'lucide-react';
import { EmptyState, PageTitle } from '../components/ui';

export function Establishments() {
  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Establecimientos</PageTitle>
      <EmptyState icon={Hotel} title="Aún no hay establecimientos">
        El registro de establecimientos (ficha de reconocimiento) llega en el próximo incremento.
      </EmptyState>
    </div>
  );
}
