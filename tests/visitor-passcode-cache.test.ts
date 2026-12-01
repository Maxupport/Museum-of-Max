import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { generateAdminToken } from '@/lib/auth';
const m = vi.hoisted(() => ({ cache: new Map<string, string>(), rows: [{id:'custom',code:'original',permissions:'["sound"]',note:null,avatarUrl:null}], findMany:vi.fn(), pageview:vi.fn() }));
vi.mock('next/cache', () => ({ unstable_cache: (load: () => Promise<unknown>, keys: string[]) => async () => {
  const key=keys.join(); if(!m.cache.has(key))m.cache.set(key,JSON.stringify(await load())); return JSON.parse(m.cache.get(key)!);
}, revalidateTag: () => m.cache.clear() }));
vi.mock('@/lib/prisma', () => ({ prisma: { passcode: { findMany:m.findMany,
  update: async ({data}: {data:Record<string,unknown>}) => Object.assign(m.rows[0],data),
  delete: async () => {m.rows=[];},
}, pageView:{create:m.pageview} } }));
import { POST } from '@/app/api/auth/visitor/route';
import { PUT, DELETE } from '@/app/api/passcodes/[id]/route';
const context={params:Promise.resolve({id:'custom'})};
function login(passcode:string) {return POST(new NextRequest('https://museum.test/api/auth/visitor',{method:'POST',body:JSON.stringify({passcode})}));}
function admin(method:string,body?:object) {return new NextRequest('https://museum.test/api/passcodes/custom',{method,headers:{cookie:`admin_token=${generateAdminToken()}`},...(body?{body:JSON.stringify(body)}:{})});}
beforeEach(()=>{vi.stubEnv('ADMIN_PASSWORD','only-test');vi.stubEnv('ADMIN_USERNAME','only-test');vi.stubEnv('ADMIN_SESSION_SECRET','only-test');vi.stubEnv('DATABASE_ANALYTICS_ENABLED','false');m.cache.clear();m.rows=[{id:'custom',code:'original',permissions:'["sound"]',note:null,avatarUrl:null}];m.findMany.mockImplementation(async()=>m.rows);});
afterEach(()=>vi.unstubAllEnvs());
describe('訪客通行碼的私密伺服器快取',()=>{
  it('重複登入及無效通行碼共用查表，不寫進站統計或洩漏其他通行碼',async()=>{
    const r=await login('original');expect(r.status).toBe(200);expect(await r.text()).not.toContain('original');
    expect((await login('unknown')).status).toBe(401);expect((await login('original')).status).toBe(200);
    expect(m.findMany).toHaveBeenCalledOnce();expect(m.pageview).not.toHaveBeenCalled();
  });
  it('管理者修改後舊通行碼不能因快取繼續登入',async()=>{
    await login('original');expect((await PUT(admin('PUT',{code:'changed',permissions:['sound']}),context)).status).toBe(200);
    expect((await login('original')).status).toBe(401);expect((await login('changed')).status).toBe(200);
  });
  it('管理者刪除後立即撤銷快取查表資格',async()=>{
    await login('original');expect((await DELETE(admin('DELETE'),context)).status).toBe(200);expect((await login('original')).status).toBe(401);
  });
});
