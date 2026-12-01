import { publicArticles, invalidatePublicContent } from '@/lib/public-content-cache';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateAdminRequest } from '@/lib/auth';
import { queuePublication } from '@/lib/newsletter-queue';
import { kickNewsletterQueue } from '@/lib/newsletter-kick';
import { articlePublicationTimes } from '@/lib/article-publication-times';

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const exhibitId = searchParams.get('exhibitId');
    const category = searchParams.get('category');
    const includeHidden = searchParams.get('includeHidden') === 'true';

    const whereClause: Record<string, unknown> = {};
    if (exhibitId && exhibitId !== 'all') {
      whereClause.exhibitId = exhibitId;
    }
    if (category && category !== '全部分類') {
      if (category === '社群隨筆' || category === 'FB文章備份') {
        whereClause.category = { in: ['社群隨筆', 'FB文章備份'] };
      } else if (category === '人聲優化歷程記錄' || category === '人聲優化課程') {
        whereClause.category = { in: ['人聲優化歷程記錄', '人聲優化課程'] };
      } else {
        whereClause.category = category;
      }
    }

    const isAdmin = validateAdminRequest(request);
    if (!isAdmin || !includeHidden) {
      whereClause.isHidden = false;
    }

    const writings = isAdmin ? await prisma.writingsItem.findMany({
      where: whereClause,
      orderBy: [{ isPinned: 'desc' }, { order: 'asc' }, { createdAt: 'desc' }],
    }) : (await publicArticles()).filter(item => (!exhibitId || exhibitId === 'all' || item.exhibitId === exhibitId) && (!category || category === '全部分類' || (category === '社群隨筆' || category === 'FB文章備份' ? ['社群隨筆', 'FB文章備份'].includes(item.category) : category === '人聲優化歷程記錄' || category === '人聲優化課程' ? ['人聲優化歷程記錄', '人聲優化課程'].includes(item.category) : item.category === category)));
    if (!isAdmin) return NextResponse.json({ ok: true, data: writings });
    try {
      const times = await articlePublicationTimes();
      return NextResponse.json({ ok: true, data: writings.map((item) => ({ ...item, publication: times[item.id] || null })), publicationTimingAvailable: true }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch {
      // Keep editing available on a timing read failure, but never call it "unscheduled".
      return NextResponse.json({ ok: true, data: writings, publicationTimingAvailable: false }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
  } catch (error) {
    console.error('Fetch Writings Error:', error);
    return NextResponse.json({ ok: false, error: '讀取文章失敗' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!validateAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: '未授權' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { exhibitId, title, category, topic, fbUrl, fbDate, excerpt, content, youtubeUrl, order, isPinned, isHidden } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ ok: false, error: '請輸入文章標題' }, { status: 400 });
    }

    if (!content || typeof content !== 'string' || !content.trim()) {
      return NextResponse.json({ ok: false, error: '請輸入文章內文' }, { status: 400 });
    }

    if (body.notifySubscribers != null && typeof body.notifySubscribers !== 'boolean') return NextResponse.json({ ok: false }, { status: 400 });
    const newItem = await prisma.$transaction(async (tx) => {
      const item = await tx.writingsItem.create({
      data: {
        exhibitId: exhibitId || 'creation_lab',
        title: title.trim(),
        category: category === 'FB文章備份' ? '社群隨筆' : (category || '社群隨筆'),
        topic: topic ? topic.trim() : null,
        fbUrl: fbUrl ? fbUrl.trim() : null,
        fbDate: fbDate ? fbDate.trim() : null,
        excerpt: excerpt ? excerpt.trim() : null,
        content: content.trim(),
        youtubeUrl: youtubeUrl ? youtubeUrl.trim() : null,
        isPinned: Boolean(isPinned),
        isHidden: Boolean(isHidden),
        order: typeof order === 'number' ? order : 0,
      },
      });
      if (item.category === '小說' && item.topic && !item.isHidden && body.notifySubscribers !== false) await queuePublication(tx, item.id);
      return item;
    });

    if (newItem.category === '小說' && !newItem.isHidden && body.notifySubscribers !== false) kickNewsletterQueue();
    invalidatePublicContent();
    return NextResponse.json({ ok: true, data: newItem });
  } catch (error) {
    console.error('Create Writing Error:', error);
    return NextResponse.json({ ok: false, error: '新增文章失敗' }, { status: 500 });
  }
}
