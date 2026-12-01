import 'server-only';
import { unstable_cache, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
const TAG = 'museum-visitor-passcodes-v1';
// Only consumed inside the server-side login handler; never returned as a list.
// Cache the lookup table once so repeated unknown codes cannot keep Neon awake.
export const visitorPasscodes = unstable_cache(() => prisma.passcode.findMany(), [TAG], { tags: [TAG], revalidate: 86400 });
export function invalidateVisitorPasscodes() { revalidateTag(TAG, { expire: 0 }); }
