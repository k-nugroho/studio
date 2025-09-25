import {genkit, isConfigured} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

function initializeGenkit() {
  if (isConfigured()) {
    return genkit();
  }
  return genkit({
    plugins: [googleAI()],
    model: 'googleai/gemini-2.5-flash',
  });
}

export const ai = initializeGenkit();
