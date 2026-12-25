import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthForm } from '../AuthForm';
import { signInWithGoogle, signUpWithEmail } from '../../lib/firebase';

jest.mock('../../lib/firebase', () => ({
  ADMIN_EMAIL: 'admin@example.test',
  signInWithEmail: jest.fn(),
  signInWithGoogle: jest.fn(),
  signUpWithEmail: jest.fn(),
}));

const onAuthenticated = jest.fn();
const open = (initialMode) =>
  render(
    <MemoryRouter>
      <AuthForm initialMode={initialMode} onAuthenticated={onAuthenticated} />
    </MemoryRouter>
  );
const age = () => screen.getByRole('checkbox', { name: /13 or older/i });
const google = () => fireEvent.click(screen.getByRole('button', { name: /google/i }));
const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => jest.resetAllMocks());

test('no account is made until the student says they are 13 or older', async () => {
  signUpWithEmail.mockResolvedValue({ uid: 'u1' });
  open('signup');
  fill(/first name/i, 'Ana');
  fill(/last name/i, 'Diaz');
  fill(/email/i, 'ana@example.test');
  fill(/password/i, 'password1');
  fireEvent.click(screen.getByRole('button', { name: /create account/i }));
  google();
  expect(signUpWithEmail).not.toHaveBeenCalled();
  expect(signInWithGoogle).not.toHaveBeenCalled();
  expect(age()).toBeInvalid();

  fireEvent.click(age());
  fireEvent.click(screen.getByRole('button', { name: /create account/i }));
  await waitFor(() => expect(onAuthenticated).toHaveBeenCalledWith({ uid: 'u1' }));
});

test('signing up with Google passes the age check along', async () => {
  signInWithGoogle.mockResolvedValue({ uid: 'u2' });
  open('signup');
  fireEvent.click(age());
  google();
  await waitFor(() => expect(onAuthenticated).toHaveBeenCalledWith({ uid: 'u2' }));
  expect(signInWithGoogle).toHaveBeenCalledWith({ ageConfirmed: true });
});

test('someone new who uses Google on the log in form is sent to sign-up for the age check', async () => {
  signInWithGoogle.mockRejectedValue(Object.assign(new Error(), { code: 'app/age-check' }));
  open('login');
  google();
  expect(await screen.findByText(/no account yet/i)).toBeInTheDocument();
  expect(age()).toBeInTheDocument();
  expect(signInWithGoogle).toHaveBeenCalledWith({ ageConfirmed: false });
  expect(onAuthenticated).not.toHaveBeenCalled();
});
