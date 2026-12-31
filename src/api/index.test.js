import axios from 'axios';
import { afterEach, expect, test, vi } from 'vitest';
import { fetchCountries, fetchReport } from './index';

vi.mock('axios');

afterEach(() => vi.clearAllMocks());

test('maps WHO observations without treating missing reports as zero', async () => {
  axios.get.mockResolvedValue({
    data: {
      value: [
        { IND_CODE: 'COVID_CASES_CONFIRMED_NEW_LAST_7DAYS', DIM_TIME: '2026-12-06', DIM_TIME_TYPE: 'WEEK', VALUE_NUMERIC: 25 },
        { IND_CODE: 'COVID_DEATHS_CUMULATIVE', DIM_TIME: '2026-12-13', DIM_TIME_TYPE: 'EPI_WEEK', VALUE_NUMERIC: 12 },
        { IND_CODE: 'COVID_CASES_CONFIRMED_NEW_LAST_7DAYS', DIM_TIME: '2026-12-13', DIM_TIME_TYPE: 'WEEK', VALUE_NUMERIC: null },
        { IND_CODE: 'COVID_DEATHS_NEW_LAST_7DAYS', DIM_TIME: '2026-12-13', DIM_TIME_TYPE: 'WEEK', VALUE_NUMERIC: 0 },
        { IND_CODE: 'COVID_CASES_CONFIRMED_CUMULATIVE', DIM_TIME: '2026-12-13', DIM_TIME_TYPE: 'EPI_WEEK', VALUE_NUMERIC: 100 },
      ],
    },
  });

  const report = await fetchReport('840');
  expect(report.totalCases).toEqual({ date: '2026-12-13', value: 100 });
  expect(report.weeklyCases).toEqual({ date: '2026-12-13', value: null });
  expect(report.weeks).toEqual([
    { date: '2026-12-06', weeklyCases: 25, weeklyDeaths: null },
    { date: '2026-12-13', weeklyCases: null, weeklyDeaths: 0 },
  ]);
  expect(axios.get.mock.calls[0][1].params.$filter).toContain("DIM_GEO_CODE_M49 eq '840'");
});

test('uses WHO global data and rejects incomplete responses', async () => {
  axios.get.mockResolvedValue({ data: { value: [], '@odata.nextLink': 'more' } });

  await expect(fetchReport('')).rejects.toThrow('incomplete or invalid');
  expect(axios.get.mock.calls[0][1].params.$filter).toContain("DIM_GEO_CODE_TYPE eq 'GLOBAL'");
  await expect(fetchReport('invalid')).rejects.toThrow('Invalid country');
});

test('formats and sorts WHO country identifiers', async () => {
  axios.get.mockResolvedValue({
    data: {
      value: [
        { CODE_ISO_NUMERIC: 840, NAME_SHORT_EN: 'United States of America' },
        { CODE_ISO_NUMERIC: 4, NAME_SHORT_EN: 'Afghanistan' },
        { CODE_ISO_NUMERIC: null, NAME_SHORT_EN: 'Unknown' },
      ],
    },
  });

  await expect(fetchCountries()).resolves.toEqual([
    { code: '004', name: 'Afghanistan' },
    { code: '840', name: 'United States of America' },
  ]);
});

test('surfaces invalid WHO data and network failures', async () => {
  axios.get.mockResolvedValueOnce({ data: { value: [
    { IND_CODE: 'COVID_DEATHS_CUMULATIVE', DIM_TIME: 'bad-date', DIM_TIME_TYPE: 'EPI_WEEK', VALUE_NUMERIC: 1 },
  ] } });
  await expect(fetchReport('')).rejects.toThrow('invalid observation');

  axios.get.mockRejectedValueOnce(new Error('Network unavailable'));
  await expect(fetchCountries()).rejects.toThrow('Network unavailable');
});
