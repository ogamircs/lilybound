from qa import *
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome');p=launch(b,390,844,True,False)
    c=p.context.new_cdp_session(p)
    def swipe(dx,dy):
        r=p.locator('.current').bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
        for t,a in [('touchStart',0),('touchMove',.25),('touchMove',.67),('touchMove',1),('touchEnd',1)]:
            c.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[dict(x=x+a*dx,y=y+a*dy)] if t!='touchEnd' else []))
    swipe(-86,0);assert text(p,'#gathered')=='1'
    p.wait_for_timeout(380);swipe(0,-92);assert text(p,'#gathered')=='2'
    p.wait_for_timeout(380);p.tap('#undo');assert text(p,'#gathered')=='1'
    p.tap('#hint');p.tap('.suggest');assert text(p,'#gathered')=='2'
    p.tap('#reset');p.tap('#levels');p.tap('[data-level="23"]');p.wait_for_timeout(340)
    while not p.locator('#wake').count():
        p.keyboard.press('h');assert p.locator('.suggest.legal').count()==1
        p.tap('.suggest')
    assert text(p,'#gathered')==text(p,'#total');p.wait_for_timeout(1540);pic(p,'lateWin')
    p.tap('#replay');assert text(p,'#gathered')=='0';p.tap('#help');p.tap('#gotIt');p.close()
    q=b.new_page();q.on('pageerror',lambda e:errors.append(str(e)));q.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('storage denied')}})");q.goto(game.as_uri());q.keyboard.press('s');assert text(q,'#gathered')=='1';q.keyboard.press('a');assert text(q,'#gathered')=='2';q.keyboard.press('r');assert text(q,'#gathered')=='0'
    b.close();assert not errors,errors
    print('PASS: actual touch gestures, undo, hints through level 24, replay, dismiss help, WASD with storage blocked')
