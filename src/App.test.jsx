import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, wait } from '@testing-library/react';
import App from './App';
import { fetchReport } from './api';

vi.mock('./api', () => ({ fetchReport: vi.fn() }));
vi.mock('./components', () => {
  return {
    Cards: ({ data }) => <p>Cases: {data.totalCases.value}</p>,
    Chart: () => <div>Chart</div>,
    CountryPicker: ({ handleCountryChange }) => (
      <button type="button" onClick={() => handleCountryChange('840')}>United States</button>
    ),
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

test('shows an error and retries a failed report', async () => {
  fetchReport
    .mockRejectedValueOnce(new Error('Unavailable'))
    .mockResolvedValueOnce({ totalCases: { value: 42 }, weeks: [] });

  render(<App />);
  expect(await screen.findByText('Unable to load WHO data. Please try again.')).toBeTruthy();
  fireEvent.click(screen.getByText('Retry'));
  expect(await screen.findByText('Cases: 42')).toBeTruthy();
  expect(fetchReport).toHaveBeenCalledTimes(2);
});

test('does not replace a newly selected country with an older response', async () => {
  let resolveGlobal;
  fetchReport
    .mockImplementationOnce(() => new Promise((resolve) => { resolveGlobal = resolve; }))
    .mockResolvedValueOnce({ totalCases: { value: 840 }, weeks: [] });

  render(<App />);
  fireEvent.click(screen.getByText('United States'));
  expect(await screen.findByText('Cases: 840')).toBeTruthy();
  resolveGlobal({ totalCases: { value: 1 }, weeks: [] });
  await wait(() => expect(screen.queryByText('Cases: 1')).toBeNull());
  expect(screen.getByText('Cases: 840')).toBeTruthy();
});
