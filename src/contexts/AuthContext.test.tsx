import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { auth } from '@/lib/firebase';

// Mock Firebase auth
jest.mock('@/lib/firebase', () => ({
  auth: {
    onAuthStateChanged: jest.fn(),
  },
}));

// Test component to access auth context
const TestComponent = () => {
  const { currentUser, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return (
    <div>
      <div data-testid="user-status">
        {currentUser ? 'Logged In' : 'Logged Out'}
      </div>
      {currentUser && (
        <div data-testid="user-email">
          {currentUser.email}
        </div>
      )}
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('provides loading state initially', () => {
    (auth.onAuthStateChanged as jest.Mock).mockImplementation((callback) => {
      // Don't call callback immediately to simulate loading state
      return jest.fn(); // unsubscribe function
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('provides logged out state when no user', async () => {
    (auth.onAuthStateChanged as jest.Mock).mockImplementation((callback) => {
      callback(null); // No user
      return jest.fn(); // unsubscribe function
    });

    await act(async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
    });

    expect(screen.getByTestId('user-status')).toHaveTextContent('Logged Out');
  });

  it('provides user data when user is logged in', async () => {
    const mockUser = {
      uid: '123',
      email: 'test@example.com',
      displayName: 'Test User',
      photoURL: null,
      emailVerified: true,
    };

    (auth.onAuthStateChanged as jest.Mock).mockImplementation((callback) => {
      callback(mockUser);
      return jest.fn(); // unsubscribe function
    });

    await act(async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
    });

    expect(screen.getByTestId('user-status')).toHaveTextContent('Logged In');
    expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com');
  });
});