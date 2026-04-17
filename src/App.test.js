import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./components/ui/horizon-hero-section', () => function MockHorizonHeroSection() {
  return <main>Cosmos</main>;
});

test('renders the dashboard shell', () => {
  render(<App />);
  expect(screen.getByText(/cosmos/i)).toBeInTheDocument();
});
