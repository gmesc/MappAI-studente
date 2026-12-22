// La torcia del simulatore non esiste. Esercitiamo il contratto con una
// fotocamera controllabile, compresi il blocco fallito e il surriscaldamento.
import AVFoundation

@main
enum ProvaFlash {
    final class Camera: FotocameraFlash {
        var hasTorch = true
        var isTorchAvailable = true
        var torchMode: AVCaptureDevice.TorchMode = .off
        var supportata = true
        var rifiutaBlocco = false
        var errore = false
        var bloccata = false
        var chiamate = 0
        func isTorchModeSupported(_ mode: AVCaptureDevice.TorchMode) -> Bool { supportata }
        func lockForConfiguration() throws {
            precondition(!bloccata)
            if rifiutaBlocco { throw Errore.fotocamera }
            bloccata = true
            chiamate += 1
        }
        func unlockForConfiguration() { precondition(bloccata); bloccata = false }
        func setTorchModeOn(level: Float) throws {
            precondition(bloccata && level > 0 && level <= 1)
            if errore { throw Errore.fotocamera }
            torchMode = .on
        }
    }
    enum Errore: Error { case fotocamera }

    static func main() {
        let d = Camera()
        precondition(Flash.stato(nil) == .assente)
        d.hasTorch = false
        precondition(Flash.imposta(true, su: d) == .assente)
        d.hasTorch = true
        d.supportata = false
        precondition(Flash.imposta(true, su: d) == .assente)
        d.supportata = true
        d.isTorchAvailable = false
        precondition(Flash.imposta(true, su: d) == .indisponibile && d.chiamate == 0)
        d.isTorchAvailable = true
        precondition(Flash.imposta(true, su: d) == .acceso && !d.bloccata)
        precondition(Flash.imposta(false, su: d) == .spento && !d.bloccata)
        d.rifiutaBlocco = true
        precondition(Flash.imposta(true, su: d) == .spento && !d.bloccata)
        d.rifiutaBlocco = false
        d.errore = true
        precondition(Flash.imposta(true, su: d) == .spento && !d.bloccata)
        d.errore = false
        _ = Flash.imposta(true, su: d)
        d.isTorchAvailable = false
        precondition(Flash.imposta(false, su: d) == .indisponibile && d.torchMode == .off)
        d.isTorchAvailable = true
        precondition(Flash.stato(d) == .spento)
        print("Flash · assenza, on/off, blocco, errore, indisponibilità e rientro spento verificati")
    }
}
