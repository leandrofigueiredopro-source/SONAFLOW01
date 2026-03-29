import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { NeuralAudioProvider } from './contexts/NeuralAudioContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NeuralAudioProvider>
      <App />
    </NeuralAudioProvider>
  </StrictMode>,
);
