import axios from 'axios';

const API_URL = 'https://xmart-api-public.who.int/DATA_';

const indicators = {
  COVID_CASES_CONFIRMED_CUMULATIVE: 'totalCases',
  COVID_CASES_CONFIRMED_NEW_LAST_7DAYS: 'weeklyCases',
  COVID_DEATHS_CUMULATIVE: 'totalDeaths',
  COVID_DEATHS_NEW_LAST_7DAYS: 'weeklyDeaths',
};

const getRows = async (path, params, signal) => {
  const { data } = await axios.get(`${API_URL}/${path}`, { params, signal });

  if (!data || !Array.isArray(data.value) || data['@odata.nextLink']) {
    throw new Error('WHO returned an incomplete or invalid data response.');
  }

  return data.value;
};

export const fetchCountries = async (signal) => {
  const rows = await getRows('REF_COUNTRY', {
    $select: 'CODE_ISO_NUMERIC,NAME_SHORT_EN',
  }, signal);

  const countries = rows
    .filter(({ CODE_ISO_NUMERIC: code, NAME_SHORT_EN: name }) => (
      Number.isInteger(code) && code >= 0 && code <= 999 && typeof name === 'string' && name.trim()
    ))
    .map(({ CODE_ISO_NUMERIC: code, NAME_SHORT_EN: name }) => ({
      code: String(code).padStart(3, '0'),
      name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (!countries.length) {
    throw new Error('WHO returned no country data.');
  }

  return countries;
};

export const fetchReport = async (country, signal) => {
  if (country && !/^\d{3}$/.test(country)) {
    throw new Error('Invalid country identifier.');
  }

  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 400);
  const indicatorFilter = Object.keys(indicators)
    .map((indicator) => `IND_CODE eq '${indicator}'`)
    .join(' or ');
  const geography = country ? 'COUNTRY' : 'GLOBAL';
  const code = country || '001';
  const rows = await getRows('RELAY_COVID', {
    $filter: `DIM_GEO_CODE_TYPE eq '${geography}' and DIM_GEO_CODE_M49 eq '${code}' and DIM_1_CODE eq null and DIM_TIME ge '${since.toISOString().slice(0, 10)}' and (${indicatorFilter})`,
    $select: 'IND_CODE,DIM_TIME,DIM_TIME_TYPE,VALUE_NUMERIC',
    $orderby: 'DIM_TIME desc',
  }, signal);

  const report = {};
  const weeks = new Map();

  rows.forEach(({ IND_CODE: indicator, DIM_TIME: date, DIM_TIME_TYPE: timeType, VALUE_NUMERIC: value }) => {
    const key = indicators[indicator];
    const expectedType = key && (key.startsWith('total') ? 'EPI_WEEK' : 'WEEK');
    if (!key || timeType !== expectedType) return;
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || (value !== null && (typeof value !== 'number' || !Number.isFinite(value)))) {
      throw new Error('WHO returned an invalid observation.');
    }

    if (!report[key] || date > report[key].date) {
      report[key] = { date, value };
    }
    if (key === 'weeklyCases' || key === 'weeklyDeaths') {
      if (!weeks.has(date)) weeks.set(date, { date, weeklyCases: null, weeklyDeaths: null });
      weeks.get(date)[key] = value;
    }
  });

  if (!Object.keys(report).length) {
    throw new Error('WHO returned no recent observations for this location.');
  }

  report.weeks = Array.from(weeks.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-52);
  return report;
};
