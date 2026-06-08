//
// index.js — Application entry point
//
// Mounts the React app into the DOM. StrictMode is enabled to surface potential
// issues during development (double-renders, deprecated API usage) without
// affecting the production build.

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
