import UIKit
import WebKit

/// Il ponte riceve una chiave temporanea. Recupera la sola cartella della
/// sessione dalla pagina principale, senza testi scolastici nei log Capacitor.
final class Esportazione: NSObject, UIDocumentPickerDelegate, UIAdaptivePresentationControllerDelegate {
    private var cartella: CartellaMappa?
    var completata: ((_ annullata: Bool, _ errore: Bool) -> Void)?

    func avvia(id: String, web: WKWebView, host: UIViewController) {
        web.callAsyncJavaScript("return window.MappAIInquadraEsporta.preleva(id)",
                                arguments: ["id": id], in: nil, in: .page) { [weak self, weak host] esito in
            guard let self = self else { return }
            guard case let .success(valore) = esito, let file = valore as? [String: String] else {
                self.termina(errore: true)
                return
            }
            DispatchQueue.global(qos: .userInitiated).async { [weak self] in
                let copia = try? CartellaMappa(file)
                DispatchQueue.main.async { [weak self, weak host] in
                    guard let self = self, self.completata != nil else { return }
                    guard let host = host, host.viewIfLoaded?.window != nil,
                          host.presentedViewController == nil, let copia = copia else {
                        self.termina(errore: true)
                        return
                    }
                    self.cartella = copia
                    let selettore = UIDocumentPickerViewController(forExporting: [copia.url], asCopy: true)
                    selettore.delegate = self
                    selettore.modalPresentationStyle = .formSheet
                    selettore.presentationController?.delegate = self
                    host.present(selettore, animated: true)
                }
            }
        }
    }

    private func termina(annullata: Bool = false, errore: Bool = false) {
        guard let fine = completata else { return }
        completata = nil
        cartella?.elimina()
        cartella = nil
        fine(annullata, errore)
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        termina(annullata: urls.isEmpty)
    }
    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { termina(annullata: true) }
    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) { termina(annullata: true) }
}
