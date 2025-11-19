// src/components/ScrollToTop.jsx

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // "pathname" es la URL (ej. "/", "/solicitar-cita")
    // Este código se ejecuta CADA VEZ que el "pathname" cambia
    window.scrollTo(0, 0);
  }, [pathname]);

  return null; // Este componente no dibuja nada, solo ejecuta la lógica
}