#pragma once
static inline float floorf(float x){return __builtin_floorf(x);}
static inline float ceilf(float x){return __builtin_ceilf(x);}
static inline float sqrtf(float x){return __builtin_sqrtf(x);}
static inline float fabsf(float x){return __builtin_fabsf(x);}
static inline float roundf(float x){return x<0?-__builtin_floorf(-x+0.5f):__builtin_floorf(x+0.5f);}
static inline float fmodf(float x,float y){return x-__builtin_truncf(x/y)*y;}
