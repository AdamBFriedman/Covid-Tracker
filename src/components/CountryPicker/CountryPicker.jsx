import React, { useState, useEffect } from 'react';
import { NativeSelect, FormControl } from '@material-ui/core';

import { fetchCountries } from '../../api';
import styles from './CountryPicker.module.css';

function CountryPicker({ country, handleCountryChange }) {
  const [countries, setCountries] = useState([]);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setError(false);
    fetchCountries(controller.signal).then((items) => {
      if (active) setCountries(items);
    }).catch(() => {
      if (active) {
        setError(true);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [retry]);

  return (
    <FormControl className={styles.formControl}>
      <NativeSelect
        value={country}
        onChange={(event) => handleCountryChange(event.target.value)}
        inputProps={{ 'aria-label': 'Country or territory' }}
      >
        <option value="">Global</option>
        {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
      </NativeSelect>
      {error && (
        <div role="alert">
          <p>Unable to load countries.</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button>
        </div>
      )}
    </FormControl>
  );
}

export default CountryPicker;
