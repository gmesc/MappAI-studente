import UIKit
import AVFoundation

final class ScattoController: UIViewController {
    var completa: ((Bool, String?) -> Void)?
    var consegna: (([[String:String]], @escaping (Bool) -> Void) -> Void)?
    var filtri = Foglio.Filtri()
    var tipo = Foglio.TipoPagina.automatico
    var intensita = 100
    var separa = false
    var lingua = "it"
    var inglese = false
    var automatica = true
    var guidaVocale = false
    var multipla = false
    private(set) var pagine = 0

    private enum Stato { case avvio, attesa, elaborazione, cambio, riprova, chiuso }
    private var stato = Stato.avvio
    private let schermo = SchermoScatto()
    private let camera = Ripresa()
    private var guida = Guida()
    private var ritaglio = true
    private var flash = Flash.assente
    private var orientamento: UIInterfaceOrientation = .unknown
    private let voce = AVSpeechSynthesizer()
    private var avviso: DispatchWorkItem?
    private var suggerimento: Guida.Indicazione?
    private var da: TimeInterval = 0

    override func loadView() { view = schermo }
    override func viewDidLoad() {
        super.viewDidLoad()
        schermo.flash.addTarget(self, action: #selector(cambiaFlash), for: .touchUpInside)
        schermo.fine.addTarget(self, action: #selector(esci), for: .touchUpInside)
        schermo.modo.addTarget(self, action: #selector(modo), for: .touchUpInside)
        schermo.voce.addTarget(self, action: #selector(assistente), for: .touchUpInside)
        schermo.taglio.addTarget(self, action: #selector(taglio), for: .touchUpInside)
        schermo.scatto.addTarget(self, action: #selector(premi), for: .touchUpInside)
        schermo.consiglio.text = inglese ? "Opening camera…" : "Apro la fotocamera…"
        comandi()
        let centro = NotificationCenter.default
        centro.addObserver(self, selector: #selector(interrotta), name: UIApplication.didEnterBackgroundNotification, object: nil)
        centro.addObserver(self, selector: #selector(interrotta), name: AVCaptureSession.wasInterruptedNotification, object: camera.sessione)
        centro.addObserver(self, selector: #selector(interrotta), name: AVCaptureSession.runtimeErrorNotification, object: camera.sessione)
        centro.addObserver(self, selector: #selector(spegniFlash), name: UIApplication.willResignActiveNotification, object: nil)
        camera.aggiornamentoFlash = { [weak self] stato in
            guard let self = self, self.stato != .chiuso else { return }
            self.flash = stato
            self.guida = Guida()
            self.comandi()
        }
        camera.misura = { [weak self] in self?.mostra($0, dimensione: $1, fuoco: $2) }
        camera.acquisita = { [weak self] in self?.elabora($0) }
        camera.configura { [weak self] ok in
            guard let self = self, self.stato == .avvio else { return }
            guard ok else { self.completa?(false, "ASSENTE"); return }
            self.schermo.anteprima.session = self.camera.sessione
            self.orienta()
            self.camera.avvia { [weak self] ok in
                guard let self = self, self.stato == .avvio else { return }
                if ok { self.prepara() }
                else { self.completa?(false, "ASSENTE") }
            }
        }
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        orienta()
    }

    private func orienta() {
        guard schermo.anteprima.session != nil, let scena = view.window?.windowScene else { return }
        let verso: UIInterfaceOrientation
        if #available(iOS 26.0, *) { verso = scena.effectiveGeometry.interfaceOrientation }
        else { verso = scena.interfaceOrientation }
        if verso == .unknown || orientamento == verso { return }
        orientamento = verso
        camera.orienta(verso, anteprima: schermo.anteprima)
        guida = Guida()
        suggerimento = nil
    }

    private func comandi() {
        let pronto = stato == .attesa
        let cambio = stato == .cambio
        schermo.mostraFlash(flash, pronto: pronto, inglese: inglese)
        schermo.fine.setTitle(pagine == 0 ? (inglese ? "Cancel" : "Annulla") : (inglese ? "Done" : "Fine"), for: .normal)
        schermo.pagina.text = multipla
            ? (inglese ? "Pages taken · \(pagine)" : "Pagine acquisite · \(pagine)")
            : (inglese ? "Scan and read" : "Inquadra e leggi")
        schermo.modo.setTitle(automatica ? (inglese ? "Auto" : "Automatico") : (inglese ? "Manual" : "Manuale"), for: .normal)
        schermo.voce.setTitle(guidaVocale ? (inglese ? "Voice on" : "Voce attiva") : (inglese ? "Voice off" : "Voce spenta"), for: .normal)
        schermo.taglio.setTitle(ritaglio ? (inglese ? "Crop on" : "Ritaglio attivo") : (inglese ? "Full photo" : "Foto intera"), for: .normal)
        schermo.scatto.setTitle(cambio ? (inglese ? "Next page" : "Pagina successiva") :
            stato == .riprova ? (inglese ? "Try again" : "Riprova") : (inglese ? "Take photo" : "Scatta"), for: .normal)
        for b in [schermo.modo, schermo.voce, schermo.taglio] { b.isEnabled = pronto }
        schermo.scatto.isEnabled = pronto || cambio || stato == .riprova
        schermo.fine.isEnabled = stato != .chiuso && (pagine == 0 || stato != .elaborazione)
    }

    @objc private func cambiaFlash() {
        guard stato == .attesa, schermo.flash.isEnabled else { return }
        schermo.flash.isEnabled = false
        guida = Guida()
        camera.illumina(flash != .acceso)
    }

    @objc private func spegniFlash() { camera.illumina(false) }

    @objc private func esci() { completa?(pagine == 0, nil) }

    @objc private func interrotta() {
        DispatchQueue.main.async { [weak self] in self?.completa?(false, "INTERROTTA") }
    }

    @objc private func modo() {
        automatica.toggle()
        if automatica { ritaglio = true }
        prepara()
    }

    @objc private func taglio() {
        ritaglio.toggle()
        if !ritaglio { automatica = false }
        prepara()
    }

    @objc private func assistente() {
        guidaVocale.toggle()
        prepara()
    }

    private func prepara() {
        if stato != .attesa { camera.osserva(true) }
        stato = .attesa
        guida = Guida()
        suggerimento = nil
        comandi()
        avvisa((ritaglio ? Guida.Indicazione.inquadra : .manuale).testo(inglese))
    }

    private func avvisa(_ testo: String, leggi: Bool = true) {
        schermo.consiglio.text = testo
        avviso?.cancel()
        voce.stopSpeaking(at: .immediate)
        guard leggi, guidaVocale || UIAccessibility.isVoiceOverRunning else { return }
        let lavoro = DispatchWorkItem { [weak self] in
            guard let self = self, self.stato != .chiuso, self.schermo.consiglio.text == testo else { return }
            if UIAccessibility.isVoiceOverRunning {
                UIAccessibility.post(notification: .announcement, argument: testo)
            } else if self.guidaVocale {
                let frase = AVSpeechUtterance(string: testo)
                frase.voice = AVSpeechSynthesisVoice(language: self.inglese ? "en-US" : "it-IT")
                self.voce.speak(frase)
            }
        }
        avviso = lavoro
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.16, execute: lavoro)
    }

    private func mostra(_ dati: Foglio.Anteprima, dimensione: CGSize, fuoco: Bool) {
        guard stato == .attesa, orientamento != .unknown,
              orientamento.isPortrait == (dimensione.height >= dimensione.width) else { return }
        schermo.aggiorna(ritaglio ? dati.punti : nil, dimensione: dimensione)
        let ora = CACurrentMediaTime()
        let messaggio = ritaglio ? guida.valuta(punti: dati.punti, luce: dati.luce, ombra: dati.ombra,
                                               fuoco: fuoco, automatico: automatica, tempo: ora) : .manuale
        if messaggio == .scatta { premi(); return }
        if suggerimento != messaggio { suggerimento = messaggio; da = ora }
        if ora - da >= 0.19 || messaggio == .fermo {
            let testo = messaggio.testo(inglese)
            if schermo.consiglio.text != testo { avvisa(testo) }
        }
    }

    @objc private func premi() {
        if stato == .cambio || stato == .riprova { prepara(); return }
        guard stato == .attesa else { return }
        stato = .elaborazione
        camera.osserva(false)
        schermo.aggiorna(nil, dimensione: .zero)
        comandi()
        avvisa(inglese ? "Reading the page…" : "Leggo il foglio…", leggi: false)
        camera.scatta()
    }

    private func elabora(_ dati: Data?) {
        guard stato == .elaborazione else { return }
        guard let dati = dati else { riprova(); return }
        avvisa(multipla ? (inglese ? "Page captured" : "Pagina fotografata") :
                    (inglese ? "You can put the iPad down" : "Puoi appoggiare l’iPad"))
        let lingua = self.lingua, ritaglio = self.ritaglio, filtri = self.filtri
        let tipo = self.tipo, intensita = self.intensita, separa = self.separa
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            autoreleasepool {
                guard let foto = CIImage(data: dati, options: [.applyOrientationProperty: true]),
                      let lati = try? Foglio.acquisisciPagine(foto,lingua:lingua,ritaglia:ritaglio,filtri:filtri,
                                                              tipo:tipo,intensita:intensita,separa:separa),
                      let pagine = try? lati.map({ lato -> [String:String] in
                          let json = try JSONEncoder().encode(lato.pagina)
                          return ["dati":String(decoding:json,as:UTF8.self),
                                  "jpeg":lato.jpeg.base64EncodedString(),
                                  "originale":lato.originale?.base64EncodedString() ?? ""]
                      }) else {
                    DispatchQueue.main.async { [weak self] in self?.riprova() }
                    return
                }
                DispatchQueue.main.async { [weak self] in
                    guard let self = self, self.stato == .elaborazione else { return }
                    self.consegna?(pagine) { [weak self] ok in
                        guard let self = self, self.stato == .elaborazione else { return }
                        guard ok else { self.completa?(false, "INCOMPLETA"); return }
                        self.pagine += pagine.count
                        if self.multipla {
                            self.stato = .cambio
                            self.comandi()
                            let coppia = pagine.count == 2 ? (self.inglese ? "Two pages. " : "Due pagine. ") : ""
                            self.avvisa(coppia + (self.inglese ? "Change the page, then tap Next page. Or tap Done." :
                                            "Cambia foglio e tocca Pagina successiva. Oppure tocca Fine."))
                        } else { self.completa?(false, nil) }
                    }
                }
            }
        }
    }

    private func riprova() {
        guard stato == .elaborazione else { return }
        stato = .riprova
        comandi()
        avvisa(inglese ? "I couldn't read the photo. Try again." : "Non riesco a leggere la foto. Riprova.")
    }

    func arresta() {
        stato = .chiuso
        NotificationCenter.default.removeObserver(self)
        avviso?.cancel()
        voce.stopSpeaking(at: .immediate)
        camera.aggiornamentoFlash = nil
        camera.arresta()
        camera.misura = nil
        camera.acquisita = nil
        consegna = nil
        completa = nil
    }
}
