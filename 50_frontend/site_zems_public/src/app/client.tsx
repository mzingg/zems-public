import '@zems/react-components/stylesheet';
import './globals.css';
import {enhance} from '@zems/react-components/enhance';
import {createRoot} from 'react-dom/client';
import {Stepper} from '@/app/stepper';
import type {Journey} from '@/docs-source/blocks';

function mountJourneySteppers() {
  for (const ladder of document.querySelectorAll<HTMLOListElement>('ol.journey[data-journey]')) {
    const journey = JSON.parse(ladder.dataset.journey!) as Journey;
    const mount = document.createElement('div');
    ladder.replaceWith(mount);
    createRoot(mount).render(<Stepper journey={journey} />);
  }
}

function renderMermaidDiagrams() {
  if (!document.querySelector('pre.mermaid')) return;
  // Imported on demand so a page without a diagram never downloads mermaid.
  import('mermaid')
    .then(async ({default: mermaid}) => {
      const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      mermaid.initialize({startOnLoad: false, theme: dark ? 'dark' : 'default'});
      await mermaid.run();
    })
    .catch((error: unknown) => console.error('Mermaid diagrams failed to render', error));
}

mountJourneySteppers();
enhance();
renderMermaidDiagrams();
