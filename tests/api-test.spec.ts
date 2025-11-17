import {test, expect, request as playwrightRequest} from '@playwright/test'
import mockTags from '../test-data/tags.json'

test.beforeEach(async ({page}) => {
    // Clear localStorage and disable cache before each test
    await page.goto('about:blank')
    await page.route('https://conduit-api.bondaracademy.com/api/tags', async route => {
        console.log('>> Intercepted:', route.request().url())
        
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockTags),
        })
    })

    await page.goto ('https://conduit.bondaracademy.com/')
    

    await page.route('*/**/api/articles*', async (route) => {
        const response = await route.fetch()
        const responseBody = await response.json()
        responseBody.articles[0].title = 'This is a test title'
        responseBody.articles[0].description = 'This is a test description'
        await route.fulfill({
            response,
            body: JSON.stringify(responseBody),
        })
    })

    await page.goto('https://conduit.bondaracademy.com/', {waitUntil: 'networkidle'})
})
test ('mock tags API on Bondar Conduit', async ({page}) => {

    // Check that tags are rendered in the DOM
    const tags = page.locator('.tag-list .tag-pill')
    await expect(tags).toContainText(['automation', 'playwright', 'typescript'])
})
test ('mock articles API on Bondar Conduit', async ({page}) => {
    // Check that the modified article title and description are rendered in the DOM
    const firstArticleTitle = page.locator('app-article-list h1').first()
    const firstArticleDescription = page.locator('app-article-list p').first()
    await page.getByText('Global Feed').click()

    await expect (firstArticleTitle).toHaveText('This is a test title')
    await expect (firstArticleDescription).toHaveText('This is a test description')
    
})


test('delete article', async ({ page, request }) => {
  let slug
  let accessToken

  try {
    // 1️⃣ Login API
    const response = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
      data: { user: { email: 'testpw1211@test.com', password: '12345678' } },
    })
    expect(response.ok()).toBeTruthy()
    const responseBody = await response.json()
    accessToken = responseBody.user.token

    // 2️⃣ Create article
    const articleResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles', {
      data: {
        article: {
          title: 'delete test request1',
          description: 'test',
          body: 'body',
          tagList: [],
        },
      },
     
    })
    expect(articleResponse.status()).toBe(201)
    const articleData = await articleResponse.json()
    slug = articleData.article.slug

    // 3️⃣ Inject token vào localStorage
    await page.addInitScript(token => window.localStorage.setItem('jwt', token), accessToken)

    // 4️⃣ Mở trang chủ trước để load auth
    await page.goto('https://conduit.bondaracademy.com/')
    await expect(page.getByText('Your Feed')).toBeVisible()

    // 5️⃣ Mở bài viết
    await page.goto(`https://conduit.bondaracademy.com/article/${slug}`)
    await page.reload()

    // 6️⃣ Delete bằng UI
    await page.getByRole('button', { name: 'Delete Article' }).first().click()

    // 7️⃣ Verify đã xóa
    await page.goto('https://conduit.bondaracademy.com/')
    await page.getByText('Global Feed').click()
    await expect(page.getByText('delete test')).not.toBeVisible()

  } finally {
    // 8️⃣ Cleanup bằng API — dùng context mới
    if (slug && accessToken) {
      const apiContext = await playwrightRequest.newContext()
      const deleteRes = await apiContext.delete(`https://conduit-api.bondaracademy.com/api/articles/${slug}`, {
        headers: { Authorization: `Token ${accessToken}` },
      })
      console.log('Cleanup status:', deleteRes.status())
      await apiContext.dispose()
    }
  }
})
