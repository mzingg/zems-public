import {hydrateRoot} from 'react-dom/client';
import '../src/styles/stylesheet.ts';
import {Preview} from './preview.tsx';
import './preview.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
hydrateRoot(root, <Preview />);
