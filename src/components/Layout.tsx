import type { ReactNode } from 'react';
import { BarChart3, ClipboardList, DatabaseBackup, Home, Hotel, WifiOff } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { paths, type Route } from '../hooks/useHashRoute';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { UpdatePrompt } from './UpdatePrompt';

// Máximo 5 destinos en la barra inferior; texto siempre visible además del ícono.
const NAV: { href: string; label: string; icon: LucideIcon; match: Route['name'][] }[] = [
  { href: paths.home, label: 'Inicio', icon: Home, match: ['home'] },
  { href: paths.establishments, label: 'Locales', icon: Hotel, match: ['establishments', 'establishmentNew', 'establishmentDetail', 'establishmentEdit', 'observationNew', 'observationEdit', 'visitNew', 'visitEdit'] },
  { href: paths.interviews, label: 'Entrevistas', icon: ClipboardList, match: ['interviews', 'interviewNew', 'interviewDetail', 'interviewEdit'] },
  { href: paths.results, label: 'Resultados', icon: BarChart3, match: ['results'] },
  { href: paths.backup, label: 'Respaldo', icon: DatabaseBackup, match: ['backup'] },
];

export function Layout({ route, children }: { route: Route; children: ReactNode }) {
  const online = useOnlineStatus();
  return (
    <div className="flex min-h-dvh flex-col">
      <UpdatePrompt />
      <header className="bg-brand-700 pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href={`#${paths.home}`} className="text-lg font-bold whitespace-nowrap no-underline sm:text-xl">
            HospedaYa <span className="font-normal">Research</span>
          </a>
          {!online && (
            <span className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-brand-700">
              <WifiOff aria-hidden className="size-4" /> Sin conexión
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-32 sm:px-6 sm:pt-6">{children}</main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-white pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-4xl grid-cols-5">
          {NAV.map(({ href, label, icon: Icon, match }) => {
            const active = match.includes(route.name);
            return (
              <li key={href}>
                <a
                  href={`#${href}`}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-xs font-semibold no-underline sm:text-sm
                    transition-colors duration-150 motion-reduce:transition-none
                    ${active ? 'bg-brand-700 text-white' : 'text-ink hover:bg-brand-50 active:bg-brand-100'}`}
                >
                  <Icon aria-hidden className="size-6" strokeWidth={2.25} />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
