from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
shots=root/'checks'/'screenshots';shots.mkdir(exist_ok=True, parents=True)
game=root/'Lilybound.html'
errors=[]

def launch(b, w=1280,h=800,touch=False,reduced=True):
    page=b.new_page(viewport={'width':w,'height':h},has_touch=touch,reduced_motion='reduce' if reduced else 'no-preference')
    page.set_default_timeout(2200)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('request',lambda r:errors.append('External request '+r.url) if r.url.startswith('http') else None)
    page.goto(game.as_uri() if game.exists() else 'about:blank');page.evaluate('document.fonts.ready')
    return page

def pic(p,name):p.screenshot(path=shots/(name+'.png'))
def text(p,s):return p.locator(s).inner_text()
def cell(n):return '[data-i="'+str(n)+'"]'
def opening(b):
    p=launch(b);assert not errors,errors
    assert p.locator('#board .tile').count()==10,'Expected the first pond with ten occupied tiles'
    assert text(p,'#title')=='First Hop'
    assert p.locator('.tile.legal').count()==2
    assert text(p,'#gathered')=='0' and text(p,'#total')=='8'
    assert p.locator(cell(9)+' .frog').count()==1
    pic(p,'opening');p.close(); print('PASS: offline first board, legal highlights, frog, counter')

def controls(b):
    p=launch(b,reduced=False);p.click(cell(3));locked=text(p,'#tip')
    assert 'lotus' in locked.lower() and 'firefl' in locked.lower()
    p.keyboard.press('ArrowUp');up=text(p,'#tip')
    p.keyboard.press('ArrowLeft');p.keyboard.press('ArrowRight')
    # Count the feedback pulses, not the permanent CSS glow on legal pads.
    pulsed=p.locator('.ring').evaluate_all('''rings=>rings.filter(r=>
        r.getAnimations().some(a=>!(a instanceof CSSAnimation))).map(r=>+r.closest('.tile').dataset.i)''')
    right=text(p,'#tip')
    assert 'no pad' in up.lower() and 'no pad' in right.lower() and pulsed==[0,12],(up,right,pulsed)
    for key in ('ArrowUp','ArrowRight','ArrowRight'):p.keyboard.press(key)
    assert text(p,'#tip')==locked and text(p,'#gathered')=='3','Facing the locked lotus'
    p.keyboard.press('r');p.emulate_media(reduced_motion='reduce')
    p.click(cell(8));assert text(p,'#gathered')=='1','A hop must collect a firefly'
    assert not p.locator(cell(9)).count() and p.locator(cell(8)+' .frog').count()==1
    p.keyboard.press('ArrowUp');assert text(p,'#gathered')=='2'
    p.reload();assert text(p,'#gathered')=='2','Reload should keep progress'
    p.keyboard.press('z');assert text(p,'#gathered')=='1'
    p.click('#undo');assert text(p,'#gathered')=='0'
    p.click('#hint');assert p.locator('.legal.suggest').count()==1
    p.click('.suggest');p.click('#reset');assert text(p,'#gathered')=='0'
    p.click('#sound');assert p.locator('#sound').get_attribute('aria-label')=='Enable sound'
    p.reload();assert p.locator('#sound').get_attribute('aria-label')=='Enable sound'
    p.click('#sound');assert p.locator('#sound').get_attribute('aria-label')=='Mute sound'
    for n in (13,15,7,6,2,0,8,12):p.click(cell(n))
    assert 'undo' in text(p,'#tip').lower();pic(p,'stuck')
    p.click('#hint');assert 'undo' in text(p,'#tip').lower()
    p.click('#undo');p.click('#hint');assert 'undo' in text(p,'#tip').lower()
    p.keyboard.press('r');assert text(p,'#gathered')=='0'
    print('PASS: click, keys, undo, blocked lotus, trap, hint, restart, reload, audio toggle')
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome');tasks=sys.argv[1:] or ['opening']
        for task in tasks:globals()[task](b)
        b.close();assert not errors,errors
