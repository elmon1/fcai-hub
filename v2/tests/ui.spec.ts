import {test,expect} from '@playwright/test';
test('mobile and desktop: real catalog, search, account, saved file and planner',async({page})=>{
 const issues:string[]=[];page.on('pageerror',e=>issues.push(e.message));
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/');await expect(page.getByRole('heading',{name:'أهلاً بك في FCAI Hub'})).toBeVisible();
 await expect(page.getByRole('button',{name:'784 ملف دراسي',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'استكشف المواد'}).click();await expect(page.getByRole('heading',{name:'المكتبة الدراسية'})).toBeVisible();
 await expect(page.locator('.file-row').first()).toBeVisible();
 await page.getByRole('button',{name:'حفظ الملف'}).first().click();
 await page.getByRole('button',{name:'ليس لديك حساب؟ أنشئ حسابًا'}).click();
 await page.getByLabel('اسمك').fill('طالب تجريبي');
 await page.getByLabel('البريد الإلكتروني').fill('browser-'+Date.now()+'@example.test');
 await page.getByLabel('كلمة المرور').fill('browser-test-password');
 await page.getByRole('button',{name:'إنشاء الحساب'}).click();
 await expect(page.locator('.modal')).toHaveCount(0);
 await page.getByRole('button',{name:'حفظ الملف'}).first().click();
 await expect(page.getByRole('status')).toContainText('تم الحفظ');
 await page.getByRole('button',{name:'المحفوظات',exact:true}).click();
 await expect(page.locator('.file-row')).toHaveCount(1);
 await page.getByRole('button',{name:'خطة المذاكرة',exact:true}).click();
 await page.getByLabel('عنوان المهمة').fill('مراجعة قبل الاختبار');
 await page.getByRole('button',{name:'إضافة مهمة'}).click();
 await expect(page.getByText('مراجعة قبل الاختبار',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'تغيير حالة المهمة'}).click();
 await expect(page.locator('.task-row.done')).toHaveCount(1);
 await page.reload();await expect(page.getByText('مراجعة قبل الاختبار',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'الرئيسية',exact:true}).click();await expect(page.getByRole('heading',{name:/أهلاً،/})).toBeVisible();
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.getByRole('button',{name:'القائمة',exact:true}).click();await page.getByRole('button',{name:'English',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('dir','ltr');
 await page.getByRole('button',{name:'Light mode',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 expect(issues).toEqual([]);
});

test('learning academy, native lab readings, Drive preview and mobile responsive layout',async({page})=>{
 const issues:string[]=[];page.on('pageerror',e=>issues.push(e.message));await page.route('https://www.youtube-nocookie.com/**',r=>r.fulfill({body:'<html><body>Video placeholder for integration test</body></html>',contentType:'text/html'}));await page.route('https://drive.google.com/**',r=>r.fulfill({body:'<html><body>Drive placeholder for integration test</body></html>',contentType:'text/html'}));
 await page.setViewportSize({width:1380,height:900});await page.goto('/#academy');await expect(page.getByRole('heading',{name:'أكاديمية FCAI'})).toBeVisible();
 await expect(page.locator('.lesson-explanation')).toContainText('الأعداد الحقيقية');
 await page.locator('.video-select').first().click();await expect(page.locator('.video-player iframe')).toHaveAttribute('src',/youtube-nocookie.com\/embed\//);
 await page.getByRole('button',{name:'تحديد كمكتمل',exact:true}).click();await expect(page.getByRole('button',{name:'تمت المشاهدة',exact:true})).toBeVisible();
 await page.goto('/#labs?subject=01-simple-pendulum');await expect(page.getByRole('heading',{name:'البندول البسيط'})).toBeVisible();
 await page.getByRole('button',{name:'سجّل قراءة محاكاة'}).click();await expect(page.locator('.lab-table tbody tr')).toHaveCount(1);
 const slider=page.getByRole('slider');await slider.fill('0.8');await page.getByRole('button',{name:'سجّل قراءة محاكاة'}).click();await expect(page.locator('.lab-table tbody tr')).toHaveCount(2);
 await page.getByRole('button',{name:'حفظ الدفتر'}).click();await page.reload();await expect(page.locator('.lab-table tbody tr')).toHaveCount(2);
 await page.getByRole('button',{name:'دليل التجربة'}).click();await expect(page.locator('.guide-content')).toContainText('g = 4π² × slope');
 await page.goto('/#library');await page.getByRole('button',{name:/الترم الثاني/}).click();await expect(page.locator('.result-label')).toContainText('0');await page.getByRole('button',{name:/الترم الأول/}).click();
 await page.getByRole('button',{name:'معاينة الملف'}).first().click();await expect(page.getByRole('dialog',{name:'معاينة الملف'})).toBeVisible();await expect(page.locator('.preview-modal iframe')).toHaveAttribute('src',/drive.google.com\/file\/d\//);await page.getByRole('button',{name:'إغلاق المعاينة'}).click();
 for(const hash of ['#academy','#labs','#labs?subject=01-simple-pendulum','#focus','#library']){await page.setViewportSize({width:390,height:844});await page.goto('/'+hash);await expect(page.locator('.page-heading')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()}
 expect(issues).toEqual([]);
});

test('discovery daily quiz, progress persistence, hands-on experiments and mobile',async({page})=>{
 const issues:string[]=[];page.on('pageerror',e=>issues.push(e.message));
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await expect(page.locator('.curiosity-teaser')).toBeVisible();await page.locator('.curiosity-teaser').click();
 await expect(page.getByRole('heading',{name:'معمل الفضول'})).toBeVisible();await expect(page.locator('.daily-option')).toHaveCount(4);
 await page.locator('.daily-option').first().click();await expect(page.locator('.daily-feedback')).toBeVisible();
 await page.reload();await expect(page.locator('.daily-feedback')).toBeVisible();await expect(page.locator('.week-day .done')).toHaveCount(1);
 await expect(page.locator('.binary-output').nth(0)).toContainText('11');await page.getByRole('button',{name:'البت 7: 0'}).click();await expect(page.locator('.binary-output')).toContainText('139');
 await page.getByRole('button',{name:/بوابات المنطق/}).click();await expect(page.locator('.logic-out')).toHaveText('1');await page.getByRole('button',{name:'B = 0'}).click();await expect(page.locator('.logic-out')).toHaveText('0');
 await page.getByRole('button',{name:/شاهد الخوارزمية/}).click();await page.getByRole('button',{name:'خطوة',exact:true}).click();await expect(page.locator('.sort-info')).toContainText('1/');
 await page.getByRole('button',{name:'اكشف السر'}).click();await expect(page.locator('.fact-reveal')).toBeVisible();
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 expect(issues).toEqual([]);
});
