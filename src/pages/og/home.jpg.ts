import type { APIRoute } from 'astro';
import { shareScreens } from '../../lib/share-image';

export const GET: APIRoute = () => shareScreens(['ios/01_inbox.png', 'ios/02_multiday.png', 'ios/04_invite.png']);
