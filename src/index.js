import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/mona-sans/standard.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/brygada-1918/wght.css';
import '@fontsource-variable/brygada-1918/wght-italic.css';
import './index.css';
import { applyFontLabPrefsToDocument, readFontLabPrefs } from './fontLab/fontLabPrefs';
import App from './App';
import reportWebVitals from './reportWebVitals';

applyFontLabPrefsToDocument(readFontLabPrefs());

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
