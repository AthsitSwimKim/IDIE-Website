// Run against the local disposable PHP test site after integration.py.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
;(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true})
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}})
    page.setDefaultTimeout(12000)
    const base='http://127.0.0.1:8099'
    const errors=[]
    const violations=[]
    const policy=fs.readFileSync('php-server/headers-pilot.xml','utf8')
    const csp=policy.match(/Report-Only" value="([^"]+)"/)[1]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',async route=>{
      const request=route.request()
      if (!request.url().startsWith(base+'/')) return route.abort()
      if (request.url().endsWith('/csp-report.php')) {
        violations.push(JSON.parse(request.postData())['csp-report']['effective-directive'])
        return route.fulfill({status:204})
      }
      if (request.resourceType()!=='document') return route.continue()
      const response=await route.fetch()
      await route.fulfill({response,headers:{...response.headers(),'content-security-policy-report-only':csp}})
    })
    await page.goto(base+'/admin/login')
    await page.fill('#username','owner')
    await page.fill('#password','New-Owner-Password-2026')
    await page.locator('button[type=submit]').click()
    await page.getByRole('link',{name:'ภาพรวม',exact:true}).click()
    await page.getByRole('button',{name:'ดูรายการ',exact:true}).click()
    await page.getByRole('button',{name:'ประวัติ',exact:true}).click()
    await page.getByRole('button',{name:'กู้คืน',exact:true}).first().waitFor()
    await page.getByRole('button',{name:'รูปภาพและแคช'}).click()
    await page.getByText('ตรงกับฐานข้อมูล',{exact:true}).first().waitFor()
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.setViewportSize({width:1366,height:850})
    await page.getByRole('button',{name:'ถังขยะ',exact:true}).click()
    await page.getByRole('searchbox').first().waitFor()
    await page.goto(base+'/contact')
    await page.locator('form textarea').first().waitFor()
    assert.deepEqual(errors,[])
    console.log('PASS history mobile, desktop and contact. CSP directives reported', [...new Set(violations)])
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
