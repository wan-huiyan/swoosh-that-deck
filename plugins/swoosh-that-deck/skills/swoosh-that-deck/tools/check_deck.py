# Checks a swoosh-that-deck deck: one gesture = one slide (wheel bursts, a mouse notch, keys, swipes),
# that scenes play, can be skipped, print finished and leave the finished slide, and that reduced-motion viewers get every element
# visible with final values and no JS motion, and that the floating ◐ ← → buttons can be seen on every slide colour.
# Slides sit on a scaled 1920x1080 stage and never scroll.
# Run: uv run --quiet --with playwright python3 -I check_deck.py <deck.html>     (full navigation test from 5 slides; a shorter deck gets a short one)
import base64, sys, pathlib
from playwright.sync_api import sync_playwright
url = pathlib.Path(sys.argv[1]).resolve().as_uri()
fails = []
def ok(cond, label):
    print('PASS' if cond else 'FAIL', label)
    if not cond: fails.append(label)
BURST = """([dy,n])=>new Promise(res=>{let k=0;const tick=()=>{const f=k<n*0.4?1:k<n*0.8?0.5:0.15;
  document.body.dispatchEvent(new WheelEvent('wheel',{deltaY:dy*f,bubbles:true,cancelable:true}));
  if(++k<n)setTimeout(tick,16);else res();};tick();})"""
SWIPE = """([y0,y1])=>new Promise(res=>{const t=document.body;const mk=y=>new Touch({identifier:1,target:t,clientX:190,clientY:y});
 t.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(y0)],changedTouches:[mk(y0)],bubbles:true,cancelable:true}));
 let k=0;const n=8;const step=()=>{const y=y0+(y1-y0)*(k+1)/n;
  t.dispatchEvent(new TouchEvent('touchmove',{touches:[mk(y)],changedTouches:[mk(y)],bubbles:true,cancelable:true}));
  if(++k<n)setTimeout(step,16);else{t.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(y1)],bubbles:true,cancelable:true}));res();}};step();})"""
STATE = """()=>{const a=[...document.querySelectorAll('.slide')];return {cur:window.__deck.cur(),
  nact:a.filter(s=>s.classList.contains('active')).length,scroll:scrollY+document.scrollingElement.scrollTop}}"""
# The ◐ ← → buttons are fixed to the window, so they can sit on any slide or on the black around it. Measured from two pictures, with
# and without them, not from the CSS, so it holds however a deck draws them. sign = the arrow against its button; shape = the weakest
# point round the button against what is behind it (its fill or its edge, whichever shows more).
BUTTONS = """async([pngs,scale,boxes])=>{
  const [on,off]=await Promise.all(pngs.map(async png=>{const im=new Image();im.src='data:image/png;base64,'+png;await im.decode();
    const c=Object.assign(document.createElement('canvas'),{width:im.width,height:im.height}),g=c.getContext('2d');g.drawImage(im,0,0);
    const d=g.getImageData(0,0,im.width,im.height).data;
    return (x,y)=>{x=Math.round(x*scale);y=Math.round(y*scale);const i=(y*im.width+x)*4;return x<0||y<0||x>=im.width||y>=im.height?null:[d[i],d[i+1],d[i+2]]}}));
  const lum=p=>p.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const con=(p,q)=>{const a=lum(p),b=lum(q);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
  return boxes.map(({id,x,y,w,h})=>{const seen={},inside=[],r=Math.min(w,h)*.6;
    for(let dx=-r;dx<=r;dx+=1/scale)for(let dy=-r;dy<=r;dy+=1/scale){const p=on(x+dx,y+dy);if(p){inside.push(p);seen[p]=(seen[p]||0)+1}}
    const fill=Object.entries(seen).sort((a,b)=>b[1]-a[1])[0][0].split(',').map(Number);
    let shape=99;for(let a=0;a<360;a+=15){const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),end=Math.min(w/Math.abs(c),h/Math.abs(s));
      let best=0;for(let d=end*.6;d<=end+4;d+=1/scale){const p=on(x+d*c,y+d*s);if(!p){best=0;break}best=Math.max(best,con(p,off(x+d*c,y+d*s)))}
      if(best)shape=Math.min(shape,best)}  // a side cut off by the window is left out
    return {id,sign:Math.max(...inside.map(p=>con(p,fill))),shape}})}"""
def buttons(b, url):
    shown = "[...document.querySelectorAll('.nav button')].filter(e=>e.offsetWidth)"
    for mode in ('light', 'dark'):
        pg = b.new_page(viewport={'width': 1440, 'height': 900}, device_scale_factor=2, reduced_motion='reduce', color_scheme=mode)
        pg.goto(url); pg.wait_for_timeout(600)
        if not pg.evaluate(shown + '.length'): print('SKIP buttons: this deck shows none'); pg.close(); return
        two = pg.evaluate("getComputedStyle(document.body).getPropertyValue('--modes').trim()==='1'")
        if mode == 'light':
            pg.evaluate(shown + ".at(-1).focus()"); pg.wait_for_timeout(500)
            ok(pg.evaluate("+getComputedStyle(document.querySelector('.nav')).opacity") > .9, 'buttons: tabbing to one shows them')
            pg.evaluate("document.activeElement.blur()")
        pg.mouse.move(300, 300); pg.wait_for_timeout(500)   # they only show while the mouse is over the deck
        # x, y = the middle; w, h = half the width and height
        boxes = pg.evaluate(shown + ".map(e=>{const q=e.getBoundingClientRect(),w=q.width/2,h=q.height/2;return {id:e.id||e.textContent,x:q.x+w,y:q.y+h,w,h}})")
        gone = [q['id'] for q in boxes if not (0 < q['x'] < 1440 and 0 < q['y'] < 900)]
        if gone: ok(False, f'buttons: outside the window ({gone})'); pg.close(); return
        x0, y0 = (max(0, min(q[k] - q[s] for q in boxes) - 8) for k, s in ('xw', 'yh'))
        x1, y1 = (min(end, max(q[k] + q[s] for q in boxes) + 8) for k, s, end in (('x', 'w', 1440), ('y', 'h', 900)))
        shot = lambda: base64.b64encode(pg.screenshot(animations='disabled', clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0})).decode()
        see = lambda v: pg.evaluate("v=>{document.querySelector('.nav').style.visibility=v}", v)
        pg.add_style_tag(content='#viewport{opacity:0!important}')
        for back in ('around the slide', '--hero-bg', '--bg-dark', '--bg-dark-2', '--bg-light', '--bg-white'):
            if back[0] == '-': pg.evaluate("v=>document.body.style.setProperty('background',v,'important')", f'var({back})')
            on = shot(); see('hidden'); off = shot(); see('')
            got = pg.evaluate(BUTTONS, [[on, off], 2, [{**q, 'x': q['x'] - x0, 'y': q['y'] - y0} for q in boxes]])
            ok(all(q['sign'] >= 4.5 and q['shape'] >= 3 for q in got), f"buttons{', ' + mode + ' mode' if two else ''}, on {back}: "
               + '; '.join(f"{q['id']} sign {q['sign']:.2f}, shape {q['shape']:.2f}" for q in got) + ' (want 4.5 and 3)')
        pg.close()
        if not two: break
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in [(1440, 900), (390, 844)]:
        pg = b.new_page(viewport={'width': w, 'height': h}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url); pg.wait_for_timeout(1200); L = f'{w}px:'
        st = lambda: pg.evaluate(STATE)
        ok(st()['cur'] == 0, L + ' loads on slide 1')
        n = pg.evaluate("document.querySelectorAll('.slide').length")
        pg.evaluate(BURST, [40, 30]); pg.wait_for_timeout(450); ok(st()['cur'] == 1, L + ' one trackpad burst (30 events) -> slide 2')
        if n >= 5:
            pg.evaluate(BURST, [40, 30]); pg.wait_for_timeout(450); ok(st()['cur'] == 2, L + ' second burst -> slide 3')
            pg.evaluate(BURST, [100, 1]); pg.wait_for_timeout(450); ok(st()['cur'] == 3, L + ' one mouse notch -> slide 4')
            pg.evaluate(BURST, [-40, 30]); pg.wait_for_timeout(450); ok(st()['cur'] == 2, L + ' burst up -> slide 3')
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300); ok(st()['cur'] == 3, L + ' ArrowRight -> slide 4')
            pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(300); ok(st()['cur'] == 2, L + ' ArrowLeft -> slide 3')
        else:  # a short deck: one gesture each way is all there is room to test
            pg.evaluate(BURST, [-40, 30]); pg.wait_for_timeout(450); ok(st()['cur'] == 0, L + ' burst up -> slide 1')
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300); ok(st()['cur'] == 1, L + ' ArrowRight -> slide 2')
        pg.keyboard.press('End'); pg.wait_for_timeout(300)
        ok(st()['cur'] == n - 1, L + ' End -> last slide')
        pg.keyboard.press('Home'); pg.wait_for_timeout(1200)
        s = st(); ok(s['nact'] == 1 and s['scroll'] == 0, L + f' exactly one active slide, page not scrolled ({s})')
        ok(not errs, L + f' no page errors {errs[:2]}')
        pg.close()
    buttons(b, url)
    # scenes: play on arriving forwards, pressing next skips them, they don't play on the way back, R replays them, and
    # they end on the finished slide with nothing left running over it
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(1200)
    on = lambda: pg.evaluate("[...document.querySelectorAll('.slide')].flatMap((s,i)=>s.classList.contains('scene-on')?[i]:[])")
    cur = lambda: pg.evaluate("window.__deck.cur()")
    total = pg.evaluate("document.querySelectorAll('.slide').length")
    clash = pg.evaluate("[...document.querySelectorAll('.slide')].flatMap((s,i)=>s.dataset.scene==='clash'?[i+1]:[])")
    ok(not clash, f'scenes: at most one per slide (more than one on {clash})' if clash else 'scenes: at most one per slide')
    for i in pg.evaluate("[...document.querySelectorAll('.slide')].flatMap((s,i)=>s.dataset.scene===''?[i]:[])"):
        L = f'scene on slide {i + 1}:'
        if i > 0:
            pg.evaluate(f'window.__deck.go({i - 1})'); pg.wait_for_timeout(300); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(700)
            ok(on() == [i], L + f' plays on arriving forwards ({on()})')
        if i < total - 1:
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(250); ok(cur() == i + 1 and i not in on(), L + ' next skips it and moves one slide')
            pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(700); ok(cur() == i and on() == [], L + ' is quiet on the way back')
        pg.keyboard.press('r'); pg.wait_for_timeout(700); ok(on() == [i], L + ' R replays it')
        pg.evaluate("dispatchEvent(new Event('beforeprint'))")
        r = pg.evaluate("""()=>{const s=document.querySelector('.slide.active');return {on:s.classList.contains('scene-on'),
          hidden:[...s.querySelectorAll('.a')].filter(e=>+getComputedStyle(e).opacity<.99).length,
          counts:[...s.querySelectorAll('.count')].filter(e=>!e.textContent.replace(/[^0-9.]/g,'').startsWith(String(Math.abs(parseFloat(e.dataset.to))))).length}}""")
        ok(r == {'on': False, 'hidden': 0, 'counts': 0}, L + f' printing catches it finished ({r})')
        pg.keyboard.press('r'); pg.wait_for_timeout(700)
        try: pg.wait_for_function("!document.querySelector('.scene-on')", timeout=15000)
        except Exception: pass
        pg.wait_for_timeout(2800)
        left = pg.evaluate("""()=>{const s=document.querySelector('.slide.active');
          return {on:s.classList.contains('scene-on'),hidden:[...s.querySelectorAll('.a')].filter(e=>+getComputedStyle(e).opacity<.99).length,
            over:[...s.querySelectorAll('.opener,.full,.crowd-cv')].filter(e=>getComputedStyle(e).display!=='none').length,
            chrome:+getComputedStyle(document.getElementById('chrome')||s).opacity}}""")
        ok(left == {'on': False, 'hidden': 0, 'over': 0, 'chrome': 1}, L + f' ends on the finished slide ({left})')
    pg_has_buddy = pg.evaluate("!!document.querySelector('.buddy')&&!!document.querySelector('.p-grip')")
    ok(not errs, f'scenes: no page errors {errs[:2]}'); pg.close()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); pg = ctx.new_page()
    pg.goto(url); pg.wait_for_timeout(1200); cur = lambda: pg.evaluate("window.__deck.cur()")
    pg.evaluate(SWIPE, [600, 300]); pg.wait_for_timeout(500); ok(cur() == 1, 'swipe up -> slide 2')
    pg.evaluate(SWIPE, [300, 600]); pg.wait_for_timeout(500); ok(cur() == 0, 'swipe down -> slide 1')
    pg.evaluate(SWIPE, [600, 570]); pg.wait_for_timeout(500); ok(cur() == 0, 'tiny 30px swipe does nothing')
    ctx.close()
    # the buddy on the progress bar (kit/buddy.js), in decks that have one: it can be picked up, put down and dropped, and its face follows
    if total > 2 and pg_has_buddy:
        pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        unknown = []; pg.on('console', lambda m: unknown.append(m.text) if m.text.startswith('buddy.js: no such') else None)
        pg.goto(url); pg.wait_for_timeout(1200)
        bd = lambda: pg.evaluate("(()=>{const e=document.querySelector('.buddy');return {face:e.dataset.face,held:e.classList.contains('by-held'),walk:e.classList.contains('by-walk'),cur:__deck.cur()}})()")
        want = lambda i, auto: pg.evaluate(f"document.querySelectorAll('.slide')[{i}].dataset.mood||'{auto}'")
        spot = lambda: pg.evaluate("(()=>{const r=document.querySelector('.p-grip').getBoundingClientRect(),p=document.getElementById('prog').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+12,l:p.left,w:p.width}})()")
        def pull(to):  # pick it up by the head and carry it to a slide
            s = spot(); pg.mouse.move(s['x'], s['y']); pg.mouse.down(); pg.mouse.move(s['l'] + s['w'] * to / (total - 1), s['y'], steps=12)
        ok(bd()['face'] == want(0, 'sleepy'), f'buddy: its first face ({bd()})')
        # the name and every item asked for in data-buddy and data-wear are really drawn: a name nobody knows would quietly become a cat, or nothing
        got = pg.evaluate("(()=>{const p=document.getElementById('prog').dataset,e=document.querySelector('.buddy');return {asked:p.buddy,drawn:e.dataset.char,wear:(p.wear||'').split(/[\\s,]+/).filter(Boolean),on:e.querySelectorAll('.by-front>*,.by-behind>*').length}})()")
        ok(got['asked'] == got['drawn'] and not unknown, f"buddy: it is the one asked for, in the clothes asked for ({got}{', unknown: ' + unknown[0] if unknown else ''})")
        if got['wear']: ok(got['on'] > 0, f"buddy: its clothes are drawn ({got})")
        mid = total // 2; pull(mid); r = bd(); ok(r['held'] and r['cur'] == 0, f'buddy: picked up by the head, it is held and the slide stays ({r})')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200); r = bd(); pg.mouse.up(); ok(not r['held'] and r['cur'] == 0, f'buddy: Escape puts it back ({r})')
        pg.wait_for_timeout(1000); pull(mid); pg.mouse.up(); pg.wait_for_timeout(1600); r = bd()
        ok(r['cur'] == mid and not r['held'] and not r['walk'], f'buddy: dropped on slide {mid + 1}, the deck goes there and it stands still ({r})')
        s = spot(); pg.mouse.move(s['x'], s['y']); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(100); r = bd(); ok(r['face'] == 'love' and r['cur'] == mid, f'buddy: a click is a pat and does not move the deck ({r})')
        pg.keyboard.press('End'); pg.wait_for_timeout(1600); r = bd(); ok(r['face'] == want(total - 1, 'party'), f'buddy: its last face ({r})')
        # the drawing, not its 76px box: a flag or a balloon sticks out past the box
        over = pg.evaluate("(()=>{const a=document.querySelector('.buddy svg>g').getBoundingClientRect(),c=document.getElementById('count').getBoundingClientRect();return a.right>c.left&&a.left<c.right&&a.bottom>c.top&&a.top<c.bottom})()")
        ok(not over, 'buddy: does not cover the slide counter at the end of the bar'); ok(not errs, f'buddy: no page errors {errs[:2]}'); pg.close()
    # reduced motion: everything visible quickly, counters at final value, no line drawing, no travelling dots, no auto-cycle
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); pg = ctx.new_page()
    pg.goto(url); pg.wait_for_timeout(1000)
    n = pg.evaluate("document.querySelectorAll('.slide').length")
    for i in range(n):
        pg.evaluate(f"window.__deck.go({i})"); pg.wait_for_timeout(500)
        r = pg.evaluate("""()=>{const s=document.querySelector('.slide.active');
          const hidden=[...s.querySelectorAll('.a')].filter(e=>+getComputedStyle(e).opacity<.99).length;
          const counts=[...s.querySelectorAll('.count')].map(e=>[e.textContent,e.dataset.to]);
          const drawing=[...s.querySelectorAll('.draw')].filter(p=>p.getAnimations().length).length;
          const dots=s.querySelectorAll('animateMotion').length;
          const scene=document.querySelectorAll('.scene-on').length;
          return {hidden,counts,drawing,dots,scene}}""")
        # the shown text starts with the final value once any sign or prefix is set aside (+, −, -, ≈, currency);
        # a typographic minus (U+2212) in data-pre is a correct counter, not a failure
        cnt_ok = all(c[0].replace('%', '').replace(',', '').strip().lstrip('+−-≈£$€~ ').startswith(str(abs(float(c[1]))).rstrip('0').rstrip('.')) for c in r['counts'])
        ok(r['hidden'] == 0 and r['drawing'] == 0 and r['dots'] == 0 and r['scene'] == 0 and cnt_ok, f'reduced motion slide {i+1}: {r}')
    if pg_has_buddy:
        pg.evaluate('window.__deck.go(1)'); pg.wait_for_timeout(100)
        moving = pg.evaluate("document.querySelector('.buddy').getAnimations({subtree:true}).filter(a=>a.playState==='running'&&a.effect.getComputedTiming().duration>20).length")
        ok(moving == 0, f'reduced motion: the buddy changes its face and nothing else moves ({moving} running)')
    ctx.close(); b.close()
print('\nALL PASS' if not fails else f'\n{len(fails)} FAIL: {fails}')
sys.exit(1 if fails else 0)
