import AVFoundation
import UIKit

/// AVFoundation usa una coda seriale per la sessione. I fotogrammi in ritardo
/// vengono scartati, senza accodare una seconda analisi mentre Vision lavora.
final class Ripresa: NSObject, AVCaptureVideoDataOutputSampleBufferDelegate, AVCapturePhotoCaptureDelegate {
    let sessione = AVCaptureSession()
    private let video = AVCaptureVideoDataOutput()
    private let foto = AVCapturePhotoOutput()
    private var dispositivo: AVCaptureDevice?
    private var disponibilita: NSKeyValueObservation?
    var aggiornamentoFlash: ((Flash) -> Void)?
    private let gestione = DispatchQueue(label: "studente.camera.sessione", qos: .userInitiated)
    private let analisi = DispatchQueue(label: "studente.camera.analisi", qos: .userInitiated)
    private var ultima: TimeInterval = 0
    private var richiesta: Int64?
    private var chiusa = false
    var misura: ((Foglio.Anteprima, CGSize, Bool) -> Void)?
    var acquisita: ((Data?) -> Void)?

    func configura(_ completata: @escaping (Bool) -> Void) {
        gestione.async {
            let ok = self.configuraSessione()
            DispatchQueue.main.async { completata(ok) }
        }
    }

    private func configuraSessione() -> Bool {
        guard !chiusa,
              let d = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let ingresso = try? AVCaptureDeviceInput(device: d) else { return false }
        sessione.beginConfiguration()
        defer { sessione.commitConfiguration() }
        sessione.automaticallyConfiguresApplicationAudioSession = false
        sessione.sessionPreset = .photo
        guard sessione.canAddInput(ingresso) else { return false }
        sessione.addInput(ingresso)
        guard sessione.canAddOutput(foto) else { return false }
        sessione.addOutput(foto)
        guard sessione.canAddOutput(video) else { return false }
        video.alwaysDiscardsLateVideoFrames = true
        sessione.addOutput(video)
        dispositivo = d
        if d.hasTorch {
            disponibilita = d.observe(\.isTorchAvailable, options: [.new]) { [weak self] _, _ in
                self?.gestione.async { [weak self] in
                    guard let self = self, !self.chiusa else { return }
                    if self.dispositivo?.isTorchAvailable != true {
                        Flash.imposta(false, su: self.dispositivo)
                    }
                    self.notificaFlash()
                }
            }
        }
        if d.isFocusModeSupported(.continuousAutoFocus), (try? d.lockForConfiguration()) != nil {
            d.focusMode = .continuousAutoFocus
            d.unlockForConfiguration()
        }
        return true
    }

    func avvia(_ avviata: @escaping (Bool) -> Void) {
        gestione.async {
            guard !self.chiusa else { return }
            self.sessione.startRunning()
            let ok = self.sessione.isRunning
            Flash.imposta(false, su: self.dispositivo)
            self.notificaFlash()
            DispatchQueue.main.async { avviata(ok) }
        }
    }

    private func notificaFlash() {
        let stato = Flash.stato(dispositivo)
        DispatchQueue.main.async { [weak self] in self?.aggiornamentoFlash?(stato) }
    }

    func illumina(_ accendi: Bool) {
        gestione.async {
            guard !self.chiusa else { return }
            Flash.imposta(accendi && self.sessione.isRunning && self.richiesta == nil, su: self.dispositivo)
            self.notificaFlash()
        }
    }

    func arresta() {
        gestione.async {
            self.chiusa = true
            self.disponibilita?.invalidate()
            self.disponibilita = nil
            Flash.imposta(false, su: self.dispositivo)
            self.video.setSampleBufferDelegate(nil, queue: nil)
            if self.sessione.isRunning { self.sessione.stopRunning() }
        }
    }

    func osserva(_ attiva: Bool) {
        gestione.async {
            guard !self.chiusa else { return }
            self.video.setSampleBufferDelegate(attiva ? self : nil, queue: attiva ? self.analisi : nil)
        }
    }

    // Tutte le connessioni guardano il lato posteriore dell'iPad. Il video
    // arriva già ruotato. Per la foto si rispetta l'orientamento EXIF.
    func orienta(_ interfaccia: UIInterfaceOrientation, anteprima: AVCaptureVideoPreviewLayer) {
        for c in [anteprima.connection, video.connection(with: .video), foto.connection(with: .video)].compactMap({ $0 }) {
            if #available(iOS 17.0, *) {
                let angolo: CGFloat
                switch interfaccia {
                case .landscapeRight: angolo = 0
                case .landscapeLeft: angolo = 180
                case .portraitUpsideDown: angolo = 270
                default: angolo = 90
                }
                if c.isVideoRotationAngleSupported(angolo) { c.videoRotationAngle = angolo }
            } else if c.isVideoOrientationSupported {
                switch interfaccia {
                case .landscapeRight: c.videoOrientation = .landscapeRight
                case .landscapeLeft: c.videoOrientation = .landscapeLeft
                case .portraitUpsideDown: c.videoOrientation = .portraitUpsideDown
                default: c.videoOrientation = .portrait
                }
            }
        }
    }

    func captureOutput(_ output: AVCaptureOutput, didOutput buffer: CMSampleBuffer, from connection: AVCaptureConnection) {
        let adesso = CACurrentMediaTime()
        guard adesso - ultima >= 0.19, let pixels = CMSampleBufferGetImageBuffer(buffer) else { return }
        ultima = adesso
        autoreleasepool {
            let immagine = CIImage(cvPixelBuffer: pixels)
            let dimensione = immagine.extent.size
            let fuoco = dispositivo?.isAdjustingFocus == false
            let dati = Foglio.anteprima(immagine)
            DispatchQueue.main.async { [weak self] in
                guard CACurrentMediaTime() - adesso < 0.8 else { return }
                self?.misura?(dati, dimensione, fuoco)
            }
        }
    }

    func scatta() {
        gestione.async {
            guard !self.chiusa, self.sessione.isRunning,
                  self.foto.connection(with: .video)?.isActive == true else {
                Flash.imposta(false, su: self.dispositivo)
                self.notificaFlash()
                DispatchQueue.main.async { self.acquisita?(nil) }
                return
            }
            let impostazioni = AVCapturePhotoSettings()
            self.richiesta = impostazioni.uniqueID
            self.foto.capturePhoto(with: impostazioni, delegate: self)
        }
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishProcessingPhoto foto: AVCapturePhoto, error: Error?) {
        let dati = error == nil ? foto.fileDataRepresentation() : nil
        conclude(foto.resolvedSettings.uniqueID, dati: dati)
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishCaptureFor impostazioni: AVCaptureResolvedPhotoSettings, error: Error?) {
        if error != nil { conclude(impostazioni.uniqueID, dati: nil) }
    }

    private func conclude(_ id: Int64, dati: Data?) {
        gestione.async {
            guard !self.chiusa, self.richiesta == id else { return }
            self.richiesta = nil
            Flash.imposta(false, su: self.dispositivo)
            self.notificaFlash()
            DispatchQueue.main.async { self.acquisita?(dati) }
        }
    }
}
