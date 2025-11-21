#import "FileReceiver.h"

@implementation FileReceiver

RCT_EXPORT_MODULE();

static FileReceiver *sharedInstance = nil;

+ (void)emitSharedFile:(NSString *)filePath {
  if (sharedInstance) {
    [sharedInstance sendEventWithName:@"onFileShared" body:@{@"filePath": filePath}];
  }
}

- (NSArray<NSString *> *)supportedEvents {
  return @[@"onFileShared"];
}

- (instancetype)init {
  self = [super init];
  if (self) {
    sharedInstance = self;
  }
  return self;
}

@end
