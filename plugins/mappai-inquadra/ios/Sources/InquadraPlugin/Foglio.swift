import Foundation
import CoreImage
import Vision

// Coordinate e intervalli riferiti alla stessa foto e alla stessa stringa
// consegnate al lettore. Gli indici JS e NSRange contano unità UTF-16.
struct PaginaOCR: Codable {
    struct Parola: Codable {
        let start: Int
        let length: Int
        let box: [CGFloat]
    }
    struct Riga: Codable {
        let text: String
        let box: [CGFloat]
        let confidence: Float
        let words: [Parola]
    }
    let width: Int
    let height: Int
    let lines: [Riga]
}

enum Foglio {
    private static let token = try! NSRegularExpression(pattern: #"\S+"#)

    // Vision ha l'origine in basso a sinistra, la foto in STUDIA in alto.
    private static func box(_ r: CGRect) -> [CGFloat] {
        [r.minX, 1 - r.maxY, r.width, r.height]
    }

    static func leggi(_ immagine: CGImage, lingua: String) throws -> PaginaOCR {
        let richiesta = VNRecognizeTextRequest()
        richiesta.recognitionLevel = .accurate
        richiesta.usesLanguageCorrection = false
        let disponibili = try richiesta.supportedRecognitionLanguages()
        let codici = [lingua, "it", "en", "de", "fr"].reduce(into: [String]()) { elenco, codice in
            if let codice = disponibili.first(where: { $0.hasPrefix(codice + "-") || $0 == codice }),
               !elenco.contains(codice) { elenco.append(codice) }
        }
        if !codici.isEmpty { richiesta.recognitionLanguages = codici }
        try VNImageRequestHandler(cgImage: immagine).perform([richiesta])
        let righe = (richiesta.results ?? []).compactMap { osservazione -> PaginaOCR.Riga? in
            guard let lettura = osservazione.topCandidates(1).first else { return nil }
            let testo = lettura.string
            let intervallo = NSRange(testo.startIndex..., in: testo)
            let parole = token.matches(in: testo, range: intervallo).compactMap { m -> PaginaOCR.Parola? in
                guard let range = Range(m.range, in: testo),
                      let rettangolo = try? lettura.boundingBox(for: range) else { return nil }
                return .init(start: m.range.location, length: m.range.length, box: box(rettangolo.boundingBox))
            }
            return .init(text: testo, box: box(osservazione.boundingBox),
                         confidence: lettura.confidence, words: parole)
        }
        return PaginaOCR(width: immagine.width, height: immagine.height, lines: righe)
    }
}

extension Foglio {
    struct Anteprima {
        let punti: [CGPoint]?
        let luce: Double
        let ombra: Bool
    }
    struct Acquisizione {
        let pagina: PaginaOCR
        let jpeg: Data
        let ritagliata: Bool
    }
    enum Problema: Error { case immagine }

    private static let contesto = CIContext(options: [.cacheIntermediates: false])
    private static let spazio = CGColorSpace(name: CGColorSpace.sRGB)!

    private static func riduci(_ input: CIImage, lato: CGFloat) -> CIImage {
        let r = input.extent
        let scala = min(1, lato / max(r.width, r.height))
        let origine = input.transformed(by: CGAffineTransform(translationX: -r.minX, y: -r.minY))
        return origine.transformed(by: CGAffineTransform(scaleX: scala, y: scala))
    }

    // In anteprima bastano i bordi. Sulla foto intera preferiamo la segmentazione
    // del foglio per evitare di ritagliare un singolo riquadro dell'esercizio.
    private static func bordi(_ foto: CIImage, finale: Bool) -> VNRectangleObservation? {
        let piccola = riduci(foto, lato: finale ? 1280 : 640)
        let rileva = VNImageRequestHandler(ciImage: piccola)
        if finale {
            let doc = VNDetectDocumentSegmentationRequest()
            if (try? rileva.perform([doc])) != nil, let r = doc.results?.first,
               r.boundingBox.width * r.boundingBox.height > 0.24 { return r }
        }
        let richiesta = VNDetectRectanglesRequest()
        richiesta.minimumAspectRatio = 0.28
        richiesta.minimumSize = 0.22
        richiesta.maximumObservations = 4
        richiesta.quadratureTolerance = 27
        richiesta.minimumConfidence = 0.55
        try? rileva.perform([richiesta])
        return richiesta.results?.max { a, b in
            a.boundingBox.width * a.boundingBox.height < b.boundingBox.width * b.boundingBox.height
        }
    }

    static func anteprima(_ foto: CIImage) -> Anteprima {
        let r = bordi(foto, finale: false)
        let punti = r.map { q in
            [q.topLeft, q.topRight, q.bottomRight, q.bottomLeft].map { CGPoint(x: $0.x, y: 1 - $0.y) }
        }
        // Confronta il bianco in zone interne. Ignorare il tavolo scuro attorno al foglio.
        let normalizzata = r?.boundingBox ?? CGRect(x: 0, y: 0, width: 1, height: 1)
        let zona = VNImageRectForNormalizedRect(normalizzata, Int(foto.extent.width), Int(foto.extent.height))
        let interno = zona.insetBy(dx: zona.width * 0.16, dy: zona.height * 0.16)
        let mini = foto.transformed(by: CGAffineTransform(translationX: -interno.minX, y: -interno.minY))
            .transformed(by: CGAffineTransform(scaleX: 24 / interno.width, y: 24 / interno.height))
        var grigio = [UInt8](repeating: 0, count: 24 * 24)
        contesto.render(mini, toBitmap: &grigio, rowBytes: 24, bounds: CGRect(x: 0, y: 0, width: 24, height: 24),
                        format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
        var zone = [Int](repeating: 0, count: 9)
        for (i, tono) in grigio.enumerated() { zone[i / 192 * 3 + i % 24 / 8] += Int(tono) }
        let valori = zone.map { Double($0) / 64 }.sorted()
        return .init(punti: punti, luce: valori[4], ombra: valori[1] < 105 && valori[7] - valori[1] > 94)
    }

    static func acquisisci(_ foto: CIImage, lingua: String, ritaglia: Bool) throws -> Acquisizione {
        guard !foto.extent.isEmpty, !foto.extent.isInfinite else { throw Problema.immagine }
        var foglio = riduci(foto, lato: 3200)
        var ritagliata = false
        if ritaglia, let r = bordi(foglio, finale: true),
           r.boundingBox.width * r.boundingBox.height > 0.24 {
            func punto(_ p: CGPoint) -> CIVector {
                CIVector(x: p.x * foglio.extent.width, y: p.y * foglio.extent.height)
            }
            let corretta = foglio.applyingFilter("CIPerspectiveCorrection", parameters: [
                "inputTopLeft": punto(r.topLeft), "inputTopRight": punto(r.topRight),
                "inputBottomRight": punto(r.bottomRight), "inputBottomLeft": punto(r.bottomLeft)
            ])
            if min(corretta.extent.width, corretta.extent.height) > 200 {
                foglio = corretta
                ritagliata = true
            }
        }
        // OCR e JPEG partono dallo stesso raster, senza orientamento EXIF né metadati di scatto.
        let pulita = riduci(foglio, lato: 2688).applyingFilter("CIColorControls",
                                                              parameters: [kCIInputContrastKey: 1.085])
        guard let raster = contesto.createCGImage(pulita, from: pulita.extent.integral, format: .RGBA8, colorSpace: spazio),
              let jpeg = contesto.jpegRepresentation(of: CIImage(cgImage: raster), colorSpace: spazio,
                    options: [CIImageRepresentationOption(rawValue: "LossyCompressionQuality"): 0.88])
        else { throw Problema.immagine }
        let pagina = try leggi(raster, lingua: lingua)
        return .init(pagina: pagina, jpeg: jpeg, ritagliata: ritagliata)
    }
}
