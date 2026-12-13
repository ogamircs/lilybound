from qa import *
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome');p=launch(b)
    dims=[(320,568),(360,640),(360,740),(375,610),(390,844),(480,630),(520,690),(568,320),(600,540),(640,680),(700,640),(780,710),(770,950),(812,375),(880,540),(900,768),(1000,670),(1300,820)]
    issues=[]
    for w,h in dims:
        p.set_viewport_size({'width':w,'height':h})
        for i in [0,8,13]:
            infos=p.evaluate('''i=>{document.querySelector('#levels').click();document.querySelector(`[data-level="${i}"]`).click();const r=s=>document.querySelector(s).getBoundingClientRect();let issues=[];const over=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
            if(r('#hint').bottom>innerHeight-8)issues.push('bottom margin '+(innerHeight-r('#hint').bottom));
            if(over(r('#tip'),r('.heading')))issues.push('tip overlaps heading');
            if(over(r('.heading'),r('nav')))issues.push('header overlap');
            if(r('#board').top<r('nav').bottom&&over(r('nav'),r('#board')))issues.push('menu over board');
            if(r('#hint').right>innerWidth-4)issues.push('right clip');
            if(r('.tile').height<42)issues.push('hit area '+r('.tile').height);return issues}''',i)
            if infos:issues.append([w,h,i+1,infos])
    print(issues);b.close();assert not issues
    print('PASS: header, touch sizes, control spacing on',len(dims),'viewports x 3 levels')
