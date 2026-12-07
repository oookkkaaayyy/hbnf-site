import Foundation

/// OFFLINE reference only: no socket, IP, network permissions, or send function.
/// Physical order must be proven separately. The installed 534-group Elite/AUX
/// topology must not receive these 512-pixel packets directly without arbitration.
public enum DDPReference {
    public static func packets(logicalRGB:[UInt8], logicalToPhysical:[Int], firstSequence:UInt8)throws->[[UInt8]]{
        guard logicalRGB.count==1536 else{throw CoreError.invalidFrame}
        guard firstSequence>=1,firstSequence<=15 else{throw CoreError.invalidSequence}
        guard logicalToPhysical.count==512, Set(logicalToPhysical)==Set(0..<512) else{throw CoreError.invalidMapping}
        var mapped=Array(repeating:UInt8(0),count:1536)
        for i in 0..<512 {for k in 0..<3{mapped[logicalToPhysical[i]*3+k]=logicalRGB[i*3+k]}}
        var result=[[UInt8]](),sequence=firstSequence
        for offset in stride(from:0,to:mapped.count,by:1440){let length=min(1440,mapped.count-offset),last=offset+length==mapped.count
            let header:[UInt8]=[last ? 0x41:0x40,sequence,0x0B,0x01,UInt8((offset>>24)&255),UInt8((offset>>16)&255),UInt8((offset>>8)&255),UInt8(offset&255),UInt8((length>>8)&255),UInt8(length&255)]
            result.append(header+Array(mapped[offset..<(offset+length)]));sequence=sequence==15 ? 1:sequence+1
        };return result
    }
}
public enum DisplayPriority: Sendable {case cartAnimation,off,score,text,game,unknown}
/// Receiver-side model only. All parameters must come from trusted local arbiter;
/// no client may mint its own token, priority or time. Reject invalid frames without lease renewal.
public struct LeaseReference {
    public enum Decision: Equatable {case accepted,rejected}
    private var token:UUID?,expiry=0.0,lastSequence:UInt64?,lastFrame:Double?,lastClock:Double?
    public init(){}
    public mutating func revoke(){token=nil;expiry=0;lastSequence=nil;lastFrame=nil}
    private mutating func clock(_ now:Double)->Bool{guard now.isFinite,now>=0,lastClock.map({now >= $0}) ?? true else{revoke();return false};lastClock=now;return true}
    public mutating func grant(ownerAuthorized:Bool,priority:DisplayPriority,now:Double,token:UUID)->Bool{
        guard clock(now) else{return false}
        if !ownerAuthorized || priority != .cartAnimation {revoke();return false}
        if self.token != nil && now>=expiry {revoke()}
        guard self.token==nil else{return false}
        self.token=token;expiry=now+0.75;lastSequence=nil;lastFrame=nil;return true
    }
    public mutating func current(priority:DisplayPriority,now:Double)->Bool{
        guard clock(now),priority == .cartAnimation,token != nil,now<expiry else{revoke();return false};return true
    }
    public mutating func frame(token:UUID,sequence:UInt64,logicalRGB:[UInt8],priority:DisplayPriority,now:Double)->Decision{
        guard current(priority:priority,now:now),self.token==token,logicalRGB.count==1536,logicalRGB.allSatisfy({$0<=143}),lastSequence.map({sequence>$0}) ?? true,lastFrame.map({now-$0>=0.012}) ?? true else{return .rejected}
        lastSequence=sequence;lastFrame=now;expiry=now+0.75;return .accepted
    }
}
