import { Component } from 'react';

/** Captura falhas da cena 3D e mantém o resto do jogo utilizável. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Falha na cena 3D:', error, info);
  }

  render() {
    const { hasError } = this.state;

    if (hasError) {
      return (
        <div className="scene-fallback pointer-events-auto absolute inset-0 grid place-items-center bg-base p-6">
          <div
            role="alert"
            className="max-w-sm rounded-panel bg-surface p-6 text-center shadow-panel ring-1 ring-line"
          >
            <p className="text-sm font-semibold text-ink">
              Não foi possível carregar a oficina 3D
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              Algo falhou na cena. Seus dados salvos estão seguros.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 h-9 rounded-control bg-brand px-4 text-xs font-semibold text-white transition-colors duration-150 ease-out-ui hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              Recarregar jogo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
