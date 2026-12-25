import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FullTestLockProvider, useFullTestLock } from '../../context/FullTestLockContext';
import { AppShell } from '../AppShell';

jest.mock('../../lib/firebase', () => ({ auth: {} }));
jest.mock('../../context/UserProfileContext', () => ({ useUserProfile: () => ({ publicProfile: null }) }));

let mounts = 0;
let start;

/** Stands in for the test page: locks while a test runs, unlocks when it goes away. */
function FakeTest() {
  const { setLocked } = useFullTestLock();
  const [running, setRunning] = React.useState(false);
  start = () => setRunning(true);
  React.useEffect(() => {
    mounts += 1;
  }, []);
  React.useEffect(() => {
    setLocked(running);
    return () => setLocked(false);
  }, [running, setLocked]);
  return <p>{running ? 'Question 1' : 'Before you start'}</p>;
}

test('starting a test hides the site header without restarting the test', () => {
  render(
    <MemoryRouter>
      <FullTestLockProvider>
        <AppShell studentFirstName="Maya">
          <FakeTest />
        </AppShell>
      </FullTestLockProvider>
    </MemoryRouter>
  );
  expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  act(() => start());
  expect(screen.getByText('Question 1')).toBeInTheDocument();
  expect(mounts).toBe(1);
  expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
});
