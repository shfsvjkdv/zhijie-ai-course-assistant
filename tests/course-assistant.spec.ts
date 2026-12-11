import { test, expect, type Page } from '@playwright/test'

const runtimeErrors = new WeakMap<Page, string[]>()

test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  runtimeErrors.set(page, errors)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
})

test.afterEach(async ({ page }) => {
  expect(runtimeErrors.get(page) ?? []).toEqual([])
})

test('五个主导航均可到达对应页面', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /把“我似乎懂了”/ })).toBeVisible()
  const routes = [
    ['智能问答', '课程知识问答'], ['学习路径', '个性化学习路径'], ['自测复习', '自测与错题巩固'], ['知识库', '课程知识库'], ['学习台', /把“我似乎懂了”/],
  ] as const
  for (const [button, heading] of routes) {
    await page.getByRole('button', { name: button, exact: true }).click()
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible()
  }
})

test('BM25问答返回证据、来源和可用反馈', async ({ page }) => {
  await page.goto('/#qa')
  await page.getByRole('textbox', { name: '输入你的课程问题' }).fill('BM25为什么要进行文档长度归一化？')
  await page.getByRole('button', { name: '检索知识' }).click()
  await expect(page.getByTestId('answer-area')).toContainText('文本表示、TF-IDF与BM25')
  await expect(page.getByTestId('answer-area')).toContainText('Robertson & Zaragoza')
  await page.getByRole('button', { name: '有帮助', exact: true }).click()
  await expect(page.getByRole('button', { name: '已标记有帮助' })).toBeVisible()
})

test('无关问题明确拒答且不伪造答案', async ({ page }) => {
  await page.goto('/#qa')
  await page.getByRole('textbox', { name: '输入你的课程问题' }).fill('今天中午吃什么？')
  await page.getByRole('button', { name: '检索知识' }).click()
  await expect(page.getByRole('status')).toContainText('知识库中没有足够可靠的对应内容')
  await expect(page.getByTestId('answer-area')).toHaveCount(0)
})

test('学习路径可生成、勾选并导出日历', async ({ page }) => {
  await page.goto('/#path')
  await page.getByRole('button', { name: '生成学习路径' }).click()
  await expect(page.getByText('CURRENT PLAN')).toBeVisible()
  await page.getByRole('button', { name: /^标记完成：/ }).first().click()
  await expect(page.getByText(/已完成 1 \/ \d+/)).toBeVisible()
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出日历' }).click()
  const download = await pending
  expect(download.suggestedFilename()).toBe('知阶学习路径.ics')
  expect(await download.failure()).toBeNull()
})

test('自测提交后展示解析并更新统计', async ({ page }) => {
  await page.goto('/#quiz')
  await page.getByRole('button', { name: '开始自测' }).click()
  await page.getByRole('radio').first().click()
  await page.getByRole('button', { name: '提交答案' }).click()
  await expect(page.getByRole('status')).toContainText(/回答正确|需要再巩固/)
  await expect(page.getByText('1 题', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '下一题' })).toBeVisible()
})

test('知识库搜索与详情展开有效', async ({ page }) => {
  await page.goto('/#library')
  await page.getByRole('textbox', { name: '搜索知识库' }).fill('BM25')
  await expect(page.getByText('1 / 18 条')).toBeVisible()
  await page.getByText('展开', { exact: true }).click()
  await expect(page.getByText(/BM25进一步限制词频无限增长的影响/)).toBeVisible()
})

test('首页示例只产生一条历史并命中RAG条目', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '什么是RAG？', exact: true }).click()
  await expect(page.getByRole('heading', { name: '检索增强生成与可追溯问答' })).toBeVisible()
  const historyLength = await page.evaluate(() => JSON.parse(localStorage.getItem('zhijie-learning-v1') ?? '{}').history.length)
  expect(historyLength).toBe(1)
})

test('375px手机端无横向滚动且移动导航可用', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('button', { name: '智能问答', exact: true }).click()
  await expect(page.getByRole('heading', { name: '课程知识问答' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

for (const width of [768, 1024, 1440]) {
  test(`${width}px下五个页面均无横向溢出`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    for (const route of ['dashboard', 'qa', 'path', 'quiz', 'library']) {
      await page.goto(`/#${route}`)
      await expect(page.locator('.page')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  })
}

test('PWA清单、Service Worker与离线首页可用', async ({ page, context }) => {
  const manifestResponse = await page.request.get('/manifest.webmanifest')
  expect(manifestResponse.ok()).toBe(true)
  const manifest = await manifestResponse.json()
  expect(manifest.name).toContain('知阶')
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(['192x192', '512x512'])

  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  // The first visit installs the worker after initial resources have loaded.
  // A controlled online reload populates the navigation and asset caches.
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: /把“我似乎懂了”/ })).toBeVisible()
  await context.setOffline(true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: /把“我似乎懂了”/ })).toBeVisible()
  await context.setOffline(false)
})
