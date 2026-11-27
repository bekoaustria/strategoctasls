import { handleApi } from './_shared.js';
export const onRequest = ({ request, env }) => handleApi(request, env, '/api/plan');
