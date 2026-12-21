import Foundation

enum DettaturaErrori {
    static func codice(_ errore: NSError) -> String {
        // Codici documentati da Apple per SFSpeechRecognitionTask.error.
        switch (errore.domain, errore.code) {
        case ("kLSRErrorDomain", 102): return "RISORSE_VOCE"
        case ("kLSRErrorDomain", 201): return "DETTATURA_DISATTIVATA"
        case ("kLSRErrorDomain", 301), ("kAFAssistantErrorDomain", 1107): return "INTERROTTA"
        case ("kAFAssistantErrorDomain", 1100): return "OCCUPATA"
        case ("kAFAssistantErrorDomain", 1110): return "SILENZIO"
        case ("kAFAssistantErrorDomain", 1700): return "RICONOSCIMENTO"
        default: return "RICONOSCITORE"
        }
    }
}
