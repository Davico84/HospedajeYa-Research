import { ClipboardList } from 'lucide-react';
import { EmptyState, PageTitle } from '../components/ui';

export function Interviews() {
  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Entrevistas</PageTitle>
      <EmptyState icon={ClipboardList} title="Aún no hay entrevistas">
        Las entrevistas se crearán desde cada establecimiento.
      </EmptyState>
    </div>
  );
}
