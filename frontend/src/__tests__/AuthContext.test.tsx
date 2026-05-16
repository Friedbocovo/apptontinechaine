import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { MemoryRouter } from 'react-router-dom';

// Mock api
jest.mock('../services/api', () => ({
  default: {
    get: jest.fn(),
    post: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
}));

import api from '../services/api';
const mockApi = api as jest.Mocked<typeof api>;

const TestComponent: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading</div>;
  return <div>{user ? 'Logged in: ' + user.prenom : 'Not logged in'}</div>;
};

describe('AuthContext', () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.clearAllMocks();
  });

  it('shows not logged in when no token', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeDefined();
    });
  });

  it('login sets user', async () => {
    const mockUser = { id: '1', prenom: 'Jean', nom: 'Dupont', role: 'membre', kyc: { statut: 'valide' }, blacklist: { estBlackliste: false } };
    (mockApi.post as jest.Mock).mockResolvedValue({
      data: { accessToken: 'token123', refreshToken: 'refresh123', user: mockUser }
    });

    const LoginTest: React.FC = () => {
      const { login, user } = useAuth();
      return (
        <div>
          <button onClick={() => login('+229123', '123456')}>Login</button>
          {user && <span>Welcome {user.prenom}</span>}
        </div>
      );
    };

    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginTest />
        </AuthProvider>
      </MemoryRouter>
    );

    await act(async () => {
      screen.getByRole('button').click();
    });

    await waitFor(() => {
      expect(sessionStorage.getItem('accessToken')).toBe('token123');
    });
  });
});
