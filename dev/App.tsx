import { BrowserRouter } from 'react-router-dom';
import { AppRouter } from '../src/routes/AppRouter';

/**
 * Dev harness — wraps AppRouter in a BrowserRouter
 * (production uses MemoryRouter inside the NexusOS shell).
 */
export default function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}
