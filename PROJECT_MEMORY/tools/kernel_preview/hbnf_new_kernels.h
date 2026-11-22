// ===== HBNF new kernels (g57 candidates). Layered sines + noise, palette-ramp colour, interference highlights. =====
static inline float hbSmooth(float a,float b,float v){ float t=(v-a)/(b-a); t=t<0?0:(t>1?1:t); return t*t*(3.0f-2.0f*t); }
void Aurora_Curtains() {
  get_ready();
  timings.master_speed = 0.01; timings.ratio[0]=0.07; timings.ratio[1]=0.11; timings.ratio[2]=0.05; timings.ratio[3]=0.09;
  timings.offset[1]=10; timings.offset[2]=20; timings.offset[3]=30;
  calculate_oscillators(timings);
  static const float C[3][3]={{0.10f,1.00f,0.45f},{0.00f,0.62f,1.00f},{0.62f,0.18f,1.00f}};
  const float cap=1.05f+0.25f*move.directional[3];            // whitecap threshold drifts
  for (int x=0;x<num_x;x++) for (int y=0;y<num_y;y++) {
    const float u=(float)x/(num_x-1), v=(float)y/(num_y-1);
    float r=0,g=0,b=0,tot=0;
    for (int L=0;L<3;L++) {
      const float warp=1.6f*sinf(u*5.0f+move.linear[3]*(0.6f+0.2f*L));
      const float ray=0.5f+0.5f*sinf(u*(3.0f+1.9f*L)+move.linear[L]*2.2f+warp);
      const float base=0.30f+0.28f*sinf(move.linear[L]*0.9f+L*2.1f+u*2.0f);   // curtain hem height wanders
      const float hem=hbSmooth(base-0.20f,base+0.55f,1.0f-v)*(0.35f+0.65f*(1.0f-v));                 // bright at top, dies downward
      const float n=0.5f+0.5f*pnoise(u*4.0f+L*7.0f,v*2.2f,move.linear[L]*0.8f);
      const float rp=ray*ray*ray; const float a=hem*(0.06f+0.94f*rp)*(0.5f+0.5f*n);
      r+=a*C[L][0]; g+=a*C[L][1]; b+=a*C[L][2]; tot+=a; }
    float k=215.0f;
    float R=r*k,G=g*k,B=b*k;
    if (tot>cap) { float w=(tot-cap)*90.0f; R+=w*0.85f; G+=w; B+=w*0.9f; }  // interference whitecaps
    pixel.red=R; pixel.green=G; pixel.blue=B; pixel=rgb_sanity_check(pixel); setPixelColor(x,y,pixel); } }
void Ripple_Interference() {
  get_ready();
  timings.master_speed=0.01; timings.ratio[0]=0.06; timings.ratio[1]=0.08; timings.ratio[2]=0.05; timings.ratio[3]=0.20;
  timings.offset[1]=7; timings.offset[2]=19;
  calculate_oscillators(timings);
  float sx[3],sy[3];
  for (int i=0;i<3;i++){ sx[i]=15.5f+12.0f*sinf(move.linear[i]*1.0f+i*2.1f); sy[i]=7.5f+5.5f*cosf(move.linear[(i+1)%3]*0.9f+i*1.3f); }
  const float t=move.linear[3]*3.0f;
  for (int x=0;x<num_x;x++) for (int y=0;y<num_y;y++) {
    float s=0; for (int i=0;i<3;i++){ float dx=x-sx[i],dy=(y-sy[i])*1.35f; s+=cosf(sqrtf(dx*dx+dy*dy)*0.85f-t+i*1.7f); }
    float n=(s+3.0f)/6.0f; float bri=n*n*(3.0f-2.0f*n);
    float R=0.55f+0.45f*sinf(s*1.1f+0.0f), G=0.55f+0.45f*sinf(s*1.1f+2.1f), B=0.55f+0.45f*sinf(s*1.1f+4.2f);
    float lift=bri*bri;                               // keep troughs dark, crests rich
    float v=235.0f*lift+8.0f*bri;
    float hi=s>2.1f?(s-2.1f)/0.9f:0.0f;               // constructive-interference highlight
    pixel.red=R*v+hi*110.0f; pixel.green=G*v+hi*110.0f; pixel.blue=B*v+hi*120.0f;
    pixel=rgb_sanity_check(pixel); setPixelColor(x,y,pixel); } }
void Ember_Drift() {
  get_ready();
  timings.master_speed=0.01; timings.ratio[0]=0.09; timings.ratio[1]=0.05; timings.ratio[2]=0.07;
  timings.offset[1]=11; timings.offset[2]=23;
  calculate_oscillators(timings);
  for (int x=0;x<num_x;x++) for (int y=0;y<num_y;y++) {
    const float fx=x*0.17f, fy=y*0.23f+move.linear[0]*0.9f;    // field rises
    const float n1=pnoise(fx,fy,move.linear[1]);
    const float n2=pnoise(fx*2.1f+n1*1.6f,fy*2.1f,move.linear[2]*1.4f);
    float h=0.36f+0.62f*(0.65f*n1+0.35f*n2);
    h*=0.35f+0.95f*(float)y/(num_y-1);                         // hotter toward the bottom
    h=h<0?0:(h>1?1:h);
    h=hbSmooth(0.20f,0.92f,h);
    float R=h*3.0f,G=(h-0.33f)*2.4f,B=(h-0.78f)*3.2f; R=R>1?1:(R<0?0:R); G=G>1?1:(G<0?0:G); B=B>1?1:(B<0?0:B);
    pixel.red=R*245.0f; pixel.green=G*205.0f; pixel.blue=B*160.0f+ (h>0.2f?0:0);
    pixel=rgb_sanity_check(pixel); setPixelColor(x,y,pixel); } }
void Orbit_Petals() {
  get_ready();
  timings.master_speed=0.01; timings.ratio[0]=0.05; timings.ratio[1]=0.07; timings.ratio[2]=0.04; timings.ratio[3]=0.06;
  timings.offset[1]=13; timings.offset[2]=29; timings.offset[3]=5;
  calculate_oscillators(timings);
  const float petals=5.0f+1.0f*floorf(move.linear[3]*0.25f-floorf(move.linear[3]*0.25f/3.0f)*3.0f); // 5..7 slow morph
  for (int x=0;x<num_x;x++) for (int y=0;y<num_y;y++) {
    const float th=polar_theta[x][y], d=distance[x][y];
    const float lobe=cosf(petals*(th+move.radial[0])+2.2f*sinf(d*0.33f-move.linear[1]*2.0f));
    const float env=1.0f-hbSmooth(6.0f,19.0f,d);
    const float petal=powf(lobe>0?lobe:0,1.6f)*env;
    const float ring=0.5f+0.5f*cosf(d*0.75f-move.linear[2]*5.0f);
    const float core=hbSmooth(5.0f,0.0f,d);
    float R=0.5f+0.5f*sinf(d*0.22f+move.linear[3]),G=0.5f+0.5f*sinf(d*0.22f+move.linear[3]+2.1f),B=0.5f+0.5f*sinf(d*0.22f+move.linear[3]+4.2f);
    float v=210.0f*petal+55.0f*ring*env*ring+160.0f*core*core;
    pixel.red=R*v+core*50.0f; pixel.green=G*v+core*50.0f; pixel.blue=B*v+core*60.0f;
    pixel=rgb_sanity_check(pixel); setPixelColor(x,y,pixel); } }
