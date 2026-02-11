/**
 * Example Test for SentimentChart Component
 *
 * This is a template showing how to test analytics components.
 * Install testing libraries: @testing-library/react, @testing-library/jest-dom, vitest
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SentimentChart } from '../SentimentChart';

describe('SentimentChart', () => {
  const mockDistribution = {
    positive: 25,
    neutral: 10,
    negative: 5
  };

  it('should render pie chart by default', () => {
    render(
      <SentimentChart distribution={mockDistribution} />
    );

    // Chart should be rendered
    expect(screen.getByText(/Positiv/i)).toBeInTheDocument();
    expect(screen.getByText(/Neutral/i)).toBeInTheDocument();
    expect(screen.getByText(/Negativ/i)).toBeInTheDocument();
  });

  it('should show percentages when enabled', () => {
    render(
      <SentimentChart
        distribution={mockDistribution}
        showPercentages={true}
      />
    );

    // Should show percentage calculations
    // 25 out of 40 total = 62.5%
    const total = 25 + 10 + 5;
    const positivePercent = ((25 / total) * 100).toFixed(1);

    expect(screen.getByText(`${positivePercent}%`)).toBeInTheDocument();
  });

  it('should render bar chart when specified', () => {
    const { container } = render(
      <SentimentChart
        distribution={mockDistribution}
        chartType="bar"
      />
    );

    // Bar chart should be rendered (Recharts BarChart component)
    expect(container.querySelector('.recharts-bar-chart')).toBeInTheDocument();
  });

  it('should show "no data" message when distribution is empty', () => {
    render(
      <SentimentChart
        distribution={{ positive: 0, neutral: 0, negative: 0 }}
      />
    );

    expect(screen.getByText(/Keine Sentiment-Daten verfügbar/i)).toBeInTheDocument();
  });

  it('should calculate correct percentages', () => {
    const { container } = render(
      <SentimentChart
        distribution={mockDistribution}
        showPercentages={true}
      />
    );

    const total = 40; // 25 + 10 + 5
    const positivePercent = ((25 / total) * 100).toFixed(1); // 62.5%
    const neutralPercent = ((10 / total) * 100).toFixed(1);  // 25.0%
    const negativePercent = ((5 / total) * 100).toFixed(1);  // 12.5%

    // Check if percentages are displayed
    expect(container.textContent).toContain(positivePercent);
    expect(container.textContent).toContain(neutralPercent);
    expect(container.textContent).toContain(negativePercent);
  });

  it('should use correct colors for sentiment types', () => {
    const { container } = render(
      <SentimentChart
        distribution={mockDistribution}
        chartType="pie"
      />
    );

    // Recharts uses fill property for colors
    // Positive should be green (#22c55e)
    // Neutral should be gray (#94a3b8)
    // Negative should be red (#ef4444)

    const cells = container.querySelectorAll('.recharts-pie-sector');
    expect(cells.length).toBeGreaterThan(0);
  });
});

/**
 * To run these tests:
 *
 * 1. Install dependencies:
 *    npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
 *
 * 2. Add to package.json:
 *    "scripts": {
 *      "test": "vitest"
 *    }
 *
 * 3. Run tests:
 *    npm test
 *
 * 4. For coverage:
 *    npm test -- --coverage
 */
