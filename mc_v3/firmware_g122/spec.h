// shared spectrum front end for host tools: identical to the firmware hook (blackman-harris 512, hop 512, 2 x (dB - 20))
#pragma once
#include <math.h>
#include <stdint.h>
#include <complex>
#include <vector>
static void layFft(std::vector<std::complex<float>>& a){ const int n=a.size(); for(int i=1,j=0;i<n;i++){int b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j)std::swap(a[i],a[j]);}
 for(int len=2;len<=n;len<<=1){float ang=-2*M_PI/len;std::complex<float> w(cosf(ang),sinf(ang));for(int i=0;i<n;i+=len){std::complex<float> u(1,0);for(int j=0;j<len/2;j++){auto x=a[i+j],y=a[i+j+len/2]*u;a[i+j]=x+y;a[i+j+len/2]=x-y;u*=w;}}}}
static inline uint8_t layQ(float mag){ float db=20.0f*log10f(mag+1e-3f); float v=2.0f*(db-20.0f); return (uint8_t)(v<0?0:(v>255?255:v+0.5f)); }
static void laySpec(const int16_t* x,uint8_t* out){ static float w[512]; static bool d=false; if(!d){for(int i=0;i<512;i++){float t=2*M_PI*i/511;w[i]=0.35875f-0.48829f*cosf(t)+0.14128f*cosf(2*t)-0.01168f*cosf(3*t);}d=true;}
 std::vector<std::complex<float>> a(512); float m=0; for(int i=0;i<512;i++)m+=x[i]; m/=512; for(int i=0;i<512;i++)a[i]=std::complex<float>((x[i]-m)*w[i],0); layFft(a);
 for(int i=0;i<64;i++) out[i]=layQ(std::abs(a[i+1])); }
