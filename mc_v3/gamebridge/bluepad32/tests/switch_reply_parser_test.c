#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "switch_setup_reply.h"

enum { HEADER=15, ACK=13, SUBCMD=14, DEV_INFO=0x02, SPI_READ=0x10 };
static switch_reply_validation_t check(uint8_t* p, size_t n, uint8_t expected, uint32_t addr, int check_addr, uint8_t* retries) {
    return switch_validate_setup_reply_and_update_retries(p,n,HEADER,ACK,SUBCMD,DEV_INFO,SPI_READ,expected,addr,check_addr!=0,true,retries);
}
int main(void) {
    uint8_t r[64]={0x21}; uint8_t retries=2;
    r[SUBCMD]=SPI_READ; r[ACK]=0;
    for (int i=0;i<100;i++) {
        switch_reply_validation_t v=check(r,HEADER,SPI_READ,0x603d,1,&retries);
        assert(v==SWITCH_REPLY_NACK);
        assert(retries==2);
    }
    for(size_t n=12;n<HEADER;n++) assert(check(r,n,SPI_READ,0x603d,1,&retries)==SWITCH_REPLY_MALFORMED);
    r[ACK]=0x80; r[SUBCMD]=DEV_INFO;
    for(size_t n=HEADER;n<HEADER+3;n++) assert(check(r,n,DEV_INFO,0,0,&retries)==SWITCH_REPLY_MALFORMED);
    r[SUBCMD]=SPI_READ; r[HEADER+4]=4;
    assert(check(r,HEADER+8,SPI_READ,0x603d,1,&retries)==SWITCH_REPLY_MALFORMED);
    r[HEADER+0]=0x3d; r[HEADER+1]=0x60; r[HEADER+2]=0; r[HEADER+3]=0;
    assert(check(r,HEADER+9,SPI_READ,0x603d,1,&retries)==SWITCH_REPLY_VALID);
    assert(retries==0);
    retries=2;
    assert(check(r,HEADER+9,SPI_READ,0x8010,1,&retries)==SWITCH_REPLY_STALE);
    assert(retries==2);
    assert(check(r,HEADER+9,DEV_INFO,0,0,&retries)==SWITCH_REPLY_STALE);
    puts("PASS: production C parser reply validator: 100 repeated NACKs retain retry budget; short headers, dev-info, SPI header/payload rejected; valid and stale replies classified");
}
