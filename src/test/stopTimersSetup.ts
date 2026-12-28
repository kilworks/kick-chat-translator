import { afterAll } from 'vitest';
import { trackTimers } from './trackTimers';

// A timer still pending at the end of a test file fired after its page was gone, and failed
// a run whose tests had all passed ("document is not defined").
const stop = trackTimers();
afterAll(stop);
