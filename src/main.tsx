import {createRoot} from 'react-dom/client';
import {Capacitor, SystemBars, SystemBarType} from '@capacitor/core';
import App from './App.tsx';
import './index.css';

if (Capacitor.isNativePlatform()) {
  SystemBars.hide({bar: SystemBarType.NavigationBar}).catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
