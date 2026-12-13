from qa import *
def run(b,all_levels):
    p=launch(b,1280,800) if all_levels else launch(b,390,844,True,False)
    def act(s):
        if all_levels:p.click(s)
        else:p.tap(s)
    act('#help');assert p.locator('dialog[open]').count()==1,'Help should open from the game'
    assert 'first pad' in text(p,'dialog').lower();p.wait_for_timeout(230);pic(p,'help');p.keyboard.press('Escape')
    act('#levels');assert p.locator('.mapTile').count()==24;p.wait_for_timeout(230);pic(p,'map');act('[data-level="8"]')
    assert text(p,'#title')=='Double Take';assert p.locator('.bug.extra').count()==1
    pic(p,'doubles');act(cell(2));assert text(p,'#gathered')=='1'
    act(cell(17));assert p.locator(cell(2)+' .bug').count()==1
    act('#levels');act('[data-level="0"]');assert text(p,'#gathered')=='0'
    act('#levels');act('[data-level="8"]');assert text(p,'#gathered')=='2';act('#reset')
    act('#levels');act('[data-level="0"]')
    if not all_levels:
        for n in (13,15,7,6,2,0,8,12):act(cell(n))
        act('#rewind');assert p.locator(cell(12)+'.suggest').count()==1
        act('#reset')
    cycles=24 if all_levels else 1
    total_hops=0
    for i in range(cycles):
        route=p.evaluate('''i=>{const s=Pond.levels[i];return Pond.solve({...s,pos:s.start})}''',i)
        assert text(p,'#total')==str(len(route)-1)
        if i in (8,16,23):pic(p,'board'+str(i+1))
        for j,n in enumerate(route):
            assert p.locator(cell(n)+'.legal').count()==1,(i,n,j)
            if all_levels:p.locator(cell(n)).evaluate('(el)=>el.click()')
            else:act(cell(n))
            assert text(p,'#gathered')==str(min(j+1,len(route)-1)),(i,j)
        total_hops+=len(route)
        assert p.locator('#wake').count()==1 and p.locator('#next').is_visible()
        if i==0:
            p.wait_for_timeout(1400);pic(p,'cleared'+('' if all_levels else 'phone'));p.reload();assert p.locator('#next').is_visible()
        if i<23:act('#next')
        else:
            assert '24' in text(p,'#tip');pic(p,'finish');act('#next');assert p.locator('.mapTile.done').count()==24
            act('[data-level="0"]');assert text(p,'#gathered')=='0'
    print('PASS:',cycles,'puzzles,',total_hops,'hops. Touch' if not all_levels else 'hops. Desktop', 'mode, map, help, restore, layered pads, win, advance.');p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome');run(b,True);run(b,False);b.close();assert not errors,errors
