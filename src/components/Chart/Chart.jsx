import React from 'react';
import { Line } from 'react-chartjs-2';

import styles from './Chart.module.css';

function Chart({ data }) {
  return (
    <section className={styles.container} aria-label="Weekly COVID-19 reports">
      {data.some(({ weeklyCases, weeklyDeaths }) => weeklyCases !== null || weeklyDeaths !== null) ? (
        <Line
          data={{
            labels: data.map(({ date }) => date),
            datasets: [
              {
                data: data.map(({ weeklyCases }) => weeklyCases),
                label: 'Reported cases',
                borderColor: '#98B4D4',
                backgroundColor: 'rgba(152, 180, 212, 0.2)',
                yAxisID: 'cases',
                spanGaps: false,
              },
              {
                data: data.map(({ weeklyDeaths }) => weeklyDeaths),
                label: 'Reported deaths',
                borderColor: '#DD4124',
                backgroundColor: 'rgba(255, 0, 0, 0.2)',
                yAxisID: 'deaths',
                spanGaps: false,
              },
            ],
          }}
          options={{
            title: { display: true, text: 'Reported cases and deaths by week (up to 52 weeks)' },
            scales: {
              yAxes: [
                { id: 'cases', position: 'left', ticks: { beginAtZero: true }, scaleLabel: { display: true, labelString: 'Cases' } },
                { id: 'deaths', position: 'right', ticks: { beginAtZero: true }, scaleLabel: { display: true, labelString: 'Deaths' }, gridLines: { drawOnChartArea: false } },
              ],
            },
          }}
        />
      ) : <p>No weekly case or death figures were reported for this period.</p>}
    </section>
  );
}

export default Chart;
