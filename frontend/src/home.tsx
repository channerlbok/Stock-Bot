import { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import styles from './main.module.css';

export default function Home(): ReactElement {
  return (
    <>
      <CompanyAdvert />
      <CompanyPricing />
    </>
  );
}

function CompanyAdvert(): ReactElement {
  return (
    <section className={styles.hero}>
      <span className={styles.eyebrow}>Research. Compare. Track.</span>
      <h1>A clearer view of your stocks.</h1>
      <p>Explore historical prices, understand the numbers, and keep the stocks you follow together in StockPile.</p>
      <Link to="/login" className={styles.primaryLink}>Get started →</Link>
    </section>
  );
}

function CompanyPricing(): ReactElement {
  return (
    <section className={styles.featureGrid} aria-label="StockPile features">
      <article className={styles.card}>
        <h2>Explore the history</h2>
        <p>Search by symbol and see monthly closing prices on an interactive chart.</p>
      </article>
      <article className={styles.card}>
        <h2>Understand the numbers</h2>
        <p>Review price changes, average closing prices, highs, lows, and maximum drawdown.</p>
      </article>
      <article className={styles.card}>
        <h2>Compare your stocks</h2>
        <p>Add symbols to My Portfolio and compare their price history in one place.</p>
      </article>
    </section>
  );
}
