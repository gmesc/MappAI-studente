import Foundation
import GameController
import UIKit

final class Tastiera {
    static var collegata: Bool { GCKeyboard.coalesced != nil }

    private var osservatori: [NSObjectProtocol] = []

    init(aggiorna: @escaping (Bool) -> Void) {
        let notifiche: [Notification.Name] = [
            .GCKeyboardDidConnect,
            .GCKeyboardDidDisconnect,
            UIApplication.didBecomeActiveNotification
        ]
        osservatori = notifiche.map { notifica in
            NotificationCenter.default.addObserver(forName: notifica, object: nil, queue: .main) { _ in
                aggiorna(Self.collegata)
            }
        }
    }

    deinit {
        for osservatore in osservatori { NotificationCenter.default.removeObserver(osservatore) }
    }
}
