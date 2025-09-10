import axios from 'axios';

import { envs } from '@/envs';

export const c2dApi = axios.create({
  baseURL: envs.NEXT_PUBLIC_CHAT2DESK_API_URL,
});
