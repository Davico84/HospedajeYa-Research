import { Layout } from './components/Layout';
import { ToastProvider } from './components/Toast';
import { Card, LinkButton } from './components/ui';
import { paths, useHashRoute } from './hooks/useHashRoute';
import { Backup } from './pages/Backup';
import { EstablishmentDetail } from './pages/EstablishmentDetail';
import { EstablishmentForm } from './pages/EstablishmentForm';
import { Establishments } from './pages/Establishments';
import { Home } from './pages/Home';
import { InterviewDetail } from './pages/InterviewDetail';
import { InterviewForm } from './pages/InterviewForm';
import { InterviewNew } from './pages/InterviewNew';
import { Interviews } from './pages/Interviews';
import { ObservationForm } from './pages/ObservationForm';
import { Results } from './pages/Results';
import { VisitForm } from './pages/VisitForm';

export default function App() {
  const route = useHashRoute();

  let page;
  switch (route.name) {
    case 'home':
      page = <Home />;
      break;
    case 'establishments':
      page = <Establishments />;
      break;
    case 'establishmentNew':
      page = <EstablishmentForm key="new" />;
      break;
    case 'establishmentEdit':
      page = <EstablishmentForm key={`edit-${route.id}`} id={route.id} />;
      break;
    case 'establishmentDetail':
      page = <EstablishmentDetail id={route.id} />;
      break;
    case 'interviews':
      page = <Interviews />;
      break;
    case 'interviewNew':
      page = <InterviewNew key={route.establishmentId ?? 'new'} establishmentId={route.establishmentId} />;
      break;
    case 'interviewEdit':
      page = <InterviewForm key={route.id} id={route.id} />;
      break;
    case 'interviewDetail':
      page = <InterviewDetail id={route.id} />;
      break;
    case 'observationNew':
      page = <ObservationForm key={`new-${route.establishmentId}`} establishmentId={route.establishmentId} />;
      break;
    case 'observationEdit':
      page = <ObservationForm key={route.id} id={route.id} />;
      break;
    case 'visitNew':
      page = <VisitForm key={`new-${route.establishmentId}`} establishmentId={route.establishmentId} />;
      break;
    case 'visitEdit':
      page = <VisitForm key={route.id} id={route.id} />;
      break;
    case 'results':
      page = <Results />;
      break;
    case 'backup':
      page = <Backup />;
      break;
    default:
      page = (
        <Card>
          <p className="mb-4 text-lg font-semibold">Página no encontrada.</p>
          <LinkButton href={paths.home}>Ir al inicio</LinkButton>
        </Card>
      );
  }

  return (
    <ToastProvider>
      <Layout route={route}>{page}</Layout>
    </ToastProvider>
  );
}
