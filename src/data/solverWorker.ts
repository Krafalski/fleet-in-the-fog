// Training's helpers think here, off the main thread, so the review never stalls (data/solver.ts sends the asks).
import { answer, type SolverAsk } from './solver';

self.onmessage = (event: MessageEvent<{ id: number; want: 'guess' | 'field'; ask: SolverAsk }>) => {
  self.postMessage({ id: event.data.id, result: answer(event.data.want, event.data.ask) });
};
