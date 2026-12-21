import AVFoundation
import Speech
import UIKit

/// I buffer del microfono vanno direttamente al riconoscitore locale. Le
/// transizioni e la consegna delle ipotesi alla vista passano dal main thread.
@MainActor final class Dettatura: NSObject {
    enum Esito {
        case annullata
        case errore(String)
        case testo(String)
    }

    let id: String
    private let lingua: String
    private let motore = AVAudioEngine()
    private var riconoscitore: SFSpeechRecognizer?
    private var richiesta: SFSpeechAudioBufferRecognitionRequest?
    private var lavoro: SFSpeechRecognitionTask?
    private var scadenza: DispatchWorkItem?
    private var precedente: (AVAudioSession.Category, AVAudioSession.Mode, AVAudioSession.CategoryOptions)?
    private var collegata = false
    private var terminata = false
    private var inChiusura = false
    private var ultima = ""
    private var versione = 0

    var ricevi: ((String, Int) -> Void)?
    var conclusione: ((Esito) -> Void)?

    init(id: String, lingua: String) {
        self.id = id
        self.lingua = lingua
    }

    func avvia() {
        // Evitare una seconda richiesta se un permesso è già negato. Nessun
        // ingresso audio prima del consenso a entrambi e del controllo locale.
        let stato = SFSpeechRecognizer.authorizationStatus()
        guard stato == .authorized || stato == .notDetermined else { chiudi(.errore("RICONOSCIMENTO")); return }
        NotificationCenter.default.addObserver(self, selector: #selector(interrotta),
            name: UIApplication.didEnterBackgroundNotification, object: nil)
        chiediMicrofono()
    }

    private func chiediRiconoscimento() {
        if SFSpeechRecognizer.authorizationStatus() == .authorized {
            inizia()
            return
        }
        SFSpeechRecognizer.requestAuthorization { [weak self] stato in
            DispatchQueue.main.async {
                guard let self = self, !self.terminata else { return }
                guard stato == .authorized else { self.chiudi(.errore("RICONOSCIMENTO")); return }
                self.inizia()
            }
        }
    }

    private func chiediMicrofono() {
        let risposta: @Sendable (Bool) -> Void = { [weak self] si in
            DispatchQueue.main.async {
                guard let self = self, !self.terminata else { return }
                if si { self.chiediRiconoscimento() } else { self.chiudi(.errore("MICROFONO")) }
            }
        }
        if #available(iOS 17, *) { AVAudioApplication.requestRecordPermission(completionHandler: risposta) }
        else { AVAudioSession.sharedInstance().requestRecordPermission(risposta) }
    }

    private func riconoscitoreDisponibile() -> SFSpeechRecognizer? {
        let regioni = ["it": ["it-IT", "it-CH"], "fr": ["fr-FR", "fr-CH"],
                       "de": ["de-DE", "de-CH"], "en": ["en-US", "en-GB"]]
        let preferite = Locale.preferredLanguages.filter { $0.hasPrefix(lingua + "-") || $0 == lingua }
        var visti = Set<String>()
        var localePrevista = false
        for id in preferite + (regioni[lingua] ?? []) where visti.insert(id).inserted {
            guard let alternativa = SFSpeechRecognizer(locale: Locale(identifier: id)),
                  alternativa.supportsOnDeviceRecognition else { continue }
            localePrevista = true
            if alternativa.isAvailable { return alternativa }
        }
        chiudi(.errore(localePrevista ? "RICONOSCITORE" : "NON_LOCALE"))
        return nil
    }

    @objc private func inizia() {
        guard !terminata && !collegata else { return }
        let centro = NotificationCenter.default
        centro.removeObserver(self, name: UIApplication.didBecomeActiveNotification, object: nil)
        if UIApplication.shared.applicationState == .inactive {
            // La finestra del primo permesso può chiudersi appena dopo il consenso.
            centro.addObserver(self, selector: #selector(inizia),
                name: UIApplication.didBecomeActiveNotification, object: nil)
            attendi(5) { [weak self] in self?.chiudi(.errore("INTERROTTA")) }
            return
        }
        guard UIApplication.shared.applicationState == .active else { chiudi(.annullata); return }
        guard let riconoscitore = riconoscitoreDisponibile() else { return }
        self.riconoscitore = riconoscitore
        let sessione = AVAudioSession.sharedInstance()
        do {
            precedente = (sessione.category, sessione.mode, sessione.categoryOptions)
            try sessione.setCategory(.record, mode: .measurement)
            try sessione.setActive(true)
            let ingresso = motore.inputNode
            let formato = ingresso.outputFormat(forBus: 0)
            guard formato.channelCount > 0 && formato.sampleRate > 0 else { chiudi(.errore("INGRESSO")); return }
            let r = SFSpeechAudioBufferRecognitionRequest()
            r.requiresOnDeviceRecognition = true
            r.shouldReportPartialResults = true
            richiesta = r
            NotificationCenter.default.addObserver(self, selector: #selector(interrotta),
                name: AVAudioSession.interruptionNotification, object: sessione)
            ingresso.installTap(onBus: 0, bufferSize: 1024, format: formato) { [weak r] buffer, _ in
                r?.append(buffer)
            }
            collegata = true
            motore.prepare()
            lavoro = riconoscitore.recognitionTask(with: r) { [weak self] risultato, errore in
                let testo = risultato?.bestTranscription.formattedString
                let finale = risultato?.isFinal == true
                let motivo = errore.map { DettaturaErrori.codice($0 as NSError) }
                DispatchQueue.main.async {
                    guard let self = self, !self.terminata else { return }
                    if let testo = testo, !testo.isEmpty { self.ultima = testo }
                    if finale { self.consegna() }
                    else if let motivo {
                        if self.inChiusura && !self.ultima.isEmpty { self.consegna() }
                        else { self.chiudi(.errore(motivo)) }
                    }
                    else if testo != nil && !self.inChiusura { self.aggiorna() }
                }
            }
            try motore.start()
            aggiorna() // ipotesi vuota: l'ingresso è pronto, l'allievo può parlare
            attendi(55) { [weak self] in self?.fine() }
        } catch { chiudi(.errore("INGRESSO")) }
    }

    private func aggiorna() {
        versione += 1
        ricevi?(ultima, versione)
    }

    private func attendi(_ secondi: Double, _ azione: @escaping () -> Void) {
        scadenza?.cancel()
        let attesa = DispatchWorkItem(block: azione)
        scadenza = attesa
        DispatchQueue.main.asyncAfter(deadline: .now() + secondi, execute: attesa)
    }

    private func fermaIngresso() {
        if collegata {
            collegata = false
            motore.stop()
            motore.inputNode.removeTap(onBus: 0)
            richiesta?.endAudio()
        }
    }

    private func ripristinaAudio() {
        if let (categoria, modo, opzioni) = precedente {
            precedente = nil
            let s = AVAudioSession.sharedInstance()
            try? s.setActive(false, options: .notifyOthersOnDeactivation)
            try? s.setCategory(categoria, mode: modo, options: opzioni)
        }
    }

    func fine() {
        guard !terminata, !inChiusura, collegata else { return }
        inChiusura = true
        fermaIngresso()
        attendi(5) { [weak self] in
            guard let self else { return }
            if self.ultima.isEmpty { self.chiudi(.errore("RICONOSCITORE")) }
            else { self.consegna() }
        }
    }

    func annulla() { chiudi(.annullata) }

    @objc private func interrotta() {
        DispatchQueue.main.async { [weak self] in self?.annulla() }
    }

    private func consegna() {
        let testo = ultima.trimmingCharacters(in: .whitespacesAndNewlines)
        chiudi(testo.isEmpty ? .errore("SILENZIO") : .testo(testo))
    }

    private func chiudi(_ esito: Esito) {
        guard !terminata else { return }
        terminata = true
        NotificationCenter.default.removeObserver(self)
        scadenza?.cancel()
        fermaIngresso()
        lavoro?.cancel()
        ripristinaAudio()
        lavoro = nil
        richiesta = nil
        riconoscitore = nil
        ricevi = nil
        ultima = ""
        conclusione?(esito)
        conclusione = nil
    }
}
