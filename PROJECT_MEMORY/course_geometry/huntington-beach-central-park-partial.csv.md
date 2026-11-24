# HBNF course geometry — partial coordinate and elevation capture

Status: incomplete snapshot captured read-only on 2026-11-24. Not a complete course map; do not use for final layouts or routing yet.

UDisc Map Manager overview reports 40 tees and 69 target positions; the scope of those counts relative to temporary Glo is not reconciled in this capture. The separate Glo page lists 14 tees and 10 target positions. This file contains 90 records: 83 points grouped under main-course feature IDs and 7 Glo targets. Thus 17 Glo points are still pending (14 tees and 3 targets), as the owner has deferred them. Main-course completeness is also unresolved; do not infer it from overview arithmetic. Main-course coordinate values preserve the Advanced fields as read; Glo values preserve the displayed precision. No Map Manager edits or saves were made.

Elevation: USGS The National Map Elevation Point Query Service (EPQS), queried per coordinate in meters, 2026-11-24. API: https://epqs.nationalmap.gov/v1/json. All 90 lookups succeeded; raster ID 60725; reported raster resolution 1 m. Values across these 90 points range 0.62–12.90 m (mean 10.33 m). This is coarse terrain context, not a surveyed grade model; don't infer precise throw slope from short-distance differences.

```csv
feature_id,point_type,point_id,label,latitude,longitude,coordinate_source,elevation_m,epqs_resolution_m,epqs_raster_id,elevation_source
rflz,targets,nKLW,A,33.6992744,-118.0076059,UDisc Advanced coordinates,11.869963646,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
rflz,targets,bbaN,B,33.6993058,-118.0078413,UDisc Advanced coordinates,11.588732719,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
rflz,targets,9Mfd,C,33.6992078,-118.0079695,UDisc Advanced coordinates,11.650903702,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
rflz,targets,7MoX,D,33.6991983,-118.0082897,UDisc Advanced coordinates,11.810921669,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
rflz,targets,pin_zr1dea5aahcpd65s67k1y3wm,E,33.6990967,-118.0078901,UDisc Advanced coordinates,11.89404583,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
rflz,tees,Av9h,Main,33.6991875,-118.0069945,UDisc Advanced coordinates,12.194405556,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
jeeP,targets,rPlT,A,33.6994731,-118.0085578,UDisc Advanced coordinates,4.448410511,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
jeeP,targets,3vsF,B,33.6993676,-118.0086117,UDisc Advanced coordinates,6.213129044,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
jeeP,targets,qE3q,C,33.6993368,-118.0085891,UDisc Advanced coordinates,7.502409935,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
jeeP,tees,DsgO,Main,33.6994932,-118.0075392,UDisc Advanced coordinates,6.317343712,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
jeeP,tees,MbYm,Short,33.69940568770038,-118.00813281708321,UDisc Advanced coordinates,6.402378082,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
3XO3,targets,yZEL,A,33.6988521,-118.0086202,UDisc Advanced coordinates,6.848584175,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
3XO3,targets,ZIwJ,B,33.6988334,-118.0086595,UDisc Advanced coordinates,5.677721024,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
3XO3,targets,749W,C,33.69876712116718,-118.00866027487041,UDisc Advanced coordinates,5.338159084,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
3XO3,targets,5f5N,D,33.698728,-118.0086126,UDisc Advanced coordinates,6.618159294,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
3XO3,tees,Uymn,Main,33.6993959,-118.0088784,UDisc Advanced coordinates,2.881349325,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
3XO3,tees,Smos,Short,33.699250950855955,-118.0088155597708,UDisc Advanced coordinates,2.943562031,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
PNWY,targets,S0tQ,A,33.698488,-118.0089848,UDisc Advanced coordinates,6.254868507,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
PNWY,targets,pIRP,B,33.6983306,-118.0091414,UDisc Advanced coordinates,6.18846941,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
PNWY,targets,Cpdp,C,33.6982131,-118.0090868,UDisc Advanced coordinates,8.837119102,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
PNWY,tees,fx1E,Main,33.6990287,-118.008842,UDisc Advanced coordinates,2.812548637,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
PNWY,tees,DagR,Short,33.69890608169264,-118.00885109665376,UDisc Advanced coordinates,2.765998125,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
6zbN,targets,Jzmc,A,33.6981393,-118.0093705,UDisc Advanced coordinates,7.727498531,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
6zbN,targets,lyGk,B,33.6980805254952,-118.00943247085937,UDisc Advanced coordinates,8.675992012,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
6zbN,targets,R3zZ,C,33.6980537,-118.0095018,UDisc Advanced coordinates,8.476535797,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
6zbN,tees,R5FP,Main,33.6987055,-118.0093397,UDisc Advanced coordinates,0.616428673,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
6zbN,tees,9vMS,Short,33.698389855921064,-118.00941892732224,UDisc Advanced coordinates,2.011260986,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
D0OQ,targets,b435,A,33.6983133,-118.0088145,UDisc Advanced coordinates,12.457369804,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
D0OQ,targets,ivH2,B,33.6984114,-118.0086391,UDisc Advanced coordinates,12.411034584,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
D0OQ,targets,erz5au2hm1hsyncpwtg7ap3m,C,33.698294,-118.0089476,UDisc Advanced coordinates,11.484427452,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
D0OQ,tees,HY58,Main,33.6978367,-118.0095339,UDisc Advanced coordinates,9.386992455,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
znrL,targets,mlki,A,33.698610491169234,-118.00761050391445,UDisc Advanced coordinates,11.940024376,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
znrL,targets,8twa,B,33.6985986,-118.0073849,UDisc Advanced coordinates,11.926288605,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
znrL,targets,2Jw7,C,33.698561,-118.0072669,UDisc Advanced coordinates,12.029091835,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
znrL,tees,Ynk3,Main,33.6985416,-118.0084835,UDisc Advanced coordinates,12.208293915,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
znrL,tees,qYVq,Short,33.69847917351733,-118.00826719211773,UDisc Advanced coordinates,12.068735123,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
k2cf,targets,qe4S,A,33.69882862255034,-118.00813673964089,UDisc Advanced coordinates,12.058596611,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
k2cf,targets,do45,B,33.6987629,-118.0083299,UDisc Advanced coordinates,12.062108994,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
k2cf,targets,7UxD,C,33.69877604734076,-118.00849622129441,UDisc Advanced coordinates,11.950731277,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
k2cf,targets,pin_r5mdjfn2aijvp58jejyhcdji,D,33.6988946,-118.0084899,UDisc Advanced coordinates,12.048279762,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
k2cf,targets,pin_sce601boe6zv13tm6bzmwelz,E,33.6989153,-118.008233,UDisc Advanced coordinates,12.094031334,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
k2cf,tees,GTRG,Main,33.6987869,-118.0072374,UDisc Advanced coordinates,12.06712532,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Vsry,targets,6vgQ,A,33.6989542,-118.0074453,UDisc Advanced coordinates,12.168363571,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Vsry,targets,znWv,B,33.6990329,-118.0074277,UDisc Advanced coordinates,12.025033951,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Vsry,targets,lY9y,C,33.6989727,-118.0073674,UDisc Advanced coordinates,12.075183868,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Vsry,tees,1JQf,Main,33.6990162,-118.008461,UDisc Advanced coordinates,12.018654823,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Vsry,tees,6aaF,Short,33.69897825236309,-118.00810799122365,UDisc Advanced coordinates,11.850328445,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
1p9M,targets,lpYI,A,33.6976788,-118.0067948,UDisc Advanced coordinates,11.876716614,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
1p9M,targets,5uSx,B,33.6975972,-118.00685,UDisc Advanced coordinates,11.7786026,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
1p9M,targets,3eq7,C,33.697598,-118.006625,UDisc Advanced coordinates,11.989751816,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
1p9M,targets,pin_uveg30y6ngu8aacpl28gyug4,D,33.6976054,-118.0069105,UDisc Advanced coordinates,11.767618179,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
1p9M,tees,wMqo,Main,33.6984176,-118.006853,UDisc Advanced coordinates,12.409268379,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
1p9M,tees,V05X,Short,33.69829358485765,-118.00673836458705,UDisc Advanced coordinates,12.389300346,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
xUmd,targets,i5HQ,A,33.6975988,-118.0076559,UDisc Advanced coordinates,11.476534843,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
xUmd,targets,0yZj,B,33.697529347184044,-118.00773258972845,UDisc Advanced coordinates,11.417869568,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
xUmd,targets,0BL6,C,33.6975104,-118.0080082,UDisc Advanced coordinates,11.689711571,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
xUmd,tees,7pck,Main,33.6975211,-118.0067308,UDisc Advanced coordinates,11.755205154,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
xUmd,tees,9oVV,Short,33.69768432919206,-118.00704930308146,UDisc Advanced coordinates,11.697216988,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ezga,targets,r6K6,A,33.69759938315096,-118.0079645412865,UDisc Advanced coordinates,11.765165329,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ezga,targets,owUC,B,33.697572,-118.0081867,UDisc Advanced coordinates,12.06519413,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ezga,targets,pin_a92i6v3321a3nms4x8alemxq,C,33.697485881089634,-118.00813814117512,UDisc Advanced coordinates,11.994659424,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ezga,tees,0AK2,Main,33.6977798,-118.0072438,UDisc Advanced coordinates,11.593985558,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ie4R,targets,HBE4,A,33.6975219,-118.00938,UDisc Advanced coordinates,10.261454582,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ie4R,targets,FgsB,B,33.697525766208855,-118.00953779129841,UDisc Advanced coordinates,9.979792595,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ie4R,tees,F63l,Main,33.6975085,-118.0085227,UDisc Advanced coordinates,12.612827301,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
Ie4R,tees,drH8,Short,33.69755209924833,-118.00904883902123,UDisc Advanced coordinates,12.902163506,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
uQRn,targets,xQW4,A,33.69790925561247,-118.0086507043258,UDisc Advanced coordinates,12.304626465,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
uQRn,targets,5fmj,B,33.6979078,-118.0084788,UDisc Advanced coordinates,12.161064148,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
uQRn,tees,eBUv,Main,33.697700679972634,-118.00956534545456,UDisc Advanced coordinates,9.341627121,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
uQRn,tees,2gfV,Short,33.69775055649417,-118.00951884996911,UDisc Advanced coordinates,9.589162827,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
mrpQ,targets,myip,A,33.6977397,-118.0085532,UDisc Advanced coordinates,12.210424423,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
mrpQ,targets,Syax,B,33.6976862,-118.0087951,UDisc Advanced coordinates,12.280143738,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
mrpQ,tees,imrS,Main,33.69803598365755,-118.00781428304283,UDisc Advanced coordinates,11.790850639,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
mrpQ,tees,WSRz,Short,33.697920747945815,-118.00816169751162,UDisc Advanced coordinates,11.796521187,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
hKOs,targets,TMsW,A,33.6980497,-118.0072753,UDisc Advanced coordinates,11.949626923,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
hKOs,targets,eVMb,C,33.69816354460009,-118.00720364789619,UDisc Advanced coordinates,12.017903328,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
hKOs,tees,gijg,Main,33.697608929156075,-118.00843920928375,UDisc Advanced coordinates,12.491049767,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
EAbF,targets,LdUs,A,33.6981178,-118.0084661,UDisc Advanced coordinates,12.335727692,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
EAbF,targets,wud5,B,33.6980334,-118.0086675,UDisc Advanced coordinates,12.649096489,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
EAbF,tees,UUEu,Main,33.6982078,-118.007498,UDisc Advanced coordinates,11.760048866,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
EAbF,tees,qaV0,Short,33.69814862564296,-118.00774709316576,UDisc Advanced coordinates,11.909632683,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
AUNO,targets,1d4k,A,33.6983742,-118.0075961,UDisc Advanced coordinates,11.749539375,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
AUNO,targets,9vGv,B,33.698325480386586,-118.00738647820748,UDisc Advanced coordinates,11.87579155,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
sk3vp9p7a4q559sf2jjmiehm,targets,pin_bbql2ph7e57m6gwzhg0cinzt,Practice 1 (shop),33.69899,-118.0071,UDisc Advanced coordinates,12.22120285,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
sk3vp9p7a4q559sf2jjmiehm,targets,pin_ngsl89cp9nrcvarc1lp0w3yh,Practice 2 (tall),33.69878,-118.007,UDisc Advanced coordinates,12.45513916,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
sk3vp9p7a4q559sf2jjmiehm,targets,pin_tpgg71gbryxk3gg88x3t271a,Practice 3 (long),33.69861,-118.0071,UDisc Advanced coordinates,12.248822212,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
sk3vp9p7a4q559sf2jjmiehm,targets,pin_c8ektcu2fvn9gfdzo0psd8a6,Practice 4 (memorial),33.69825,-118.0066,UDisc Advanced coordinates,12.510108948,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
sk3vp9p7a4q559sf2jjmiehm,targets,pin_x98c3yjakk8mira2qngipyts,New 1 (2),33.6993,-118.0082,UDisc Advanced coordinates,10.948467255,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
sk3vp9p7a4q559sf2jjmiehm,targets,xpjhm2nuyg9hkah35j8vt6v3,Hanging by 9 pad,33.6991,-118.0086,UDisc Advanced coordinates,9.062104225,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
sk3vp9p7a4q559sf2jjmiehm,targets,pin_q0xj0jdnm7tygm6b4xn0z9ax,14Tall,33.6978268,-118.0090905,UDisc Advanced coordinates,11.271165848,1,60725,UDisc Advanced + USGS EPQS 2026-11-24
```
