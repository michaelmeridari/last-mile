import numpy as np
from PIL import Image
S=512
def ld(n):return np.asarray(Image.open(f'/tmp/fab2/{n}.png').resize((S,S),Image.LANCZOS)).astype(float)/255
def height(n):
  m=ld(n);nx=m[...,0]*2-1;ny=m[...,1]*2-1;nz=np.maximum(m[...,2]*2-1,.2);p=-nx/nz;q=ny/nz;p-=p.mean();q-=q.mean()
  fx=np.fft.fftfreq(S)[None,:]*2*np.pi;fy=np.fft.fftfreq(S)[:,None]*2*np.pi;d=fx**2+fy**2;d[0,0]=1
  H=(-1j*fx*np.fft.fft2(p)-1j*fy*np.fft.fft2(q))/d;H[0,0]=0;H*=np.exp(-.5*(0.0/(d))) if 0 else 1;r=np.sqrt(d);H*=r/(r+.12);return np.real(np.fft.ifft2(H))
def lum(n):
  l=ld(n)@np.array([.3,.59,.11]);F=np.fft.fft2(np.log(l+.02));f=np.sqrt(np.fft.fftfreq(S)[None,:]**2+np.fft.fftfreq(S)[:,None]**2);F*=f/(f+.01);return np.real(np.fft.ifft2(F))
def nm(a):a=a-a.mean();return a/a.std()
def hp(a,c):
  F=np.fft.fft2(a);f=np.sqrt(np.fft.fftfreq(S)[None,:]**2+np.fft.fftfreq(S)[:,None]**2);F*=f**2/(f**2+c*c);return np.real(np.fft.ifft2(F))
ar=ld('leather2')
ch=[nm(lum('linen0'))*.8+nm(height('linen1'))*.45, nm(hp(ar[...,0],.03))*.9-nm(hp(ar[...,1],.03))*.5+nm(hp(ld('leather0')[...,0],.004))*.25, nm(height('boucle1'))]
o=np.stack([np.clip(.5+nm(c)*.165,0,1) for c in ch],-1)
im=Image.fromarray((o*255+.5).astype('uint8'));im.save('img/photo/cloth.jpg',quality=88,subsampling=0)
W=Image.new('L',(1200,400))
for i in range(3):W.paste(im.split()[i].crop((0,0,400,400)),(i*400,0))
W.save('/tmp/m.jpg')
