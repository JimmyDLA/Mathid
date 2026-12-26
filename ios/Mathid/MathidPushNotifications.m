#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(MathidPushNotifications, NSObject)

RCT_EXTERN_METHOD(requestBadgePermission:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(clearBadge:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
