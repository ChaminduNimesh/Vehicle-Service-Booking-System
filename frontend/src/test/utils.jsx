import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';

/** Renders UI inside every provider the real app uses. */
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider><ToastProvider><AuthProvider>{ui}</AuthProvider></ToastProvider></ThemeProvider>
    </MemoryRouter>,
  );
}

export const loginAsAdmin = () => localStorage.setItem('vsb_auth', JSON.stringify({ token: 'test-token', user: { username: 'admin', role: 'Admin' } }));
