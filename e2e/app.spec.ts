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
test('live mode: Denmark-first topics, global significance, live briefing and persistence',async({page})=>{
 const published=new Date().toISOString();
 const base={excerpt:'Synthetic test data, not a real report.',published_at:published,topic:'Economy',scope:'Housing',significant:0,discover:0,progress:0,language:'en'};
 const items=[
 {...base,id:'dk-test',title:'Fixture Denmark housing prices',url:'https://www.dr.dk/test-housing',source_id:'dr',region:'Europe',country:'Denmark',language:'da'},
 {...base,id:'us-test',title:'Fixture US housing prices',url:'https://www.theguardian.com/test-housing',source_id:'guardian',region:'Americas',country:'United States'},
 {...base,id:'world-test',title:'Fixture global diplomatic development',url:'https://www.democracynow.org/test-global',source_id:'democracy',region:'Americas',country:'Cuba',topic:'Politics',scope:'Geopolitics',significant:1}
 ];
 await page.route('**/api/articles',route=>route.fulfill({json:{mode:'live',items,statuses:[],updatedAt:published}}));
 await page.goto('/');await expect(page.getByText('Live feed',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:items[0].title,exact:true}).first()).toBeVisible();
 await expect(page.getByRole('button',{name:items[1].title,exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:items[2].title,exact:true}).first()).toBeVisible();
 await page.getByRole('button',{name:'Open daily briefing'}).click();await expect(page.getByRole('dialog')).toContainText(items[0].title);await expect(page.getByRole('dialog')).toContainText(items[2].title);
 await page.getByRole('button',{name:'Close dialog'}).click();await page.getByRole('button',{name:items[0].title,exact:true}).first().click();await expect(page.getByRole('link',{name:'Read original article'})).toHaveAttribute('href',items[0].url);await page.getByRole('button',{name:'Save for later'}).click();await page.getByRole('button',{name:'Close dialog'}).click();
 const nav=page.getByRole('navigation');await nav.getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByRole('combobox',{name:'Coverage for Housing'}).selectOption('world');await page.reload();await expect(page.getByRole('combobox',{name:'Coverage for Housing'})).toHaveValue('world');
 await nav.getByRole('button',{name:'Today',exact:true}).click();await expect(page.getByRole('button',{name:items[1].title,exact:true}).first()).toBeVisible();
 // The feed may rotate or expire articles. Saved snapshots persist.
 await page.unroute('**/api/articles');await page.route('**/api/articles',route=>route.fulfill({json:{mode:'live',items:[],statuses:[]}}));
 await page.reload();await nav.getByRole('button',{name:/Saved/}).click();await expect(page.getByRole('button',{name:items[0].title,exact:true}).first()).toBeVisible();
});
test('failed live database shows explicit error without fictional stories',async({page})=>{
 await page.route('**/api/articles',r=>r.fulfill({status:503,json:{mode:'live',error:'Database unavailable'}}));
 await page.goto('/');await expect(page.getByRole('alert')).toContainText('Database unavailable');
 await expect(page.getByRole('button',{name:'Protecting biodiversity beyond the headlines',exact:true})).toHaveCount(0);
});
