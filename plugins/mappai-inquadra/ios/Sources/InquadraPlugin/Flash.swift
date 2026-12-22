import AVFoundation

// Interfaccia minima per provare i cambi di stato anche senza una torcia.
protocol FotocameraFlash: AnyObject {
    var hasTorch: Bool { get }
    var isTorchAvailable: Bool { get }
    var torchMode: AVCaptureDevice.TorchMode { get set }
    func isTorchModeSupported(_ mode: AVCaptureDevice.TorchMode) -> Bool
    func lockForConfiguration() throws
    func unlockForConfiguration()
    func setTorchModeOn(level: Float) throws
}

extension AVCaptureDevice: FotocameraFlash {}

enum Flash {
    case assente, indisponibile, acceso, spento

    static func stato(_ d: FotocameraFlash?) -> Flash {
        guard let d = d, d.hasTorch, d.isTorchModeSupported(.on), d.isTorchModeSupported(.off)
        else { return .assente }
        guard d.isTorchAvailable else { return .indisponibile }
        return d.torchMode == .on ? .acceso : .spento
    }

    // Sempre sulla coda della sessione. Si può spegnere anche se la
    // disponibilità è appena cambiata, ad esempio per la temperatura.
    @discardableResult
    static func imposta(_ accendi: Bool, su d: FotocameraFlash?) -> Flash {
        guard let d = d, d.hasTorch else { return .assente }
        if accendi {
            guard stato(d) == .spento else { return stato(d) }
        } else if d.torchMode == .off || !d.isTorchModeSupported(.off) {
            return stato(d)
        }
        do {
            try d.lockForConfiguration()
            defer { d.unlockForConfiguration() }
            if accendi { try d.setTorchModeOn(level: 0.45) }
            else { d.torchMode = .off }
        } catch {
            // Mostrare lo stato reale della fotocamera anche se iOS rifiuta il comando.
            return stato(d)
        }
        return stato(d)
    }
}
