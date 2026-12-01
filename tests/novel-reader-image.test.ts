import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import sharp from 'sharp';
const m=vi.hoisted(()=>({cache:new Map<string,string>(),get:vi.fn()}));
vi.mock('@vercel/blob',()=>({get:m.get}));
vi.mock('@/lib/public-content-cache',()=>({PUBLIC_CONTENT_TAG:'public-test-tag',PUBLIC_CONTENT_TTL:86400}));
vi.mock('next/cache',()=>({unstable_cache:(fn:(p:string)=>Promise<unknown>)=>async(p:string)=>{if(!m.cache.has(p))m.cache.set(p,JSON.stringify(await fn(p)));return JSON.parse(m.cache.get(p)!);}}));
import { novelReaderImage } from '@/lib/novel-reader-image';
beforeEach(()=>{m.cache.clear();vi.stubEnv('NOVEL_PRIVATE_BLOB_READ_WRITE_TOKEN','test-only');});
afterEach(()=>vi.unstubAllEnvs());
describe('章圖閱讀版本',()=>{
  it('保留原圖並快取較小的WebP，重複閱讀不再下載或轉檔',async()=>{
    const source=await sharp({create:{width:1800,height:2400,channels:3,background:'#bfa88a'}}).png().toBuffer();
    const original=Buffer.from(source);
    m.get.mockImplementation(async()=>({statusCode:200,blob:{url:'https://test.private.blob.vercel-storage.com/a.png',contentType:'image/png'},stream:new ReadableStream({start(c){c.enqueue(source);c.close();}})}));
    const first=await novelReaderImage('novel-illustrations/test/hash.png');
    const second=await novelReaderImage('novel-illustrations/test/hash.png');
    expect(first).toEqual(second);expect(m.get).toHaveBeenCalledOnce();
    const output=Buffer.from(first!.base64,'base64'),meta=await sharp(output).metadata();
    expect(meta.format).toBe('webp');expect(meta.width).toBe(1200);expect(meta.height).toBe(1600);
    expect(output.length).toBeLessThan(source.length);expect(source.equals(original)).toBe(true);
  });
});
