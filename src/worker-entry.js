import worker from './worker-v2.js';
import { motoratlas } from './motoratlas.js';

// MotorAtlas has its own strictly scoped read-only route; existing traffic is unchanged.
export default {
  ...worker,
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname.startsWith('/api/motoratlas/')) return motoratlas(request, env);
    return worker.fetch(request, env, ctx);
  }
};
