import {test,expect} from '@playwright/test';
test('desktop: navigation, briefing, search, saves and persistent settings',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:'Today.'})).toBeVisible();
 await page.getByRole('button',{name:'Open sample briefing'}).click();await expect(page.getByRole('dialog')).toBeVisible();
 await page.getByRole('dialog').getByRole('button').filter({hasText:'Protecting biodiversity'}).click();await expect(page.getByRole('dialog')).toContainText('Suggested reading');
 await page.getByRole('button',{name:'Save for later'}).click(); await page.getByRole('button',{name:'Close dialog'}).click();
 const nav=page.getByRole('navigation');await nav.getByRole('button',{name:'Saved'}).click();await expect(page.getByRole('heading',{name:'Bookmarks (1)'})).toBeVisible();
 await page.reload();await expect(page.getByRole('heading',{name:'Bookmarks (1)'})).toBeVisible();
 await nav.getByRole('button',{name:'World'}).click();await page.getByRole('button',{name:/Oceania/}).click();await expect(page.getByRole('button',{name:'Ocean research and the future of marine ecosystems',exact:true})).toBeVisible();
 await page.getByRole('textbox',{name:'Search stories'}).fill('housing');await expect(page.getByRole('heading',{name:'Search',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Clear search'}).click();
 for(const name of ['Breaking','Discover','Topics','Progress','Archive','Voices','Settings']){await nav.getByRole('button',{name,exact:true}).click();await expect(page.getByRole('heading',{name:name+'.',exact:true})).toBeVisible()}
 await page.getByRole('checkbox',{name:'Enable Reuters'}).uncheck();await page.getByRole('textbox',{name:'Source name'}).fill('Example registry entry');await page.getByRole('textbox',{name:'Source URL'}).fill('https://example.com');await page.getByRole('button',{name:'Add source'}).click();await expect(page.getByRole('link',{name:'Example registry entry'})).toBeVisible();
 await page.getByRole('textbox',{name:'Voice name'}).fill('Example profile');await page.getByRole('textbox',{name:'X URL'}).fill('https://x.com/example');await page.getByRole('button',{name:'Add voice'}).click();
 await page.getByRole('button',{name:'Toggle theme'}).click();await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.getByRole('checkbox',{name:'Enable Reuters'})).not.toBeChecked();
 await nav.getByRole('button',{name:'Voices',exact:true}).click();await expect(page.getByRole('heading',{name:'Example profile'})).toBeVisible();
});
test('mobile: menu, article and no horizontal overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await expect(page.getByRole('heading',{name:'Today.'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.getByRole('button',{name:'Open menu'}).click();await page.getByRole('navigation').getByRole('button',{name:'Discover'}).click();await expect(page.getByRole('heading',{name:'Discover.'})).toBeVisible();
 await page.getByRole('button',{name:'Why overlooked humanitarian crises deserve sustained attention',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();
});
