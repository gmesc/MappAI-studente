import UIKit
import PDFKit
import UniformTypeIdentifiers

/// Il selettore resta sul thread principale. Il documento e la copia di
/// lavoro appartengono alla coda di conversione e si chiudono insieme.
final class ImportazionePDF: NSObject, UIDocumentPickerDelegate, UIAdaptivePresentationControllerDelegate {
    private static let coda = DispatchQueue(label: "mappai.importa-pdf", qos: .userInitiated)

    private final class Documento {
        let cartella: URL
        let pdf: PDFDocument

        init(cartella: URL, pdf: PDFDocument) {
            self.cartella = cartella
            self.pdf = pdf
        }

        deinit { try? FileManager.default.removeItem(at: cartella) }
    }

    let id: String
    private let filtri: Foglio.Filtri
    private let lingua: String
    private weak var selettore: UIDocumentPickerViewController?
    private var finita = false
    private var documento: Documento? // Solo sulla coda di conversione.
    var consegna: ((String, String, String, Int, @escaping (Bool) -> Void) -> Void)?
    var completa: ((Bool, String?, Int, String?) -> Void)?

    init(id: String, lingua: String, filtri: Foglio.Filtri) {
        self.filtri = filtri
        self.id = id
        self.lingua = lingua
    }

    private static var cartellaDiLavoro: URL {
        FileManager.default.temporaryDirectory.appendingPathComponent("mappai-importazioni", isDirectory: true)
    }

    static func pulisci() {
        coda.async { try? FileManager.default.removeItem(at: cartellaDiLavoro) }
    }

    func avvia(da host: UIViewController) {
        let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.pdf], asCopy: false)
        picker.delegate = self
        picker.allowsMultipleSelection = false
        picker.presentationController?.delegate = self
        selettore = picker
        host.present(picker, animated: true)
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        termina(annullata: true)
    }

    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        termina(annullata: true)
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        selettore = nil
        guard let url = urls.first, !finita else { termina(annullata: true); return }
        let titolo = url.deletingPathExtension().lastPathComponent
        Self.coda.async {
            do {
                let copia = try Self.apriCopia(url)
                self.documento = copia
                let totale = copia.pdf.pageCount
                DispatchQueue.main.async {
                    if !self.finita { self.converti(0, totale: totale, titolo: titolo) }
                }
            } catch {
                let codice = Self.codice(error)
                DispatchQueue.main.async { self.termina(errore: codice) }
            }
        }
    }

    private static func apriCopia(_ url: URL) throws -> Documento {
        let acceso = url.startAccessingSecurityScopedResource()
        defer { if acceso { url.stopAccessingSecurityScopedResource() } }
        let fm = FileManager.default
        let cartella = cartellaDiLavoro.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try fm.createDirectory(at: cartella, withIntermediateDirectories: true)
        do {
            var accesso: NSError?
            var erroreCopia: Error?
            let copia = cartella.appendingPathComponent("pagina.pdf")
            NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &accesso) { origine in
                do { try fm.copyItem(at: origine, to: copia) }
                catch { erroreCopia = error }
            }
            if let errore = accesso as Error? ?? erroreCopia { throw errore }
            return try Documento(cartella: cartella, pdf: LetturaPDF.apri(copia))
        } catch {
            try? fm.removeItem(at: cartella)
            throw error
        }
    }

    private func converti(_ indice: Int, totale: Int, titolo: String) {
        Self.coda.async {
            do {
                let risultato = try autoreleasepool {
                    guard let pagina = self.documento?.pdf.page(at: indice) else { throw LetturaPDF.Problema.illeggibile }
                    let lettura = try LetturaPDF.converti(pagina, lingua: self.lingua, filtri:self.filtri)
                    let dati = try JSONEncoder().encode(lettura.pagina)
                    return (String(decoding: dati, as: UTF8.self), lettura.jpeg.base64EncodedString(),
                            lettura.originale?.base64EncodedString() ?? "")
                }
                DispatchQueue.main.async {
                    guard !self.finita else { return }
                    self.consegna?(risultato.0, risultato.1, risultato.2, totale) { ok in
                        guard !self.finita else { return }
                        if !ok { self.termina(errore: "INCOMPLETA") }
                        else if indice + 1 == totale { self.termina(pagine: totale, titolo: titolo) }
                        else { self.converti(indice + 1, totale: totale, titolo: titolo) }
                    }
                }
            } catch {
                let codice = Self.codice(error)
                DispatchQueue.main.async { self.termina(errore: codice) }
            }
        }
    }

    private static func codice(_ errore: Error) -> String {
        let n = errore as NSError
        if n.domain == NSCocoaErrorDomain && n.code == NSFileWriteOutOfSpaceError {
            return LetturaPDF.Problema.spazio.rawValue
        }
        return (errore as? LetturaPDF.Problema)?.rawValue ?? LetturaPDF.Problema.illeggibile.rawValue
    }

    func annulla() {
        selettore?.dismiss(animated: true)
        termina(annullata: true)
    }

    private func termina(annullata: Bool = false, errore: String? = nil, pagine: Int = 0, titolo: String? = nil) {
        guard !finita else { return }
        finita = true
        selettore = nil
        consegna = nil
        Self.coda.async { self.documento = nil }
        let rispondi = completa
        completa = nil
        rispondi?(annullata, errore, pagine, titolo)
    }
}
