import React from 'react';
import { Card, CardContent, Typography, Grid } from '@material-ui/core';
import CountUp from 'react-countup';
import cx from 'classnames';

import styles from './Cards.module.css';

const cards = [
  { key: 'totalCases', title: 'Reported cases', description: 'Cumulative confirmed cases reported to WHO.', style: styles.infected },
  { key: 'weeklyCases', title: 'Cases this week', description: 'New cases reported in the latest week.', style: styles.recovered },
  { key: 'totalDeaths', title: 'Reported deaths', description: 'Cumulative deaths reported to WHO.', style: styles.deaths },
];

function Cards({ data }) {
  return (
    <div className={styles.container}>
      <Grid container spacing={3} justify="center">
        {cards.map(({ key, title, description, style }) => {
          const observation = data[key];
          return (
            <Grid key={key} item xs={12} md={3} component={Card} className={cx(styles.card, style)}>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>{title}</Typography>
                <Typography variant="h5" component="h2">
                  {observation && observation.value !== null
                    ? <CountUp start={0} end={observation.value} duration={2.75} separator="," />
                    : 'Not reported'}
                </Typography>
                {observation && (
                <Typography color="textSecondary">Week ending {observation.date}</Typography>
                )}
                <Typography variant="body2" component="p">{description}</Typography>
              </CardContent>
            </Grid>
          );
        })}
      </Grid>
    </div>
  );
}

export default Cards;
