import { publicNovels, publicArticles } from '@/lib/public-content-cache';
import { invalidatePublicContent } from '@/lib/public-content-cache';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateAdminRequest } from '@/lib/auth';

/**
 * GET /api/novels
 * 取得所有小說最上層資訊，並附帶各小說的章節數與最新章節資訊。
 * 讀取不建立新資料；作品中繼資料由管理者明確新增。
 */
export async function GET(request: NextRequest) {
  try {
    const admin = validateAdminRequest(request);
    const [novels, articles] = await Promise.all([
      admin ? prisma.novel.findMany({ orderBy: { order: 'asc' } }) : publicNovels(),
      admin ? prisma.writingsItem.findMany({ where: { category: '小說', isHidden: false }, orderBy: { order: 'asc' } }) : publicArticles(),
    ]);
    const data = novels.map(novel => {
      const chapters = articles.filter(item => item.category === '小說' && item.topic === novel.title).sort((a, b) => a.order - b.order);
      const latest = [...chapters].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
      return { ...novel, totalChapters: chapters.length, latestChapterTitle: latest?.title || null, latestUpdatedAt: latest?.updatedAt || null,
        chapters: chapters.map(c => ({ id: c.id, title: c.title, order: c.order })) };
    });
    return NextResponse.json({ ok: true, data }, { headers: admin ? { 'Cache-Control': 'private, no-store' } : {} });
  } catch { return NextResponse.json({ ok: false, error: '讀取小說失敗' }, { status: 503 }); }
}

/**
 * POST /api/novels
 * 新增一本小說的最上層資訊（需策展人身份）。
 * Body: { title, author, coverUrl, description, status, order }
 */
export async function POST(req: NextRequest) {
  if (!validateAdminRequest(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, author, coverUrl, description, status, order } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ ok: false, error: '小說書名為必填欄位' }, { status: 400 });
    }

    const novel = await prisma.novel.upsert({
      where: { title: title.trim() },
      update: {
        author: author || 'Maxupport',
        coverUrl: coverUrl || null,
        description: description || null,
        status: status || '連載中',
        order: typeof order === 'number' ? order : 0,
      },
      create: {
        title: title.trim(),
        author: author || 'Maxupport',
        coverUrl: coverUrl || null,
        description: description || null,
        status: status || '連載中',
        order: typeof order === 'number' ? order : 0,
      },
    });

    invalidatePublicContent();
    return NextResponse.json({ ok: true, data: novel });
  } catch (err) {
    console.error('[POST /api/novels] Error:', err);
    return NextResponse.json({ ok: false, error: 'Internal server error' }, { status: 500 });
  }
}
