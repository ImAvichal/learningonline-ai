import {test,expect} from '@playwright/test'
test('prompt lab smoke: build and compare',async({page})=>{
 await page.goto('/prompt-lab')
 await expect(page.getByRole('heading',{name:'Prompt Lab',exact:true})).toBeVisible()
 await page.getByRole('checkbox',{name:/Context/}).check()
 await page.getByRole('checkbox',{name:/Guardrails/}).check()
 await page.getByRole('checkbox',{name:/Output format/}).check()
 await expect(page.getByText('4/4 building blocks')).toBeVisible()
 await page.getByRole('button',{name:'Compare example answers →'}).click()
 await page.getByRole('button',{name:/ANSWER B/}).click()
 await expect(page.getByText('Nice work!')).toBeVisible()
 await page.getByRole('button',{name:'Try another mission'}).click()
 await expect(page.getByText('1/4 building blocks')).toBeVisible()
})
