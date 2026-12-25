import { render, screen } from '@testing-library/react';
import App from './App';

// No network in tests: Firebase reports a logged-out visitor.
jest.mock('./lib/firebase', () => ({
  ADMIN_EMAIL: 'admin@example.test',
  observeAuthState: (onChange) => {
    onChange(null);
    return () => {};
  },
  buildStudentSession: () => null,
  isAdminEmail: () => false,
  canViewQuestionReports: () => false,
}));
jest.mock('firebase/firestore', () => ({}));
jest.mock('firebase/auth', () => ({}));

test('a logged-out visitor can log in', async () => {
  render(<App />);
  expect(await screen.findByLabelText(/email/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^log in$/i })).toBeInTheDocument();
});
