from qa import *
sizes=[(320,568),(360,640),(390,844),(430,932),(512,721),(640,680),(744,882),(800,600),(820,1180),(844,390),(640,360),(932,430),(1024,620),(1280,720),(1440,900),(1920,1080)]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome');p=launch(b,390,844,True,False)
    fails=[]
    for w,h in sizes:
        p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(100)
        for lev in [0,13,23]:
            if lev!=0 or w!=320:
                p.evaluate('i=>{document.querySelector("#levels").click(); document.querySelector(`[data-level="${i}"]`).click()}',lev)
            status=p.evaluate('''()=>{const r=s=>document.querySelector(s).getBoundingClientRect(), o=[];
            const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
            for(const sel of ['.heading','#board','#tip','#hint','#reset','#undo','#help','nav','.brand']){const a=r(sel);if(a.top<0||a.left<0||a.bottom>innerHeight||a.right>innerWidth)o.push('offscreen: '+sel)}
            for(const [a,b] of [['.heading','nav'],['.heading','#tip'],['.heading','.brand'],['.heading','#board'],['#board','#tip'],['nav','.brand']])if(overlap(r(a),r(b)))o.push(a+' vs '+b);
            return {bad:o,cell:Math.round(r('.tile').height),w:Math.round(r('#board').width)}}''')
            if status['bad']:fails.append((w,h,lev+1,status))
            if lev==23:print(w,h,'board',status['w'],'cell',status['cell'])
            if (w,h,lev) in ((320,568,0),(390,844,23),(640,360,0),(844,390,13),(640,680,0),(1440,900,0),(1024,620,13),(800,600,0)):
                p.wait_for_timeout(350);pic(p,f'size{w}x{h}-{lev+1}')
    b.close();print('Layout concerns:',fails);assert not errors,errors;assert not fails
    print('PASS:',len(sizes),'viewport sizes x 3 boards')
