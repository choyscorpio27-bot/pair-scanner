import sys,subprocess,io
from playwright.sync_api import sync_playwright
def pg(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':540,'height':960},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8766/'+(__import__('os').environ.get('F','film3.html')));g.evaluate('Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())])');g.evaluate("Promise.all(['400 20px I','600 20px I','800 20px S'].map(f=>document.fonts.load(f)))");return b,g
with sync_playwright() as p:
    b,g=pg(p)
    if sys.argv[1]=='still':
        from PIL import Image
        T=[float(x) for x in sys.argv[2:]];W=Image.new('RGB',(len(T[:6])*400,((len(T)-1)//6+1)*711))
        for i,t in enumerate(T):
            g.evaluate(f'render({t})');W.paste(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=92))).resize((394,700)),(i%6*400,i//6*711))
        W.save('still.png')
    else:
        a,z,out=float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
        f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','20','-preset','medium','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','tmp_'+out],stdin=subprocess.PIPE)
        kk=img=None;c=0
        for n in range(round(a*30),round(z*30)):
            k=g.evaluate(f'render({n/30})')
            if k!=kk or img is None:img=g.screenshot(type='jpeg',quality=92);kk=k;c+=1
            f.stdin.write(img)
        print('drawn',c)
        f.stdin.close()
        if f.wait()==0:
            import os;os.rename('tmp_'+out,out);print('done',out)
    b.close()
