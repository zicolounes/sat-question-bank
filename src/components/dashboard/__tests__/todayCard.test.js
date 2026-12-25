import { render, screen } from '@testing-library/react';
import { emptyStudentDashboard } from '../../../data/studentDashboardDefaults';
import { TodayCard } from '../HomeSections';

jest.mock('../../../lib/firebase', () => ({}));

const card = (completed) =>
  render(<TodayCard data={{ ...emptyStudentDashboard, dailyProgress: { completed, goal: 15 } }} />);

test('the daily goal never shows more than the goal', () => {
  card(34);
  expect(screen.getByText('Goal met')).toBeInTheDocument();
  expect(screen.getByText('15')).toBeInTheDocument();
  expect(screen.queryByText('34')).not.toBeInTheDocument();
});

test('a goal still in progress shows the real count', () => {
  card(6);
  expect(screen.getByText('6')).toBeInTheDocument();
  expect(screen.queryByText('Goal met')).not.toBeInTheDocument();
});
