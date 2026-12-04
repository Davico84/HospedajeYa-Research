import { Component, type ReactNode } from 'react';

/** Evita la pantalla en blanco ante un error inesperado. Los datos guardados no se ven afectados. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-xl p-6">
        <h1 className="mb-3 text-2xl font-bold">Ocurrió un error</h1>
        <p className="mb-2">Las entrevistas guardadas siguen seguras en la tablet.</p>
        <p className="mb-4 text-sm break-words text-muted">{this.state.error.message}</p>
        <button
          type="button"
          onClick={() => {
            location.hash = '/';
            location.reload();
          }}
          className="min-h-12 rounded-xl border-2 border-brand-700 bg-brand-700 px-5 font-semibold text-white"
        >
          Volver al inicio
        </button>
      </div>
    );
  }
}
