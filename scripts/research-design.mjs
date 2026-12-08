import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
const browser = await chromium.launch({headless:true, executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
await mkdir('.reference/inspiration', {recursive:true});
for (const [name,url] of [['cargokite','https://cargokite.com/'],['terminal','https://terminal-industries.com/']]) {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  try {
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForTimeout(7000);
    console.log(name, (await page.locator('body').innerText()).slice(0,9000));
    const frames=[];
    for(let i=0;i<8;i++) {
      await page.mouse.wheel(0,i===0?0:900);
      await page.waitForTimeout(1500);
      const buffer=await page.screenshot({path:`.reference/inspiration/${name}-${i}.png`});
      frames.push({input:await sharp(buffer).resize(480,300).toBuffer(),left:(i%2)*480,top:Math.floor(i/2)*300});
    }
    await sharp({create:{width:960,height:1200,channels:3,background:'white'}}).composite(frames).png().toFile(`.reference/inspiration/${name}-sheet.png`);
  } catch(error) {console.log(name,error.message)}
  await page.close();
}
await browser.close();
