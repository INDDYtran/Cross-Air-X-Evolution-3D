import { createRoot } from 'react-dom/client';
import '@fontsource/orbitron/500.css';
import '@fontsource/orbitron/700.css';
import '@fontsource/orbitron/900.css';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root-Element wurde nicht gefunden.');

createRoot(rootElement).render(<App />);
