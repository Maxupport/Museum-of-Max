import { vi } from 'vitest';
// Route unit tests run outside Next's request/cache context. Cache semantics have
// a separate stateful contract test in public-content-cache.test.ts.
vi.mock('next/cache', () => ({ unstable_cache: (load: (...args: unknown[]) => unknown) => load, revalidateTag: vi.fn() }));
