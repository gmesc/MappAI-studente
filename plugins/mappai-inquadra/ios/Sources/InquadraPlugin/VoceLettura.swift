import AVFoundation
import UIKit

/// Una frase alla volta, inclusa l'attesa del testo dalla WebView.
/// Solo le voci di sistema installate, senza provider esterni o voci personali.
@MainActor final class VoceLettura: NSObject, AVSpeechSynthesizerDelegate {
    enum Esito {
        case finita(String), annullata, errore
    }
    private static let regioni = ["it":"it-IT", "fr":"fr-FR", "de":"de-DE", "en":"en-US"]

    static func disponibili(_ lingua: String) -> [AVSpeechSynthesisVoice] {
        guard regioni[lingua] != nil else { return [] }
        return AVSpeechSynthesisVoice.speechVoices().filter { voce in
            if #available(iOS 17, *), voce.voiceTraits.contains(.isPersonalVoice) { return false }
            return voce.identifier.hasPrefix("com.apple.") &&
                voce.language.lowercased().hasPrefix(lingua + "-")
        }
    }

    static func elenco(_ lingua: String) -> [[String:String]] {
        disponibili(lingua).map { v in
            var d = ["name":v.name, "lang":v.language, "voiceURI":v.identifier]
            if v.quality == .enhanced { d["qualita"] = "enhanced" }
            if #available(iOS 16, *), v.quality == .premium { d["qualita"] = "premium" }
            return d
        }
    }

    private static func scegli(_ identificatore: String, lingua: String) -> AVSpeechSynthesisVoice? {
        let elenco = disponibili(lingua)
        if let scelta = elenco.first(where: { $0.identifier == identificatore }) { return scelta }
        guard let regione = regioni[lingua] else { return nil }
        let preferita = AVSpeechSynthesisVoice(language: regione)?.identifier
        return elenco.first { $0.identifier == preferita }
            ?? elenco.first { $0.language == regione } ?? elenco.first
    }

    private let sintesi = AVSpeechSynthesizer()
    private var sessione: String?
    private var frase: AVSpeechUtterance?
    private var parola: ((Int) -> Void)?
    private var completata: ((Esito) -> Void)?

    override init() {
        super.init()
        sintesi.delegate = self
        sintesi.usesApplicationAudioSession = false
        NotificationCenter.default.addObserver(self, selector: #selector(interruzione),
            name: UIApplication.didEnterBackgroundNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(interruzione),
            name: AVAudioSession.interruptionNotification, object: nil)
    }

    func prepara(id: String, parola: @escaping (Int) -> Void, completata: @escaping (Esito) -> Void) {
        ferma()
        sessione = id
        self.parola = parola
        self.completata = completata
    }

    func leggi(id: String, testo: String?, lingua: String, voce: String, velocita: Float) {
        guard id == sessione else { return }
        guard let testo, !testo.isEmpty, let scelta = Self.scegli(voce, lingua: lingua) else {
            concludi(.errore)
            return
        }
        let u = AVSpeechUtterance(string: testo)
        u.voice = scelta
        u.rate = max(AVSpeechUtteranceMinimumSpeechRate,
            min(AVSpeechUtteranceMaximumSpeechRate, AVSpeechUtteranceDefaultSpeechRate * velocita))
        frase = u
        sintesi.speak(u)
    }

    func ferma(id: String? = nil) {
        guard sessione != nil, id == nil || id == sessione else { return }
        let inCorso = frase != nil
        concludi(.annullata)
        if inCorso { sintesi.stopSpeaking(at: .immediate) }
    }

    private func concludi(_ esito: Esito) {
        let fine = completata
        sessione = nil
        frase = nil
        parola = nil
        completata = nil
        fine?(esito)
    }

    @objc private nonisolated func interruzione() {
        DispatchQueue.main.async { [weak self] in self?.ferma() }
    }

    // Un callback della frase precedente può arrivare dopo pausa e ripresa.
    // NSRange e gli indici JS usano entrambi unità di codice UTF-16.
    private enum Evento: Sendable { case inizio(Int), fine, interrotta }

    private nonisolated func ricevi(_ evento: Evento, per utterance: AVSpeechUtterance) {
        let id = ObjectIdentifier(utterance)
        DispatchQueue.main.async { [weak self] in
            guard let self, let attuale = self.frase, ObjectIdentifier(attuale) == id else { return }
            switch evento {
            case .inizio(let da): self.parola?(da)
            case .fine:
                if let voce = attuale.voice { self.concludi(.finita(voce.identifier)) }
                else { self.concludi(.errore) }
            case .interrotta: self.concludi(.annullata)
            }
        }
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer,
        willSpeakRangeOfSpeechString range: NSRange, utterance: AVSpeechUtterance) {
        ricevi(.inizio(range.location), per: utterance)
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        ricevi(.fine, per: utterance)
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        ricevi(.interrotta, per: utterance)
    }
}
