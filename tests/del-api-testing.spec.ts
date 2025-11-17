import {test,expect, request} from '@playwright/test'

test.beforeEach (async ({page}) => {
    await page.route('*/**/api/tags*', async (route) => {
        const mockTags = {
            "tags": ["automation", "playwright", "typescript"]
        }
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify (mockTags),
        })
    })

    await page.goto ('https://conduit.bondaracademy.com/')
    
})
test ('mock tags API on Bondar Conduit', async ({page}) => {

    // Check that tags are rendered in the DOM
    const tags = page.locator('.tag-list .tag-pill')
    await expect(tags).toContainText(['automation', 'playwright', 'typescript'])
    await page.locator('app-article-list h1').first().click()
    await page.getByRole('button', {name: 'Delete Article'}).first().click()


})
test ('delete article api test', async ({ page, request }) => {
      const accessToken = process.env.ACCESS_TOKEN;
        
   const createResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles', {
   
    data: {
        "article": {
            "title": "Article to be deleted via API",
            "description": "This article will be deleted in the test",
            "body": "This is the body of the article that will be deleted via API",
            "tagList": ["delete", "api", "test"]
        }
    }
})
    expect(createResponse.status()).toBe(201)
    await page.getByText('Global Feed').click()
    await page.getByText('Article to be deleted via API').click()
    await page.getByRole('button', {name: 'Delete Article'}).first().click()
    await page.getByText('Global Feed').click()

    await expect(page.getByRole('heading',{name: 'Article to be deleted via API'})).toHaveCount(0)
    
})
test ('create article api test', async ({ page, request }) => {
    await page.getByText('New Article').click()
    await page.getByRole('textbox',{name: 'Article Title'}).fill('API Created Article6')
    await page.getByRole('textbox',{name: 'What\'s this article about?'}).fill('Article created via API')
    await page.getByRole('textbox',{name: 'Write your article (in markdown)'}).fill('This is the body of the article created via API')
    await page.getByRole('textbox',{name: 'Enter tags'}).fill('api test')
    await page.getByRole('button',{name: 'Publish Article'}).click()
    const articleResponse = await page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles/')
    const articleResponseBody = await articleResponse.json()
    const slug = articleResponseBody.article.slug
    
    await expect(page.locator('h1')).toHaveText('API Created Article6')
    await page.getByText('Home').click()
    await page.getByText('Global Feed').click()
    await expect(page.locator('app-article-preview h1').first()).toContainText('API Created Article6')
const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${slug}`)

 console.log(`Article with slug '${slug}' has been deleted successfully.`)
expect(deleteArticleResponse.status()).toEqual(204)
})