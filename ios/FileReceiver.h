#import <React/RCTEventEmitter.h>
#import <React/RCTBridgeModule.h>

@interface FileReceiver : RCTEventEmitter <RCTBridgeModule>
+ (void)emitSharedFile:(NSString *)filePath;
@end
