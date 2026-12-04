# usage: film.py deck.html outdir slide_numbers(comma) times(comma, seconds)
import sys, asyncio, io
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
deck, out, nums, times = sys.argv[1], Path(sys.argv[2]), [int(x) for x in sys.argv[3].split(',')], [float(x) for x in sys.argv[4].split(',')]
out.mkdir(parents=True, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1920,'height':1080})
        for n in nums:
            await pg.goto(Path(deck).resolve().as_uri()+f'#{max(1,n-1)}')
            await pg.wait_for_timeout(1500)
            frames=[]
            # navigate forward into slide n so its entrance transition plays
            if n>1: await pg.keyboard.press('ArrowRight')
            else: await pg.evaluate("location.reload()")
            last=0
            for t in times:
                await pg.wait_for_timeout(int((t-last)*1000)); last=t
                frames.append(Image.open(io.BytesIO(await pg.screenshot())).resize((480,270)))
            sheet=Image.new('RGB',(480*len(frames)+6*(len(frames)-1),270),'white')
            for i,f in enumerate(frames): sheet.paste(f,(i*486,0))
            sheet.save(out/f'slide{n:02d}.png')
        await b.close()
asyncio.run(main())
