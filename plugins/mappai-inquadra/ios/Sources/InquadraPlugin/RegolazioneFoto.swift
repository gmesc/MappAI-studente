import Foundation
import Capacitor
import WebKit

/// La chiamata Capacitor trasporta solo comandi. Le immagini e le righe
/// passano per il frame principale della lettura, senza file temporanei.
final class RegolazioneFoto {
    private static let coda = DispatchQueue(label:"mappai.leggi.regola", qos:.userInitiated)
    let id: String
    private var motore: Foglio.Regolazione?
    private var occupata = false
    private var scadenza: DispatchWorkItem?

    init(id: String) { self.id = id }

    // Libera la miniatura anche se la WebView viene ricaricata.
    private func programmaRilascio() {
        let libera = DispatchWorkItem { [weak self] in self?.motore = nil }
        scadenza = libera
        DispatchQueue.main.asyncAfter(deadline:.now()+60, execute:libera)
    }

    func esegui(_ call: CAPPluginCall, web: WKWebView, filtri: Foglio.Filtri,
                corrente: @escaping () -> Bool) {
        guard !occupata, let passo = call.getInt("passaggio"), passo > 0,
              let anteprima = call.getBool("anteprima") else {
            call.reject("Regolazione non disponibile", "OCCUPATA")
            return
        }
        scadenza?.cancel()
        occupata = true
        let lingua = !anteprima && call.getBool("rileggi") == true ? call.getString("lingua") : nil
        let intensita = call.getInt("intensita") ?? 0
        let curva = call.getString("conserva")
        let id = self.id
        func errore() {
            self.occupata = false
            self.motore = nil
            call.reject("Regolazione non riuscita", "IMMAGINE")
        }
        func elabora(_ sorgente: String?) {
            guard corrente() else { errore(); return }
            let esistente = self.motore
            Self.coda.async {
                do {
                    let risultato = try autoreleasepool {
                        let sessione: Foglio.Regolazione
                        if let esistente { sessione = esistente }
                        else {
                            guard let sorgente, let base = Data(base64Encoded:sorgente) else { throw Foglio.Problema.immagine }
                            sessione = try Foglio.Regolazione(base:base)
                        }
                        let precedente = try curva.map { try JSONDecoder().decode(Curvatura.self,from:Data($0.utf8)) }
                        let uscita = try sessione.applica(filtri, anteprima:anteprima, linguaOCR:lingua,
                                                          intensita:intensita, conserva:precedente)
                        let modello = try uscita.curvatura.map { String(decoding:try JSONEncoder().encode($0),as:UTF8.self) }
                        let json = try uscita.pagina.map { String(decoding:try JSONEncoder().encode($0),as:UTF8.self) }
                        return (sessione, uscita.jpeg.base64EncodedString(), json ?? "", modello ?? "")
                    }
                    DispatchQueue.main.async {
                        guard corrente() else { errore(); return }
                        self.motore = risultato.0
                        web.callAsyncJavaScript("return window.MappAIInquadraRegola.ricevi(id, passo, foto, dati, modello)",
                            arguments:["id":id, "passo":passo, "foto":risultato.1, "dati":risultato.2, "modello":risultato.3],
                            in:nil, in:.page) { risposta in
                                guard corrente(), case let .success(ok) = risposta, ok as? Bool == true
                                else { errore(); return }
                                self.occupata = false
                                self.programmaRilascio()
                                call.resolve()
                            }
                    }
                } catch {
                    DispatchQueue.main.async { errore() }
                }
            }
        }
        if motore != nil { elabora(nil); return }
        web.callAsyncJavaScript("return window.MappAIInquadraRegola.preleva(id)", arguments:["id":id],
            in:nil, in:.page) { risposta in
                guard case let .success(valore) = risposta, let base = valore as? String,
                      base.utf8.count <= 40_000_000 else { errore(); return }
                elabora(base)
            }
    }
}
