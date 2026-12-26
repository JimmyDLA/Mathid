import Foundation
import UIKit
import UserNotifications

@objc(MathidPushNotifications)
class MathidPushNotifications: NSObject {
  private static let lock = NSLock()
  private static var cachedToken: String?
  private static var pendingResolvers: [RCTPromiseResolveBlock] = []

  @objc static func requiresMainQueueSetup() -> Bool {
    true
  }

  @objc static func didRegister(deviceToken: Data) {
    let token = deviceToken.map { String(format: "%02x", $0) }.joined()
    finishPending(token: token)
  }

  @objc static func didFailToRegister(error: Error) {
    // Simulator and missing APNs capability should never crash or surface UI.
    NSLog("MathidPushNotifications: remote notification registration unavailable")
    finishPending(token: nil)
  }

  @objc func requestBadgePermission(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    UNUserNotificationCenter.current().requestAuthorization(options: [.badge]) { _, _ in
      DispatchQueue.main.async {
        MathidPushNotifications.lock.lock()
        if let token = MathidPushNotifications.cachedToken {
          MathidPushNotifications.lock.unlock()
          resolve(token)
          UIApplication.shared.registerForRemoteNotifications()
          return
        }
        MathidPushNotifications.pendingResolvers.append(resolve)
        MathidPushNotifications.lock.unlock()
        UIApplication.shared.registerForRemoteNotifications()
        DispatchQueue.main.asyncAfter(deadline: .now() + 8) {
          MathidPushNotifications.lock.lock()
          let stillWaiting = !MathidPushNotifications.pendingResolvers.isEmpty
          let token = MathidPushNotifications.cachedToken
          MathidPushNotifications.lock.unlock()
          if stillWaiting {
            MathidPushNotifications.finishPending(token: token)
          }
        }
      }
    }
  }

  @objc func clearBadge(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    DispatchQueue.main.async {
      if #available(iOS 16.0, *) {
        UNUserNotificationCenter.current().setBadgeCount(0) { _ in
          resolve(nil)
        }
      } else {
        UIApplication.shared.applicationIconBadgeNumber = 0
        resolve(nil)
      }
    }
  }

  private static func finishPending(token: String?) {
    lock.lock()
    if let token {
      cachedToken = token
    }
    let resolvers = pendingResolvers
    pendingResolvers.removeAll()
    lock.unlock()

    DispatchQueue.main.async {
      for resolve in resolvers {
        resolve(token)
      }
    }
  }
}
