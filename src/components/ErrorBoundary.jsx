import { Component } from 'react';

/** Keeps the page usable when the 3D card fails (no WebGL, blocked asset, driver error). */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn('No se pudo mostrar la tarjeta 3D:', error?.message);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
