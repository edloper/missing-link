const {test, expect} = require('@playwright/test');

// The game lives under /dots/ (since 2026-12-18); the site root is a bare
// title page, and the game's old URLs redirect into /dots/.

test('the site root shows only the title, with no links', async ({page}) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText('The Missing Link');
    expect(await page.locator('a, link[rel=manifest], script').count()).toBe(0);
});

test('old game URLs redirect into /dots/, keeping query and hash', async ({page}) => {
    for (const name of ['game_fullscreen', 'game', 'editor']) {
	await page.goto('/' + name + '.html?x=1#h');
	await page.waitForURL('**/dots/' + name + '.html?x=1#h');
    }
});

test('/dots/ is the title page, and the manifest opens the game there', async ({page, request}) => {
    await page.goto('/dots/');
    await expect(page.locator('a[href="game_fullscreen.html"]').first()).toBeVisible();
    const manifest = await (await request.get('/dots/manifest.webmanifest')).json();
    expect(manifest.start_url).toBe('/dots/game_fullscreen.html');
    expect(manifest.scope).toBe('/dots/');
    // Unchanged, so browsers treat it as the same installed app.
    expect(manifest.id).toBe('/');
});
