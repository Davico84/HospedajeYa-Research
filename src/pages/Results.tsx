import { BarChart3 } from 'lucide-react';
import { EmptyState, PageTitle } from '../components/ui';

export function Results() {
  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Resultados</PageTitle>
      <EmptyState icon={BarChart3} title="Sin datos todavía">
        Aquí aparecerán las estadísticas y las respuestas abiertas cuando haya entrevistas completas.
      </EmptyState>
    </div>
  );
}
