import UIKit
import AVFoundation
import Capacitor
import WebKit

/// Una sola sessione, anche mentre iOS sta chiedendo il permesso.
@objc(InquadraPlugin)
public final class InquadraPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "InquadraPlugin"
    public let jsName = "Inquadra"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "esportaMappa", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "detta", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fineDettatura", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scatta", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "importaPDF", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "statoTastiera", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "annulla", returnType: CAPPluginReturnPromise)
    ]

    private var richiesta: CAPPluginCall?
    private weak var camera: ScattoController?
    private var microfono: Dettatura?
    private var esportazione: Esportazione?
    private var importazione: ImportazionePDF?
    private var tastiera: Tastiera?

    public override func load() {
        super.load()
        DispatchQueue.global(qos: .utility).async { CartellaMappa.avvia() }
        ImportazionePDF.pulisci()
        DispatchQueue.main.async { [weak self] in
            self?.tastiera = Tastiera { [weak self] collegata in
                guard let self, self.paginaLocale else { return }
                self.notifyListeners("tastieraCambiata", data: ["collegata": collegata])
            }
        }
    }

    @objc func statoTastiera(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard self?.paginaLocale == true else { call.reject("Tastiera non disponibile"); return }
            call.resolve(["collegata": Tastiera.collegata])
        }
    }

    @objc func importaPDF(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self, self.paginaLocale, self.richiesta == nil, self.microfono == nil,
                  self.esportazione == nil, self.importazione == nil,
                  let web = self.bridge?.webView, let host = self.bridge?.viewController,
                  host.viewIfLoaded?.window != nil, host.presentedViewController == nil,
                  let id = call.getString("sessione"), !id.isEmpty, id.count <= 80 else {
                call.reject("Importazione non disponibile", "OCCUPATA"); return
            }
            let importazione = ImportazionePDF(id: id, lingua: call.getString("lingua") ?? "it")
            self.importazione = importazione
            importazione.consegna = { [weak self, weak web] dati, foto, totale, esito in
                guard self?.importazione?.id == id, self?.paginaLocale == true, let web else {
                    esito(false); return
                }
                web.callAsyncJavaScript("return window.MappAIInquadraCamera.ricevi(id, dati, foto, totale)",
                    arguments: ["id": id, "dati": dati, "foto": foto, "totale": totale],
                    in: nil, in: .page) { risultato in
                        if case let .success(ok) = risultato { esito(ok as? Bool == true) }
                        else { esito(false) }
                    }
            }
            importazione.completa = { [weak self] annullata, errore, pagine, titolo in
                self?.importazione = nil
                if let errore { call.reject("Importazione interrotta", errore) }
                else { call.resolve(["annullato": annullata, "pagine": pagine, "titolo": titolo ?? ""]) }
            }
            importazione.avvia(da: host)
        }
    }

    @objc func esportaMappa(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, self.paginaLocale, self.richiesta == nil,
                  self.microfono == nil, self.esportazione == nil, self.importazione == nil,
                  let web = self.bridge?.webView, let host = self.bridge?.viewController,
                  host.presentedViewController == nil,
                  let id = call.getString("sessione"), !id.isEmpty, id.count < 80 else {
                call.reject("Esportazione non disponibile", "OCCUPATA"); return
            }
            let e = Esportazione()
            self.esportazione = e
            e.completata = { [weak self] annullata, errore in
                self?.esportazione = nil
                if errore { call.reject("Cartella non disponibile", "CARTELLA") }
                else { call.resolve(["annullata": annullata]) }
            }
            e.avvia(id: id, web: web, host: host)
        }
    }

    @objc func detta(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { call.reject("Dettatura interrotta", "INTERROTTA"); return }
            guard self.paginaLocale, self.richiesta == nil, self.microfono == nil, self.esportazione == nil, self.importazione == nil,
                  self.bridge?.viewController?.presentedViewController == nil,
                  let id = call.getString("sessione"), !id.isEmpty, id.count < 80 else {
                call.reject("Dettatura non disponibile", "OCCUPATA"); return
            }
            let d = Dettatura(id: id, lingua: call.getString("lingua") ?? "it")
            self.microfono = d
            d.ricevi = { [weak self] testo, versione in
                guard let self = self, self.microfono?.id == id, self.paginaLocale,
                      let web = self.bridge?.webView else { return }
                web.callAsyncJavaScript("return window.MappAIInquadraDettatura.ricevi(id, testo, versione)",
                    arguments: ["id": id, "testo": testo, "versione": versione], in: nil, in: .page,
                    completionHandler: nil)
            }
            d.conclusione = { [weak self] esito in
                if self?.microfono?.id == id { self?.microfono = nil }
                switch esito {
                case .annullata: call.resolve(["annullata": true])
                case .errore(let codice): call.reject("Dettatura interrotta", codice)
                case .testo(let testo):
                    guard self?.paginaLocale == true else { call.reject("Dettatura interrotta", "INTERROTTA"); return }
                    call.resolve(["annullata": false, "testo": testo])
                }
            }
            d.avvia()
        }
    }

    @objc func fineDettatura(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let d = self.microfono, d.id == call.getString("sessione") {
                if call.getBool("annulla") == true { d.annulla() } else { d.fine() }
            }
            call.resolve()
        }
    }

    @objc func scatta(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.richiesta == nil, self.microfono == nil, self.esportazione == nil, self.importazione == nil else {
                call.reject("Fotocamera in uso", "OCCUPATA"); return
            }
            guard let id = call.getString("sessione"), !id.isEmpty, id.count <= 80,
                  self.paginaLocale, self.bridge?.viewController?.presentedViewController == nil else {
                call.reject("Lettore non disponibile", "ASSENTE"); return
            }
            guard AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back) != nil else {
                call.reject("Fotocamera posteriore non disponibile", "ASSENTE"); return
            }
            self.richiesta = call
            switch AVCaptureDevice.authorizationStatus(for: .video) {
            case .authorized: self.presenta(call, id: id)
            case .notDetermined:
                AVCaptureDevice.requestAccess(for: .video) { concesso in
                    DispatchQueue.main.async {
                        guard self.richiesta === call else { return }
                        if concesso { self.presenta(call, id: id) }
                        else { self.chiudi(errore: "NEGATA") }
                    }
                }
            default: self.chiudi(errore: "NEGATA")
            }
        }
    }

    private var paginaLocale: Bool {
        guard let url = bridge?.webView?.url else { return false }
        return url.scheme == "capacitor" && url.host == "localhost"
    }

    private func presenta(_ call: CAPPluginCall, id: String) {
        guard let host = bridge?.viewController, host.viewIfLoaded?.window != nil,
              host.presentedViewController == nil, paginaLocale else { chiudi(errore: "ASSENTE"); return }
        let camera = ScattoController()
        camera.modalPresentationStyle = .fullScreen
        camera.isModalInPresentation = true
        camera.lingua = call.getString("lingua") ?? "it"
        camera.inglese = call.getString("interfaccia") == "en"
        camera.automatica = call.getBool("automatica") ?? true
        camera.guidaVocale = call.getBool("voce") ?? false
        camera.multipla = call.getBool("multipla") ?? false
        camera.completa = { [weak self] annullato, errore in
            guard self?.richiesta === call else { return }
            self?.chiudi(annullato: annullato, errore: errore)
        }
        camera.consegna = { [weak self] json, foto, esito in
            guard let self = self, self.richiesta === call, self.paginaLocale,
                  let web = self.bridge?.webView else { esito(false); return }
            // Passare solo argomenti strutturati al frame principale. Nessun dato
            // scolastico nelle stringhe di codice o nei log del bridge in debug.
            web.callAsyncJavaScript("return window.MappAIInquadraCamera.ricevi(id, dati, foto)",
                arguments: ["id": id, "dati": json, "foto": foto], in: nil, in: .page) { risultato in
                if case let .success(ok) = risultato { esito(ok as? Bool == true) }
                else { esito(false) }
            }
        }
        self.camera = camera
        host.present(camera, animated: true)
    }

    @objc func annulla(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let id = call.getString("sessione"), self.richiesta?.getString("sessione") == id {
                self.chiudi(annullato: true)
            }
            if let importazione = self.importazione, importazione.id == call.getString("sessione") {
                importazione.annulla()
            }
            call.resolve()
        }
    }

    private func chiudi(annullato: Bool = false, errore: String? = nil) {
        guard let call = richiesta else { return }
        let controller = camera
        let n = controller?.pagine ?? 0
        richiesta = nil
        camera = nil
        let fine = {
            if let codice = errore, n == 0 { call.reject("Acquisizione interrotta", codice) }
            else { call.resolve(["pagine": n, "annullato": annullato]) }
        }
        if let c = controller {
            c.arresta()
            c.dismiss(animated: true, completion: fine)
        } else { fine() }
    }
}
