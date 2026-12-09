import { MetadataRoute } from 'next';
import { ALL_EXHIBIT_KEYS } from '@/lib/constants';
import { publicNovels, publicArticles } from '@/lib/public-content-cache';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://maxupport.com';
  const currentDate = new Date();

  // 1. 核心首頁與展區主頁
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: 'https://museum-of-max.vercel.app/insurance-checkup',
      lastModified: new Date('2026-12-09T00:00:00+08:00'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/museum`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
  ];

  // 2. 六大展區主頁
  const exhibitUrls: MetadataRoute.Sitemap = ALL_EXHIBIT_KEYS.map((key) => ({
    url: `${baseUrl}/museum/${key}`,
    lastModified: currentDate,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  // 3. 資料庫中所有公開文章 (供 AI 爬蟲與搜尋引擎深度索引)
  let articleUrls: MetadataRoute.Sitemap = [];
  try {
    const articles = await publicArticles();

    articleUrls = articles.map((art) => ({
      url: `${baseUrl}/museum/${art.exhibitId}/${art.id}`,
      lastModified: art.updatedAt || currentDate,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));
  } catch (err) {
    console.error('Error fetching articles for sitemap:', err);
  }

  // 4. 資料庫中所有小說連載頁面
  let novelUrls: MetadataRoute.Sitemap = [];
  try {
    const novels = await publicNovels();

    novelUrls = novels.map((nov) => ({
      url: `${baseUrl}/museum/creation_lab/novel/${nov.id}`,
      lastModified: nov.updatedAt || currentDate,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));
  } catch (err) {
    console.error('Error fetching novels for sitemap:', err);
  }

  return [...staticUrls, ...exhibitUrls, ...articleUrls, ...novelUrls];
}
