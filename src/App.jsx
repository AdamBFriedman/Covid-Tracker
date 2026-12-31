import React, { useEffect, useState } from 'react';

import { Cards, CountryPicker, Chart } from './components';
import { fetchReport } from './api';
import styles from './App.module.css';
import image from './images/image.png';

function App() {
  const [country, setCountry] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(false);
    setReport(null);

    fetchReport(country, controller.signal).then((data) => {
      if (active) setReport(data);
    }).catch(() => {
      if (active) {
        setError(true);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [country, retry]);

  return (
    <main className={styles.container}>
      <img className={styles.image} src={image} alt="COVID-19" />
      <h1>COVID-19 reported data</h1>
      <p className={styles.note}>
        WHO data is updated weekly. Reporting and testing vary by country, so
        reported cases do not represent all infections.
        {' '}<a href="https://data.who.int/dashboards/covid19/data">About the data</a>
      </p>
      <CountryPicker country={country} handleCountryChange={setCountry} />
      {loading && <p role="status">Loading WHO data...</p>}
      {error && (
        <div role="alert">
          <p>Unable to load WHO data. Please try again.</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button>
        </div>
      )}
      {report && (
        <>
          <Cards data={report} />
          <Chart data={report.weeks} />
        </>
      )}
    </main>
  );
}

export default App;
