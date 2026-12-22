import CoreGraphics
import Foundation
import ImageIO
import PDFKit
import UniformTypeIdentifiers

/// Converte una pagina alla volta nello stesso formato della fotocamera.
/// Le coordinate del testo e il raster passano dalla stessa trasformazione.
enum LetturaPDF {
    enum Problema: String, Error {
        case illeggibile = "PDF_ILLEGGIBILE"
        case protetto = "PDF_PROTETTO"
        case spazio = "SPAZIO"
    }

    private static let parole = try! NSRegularExpression(pattern: #"\S+"#)

    static func apri(_ url: URL) throws -> PDFDocument {
        guard let documento = PDFDocument(url: url) else { throw Problema.illeggibile }
        guard !documento.isLocked else { throw Problema.protetto }
        guard documento.pageCount > 0 else { throw Problema.illeggibile }
        return documento
    }

    static func converti(_ pagina: PDFPage, lingua: String, filtri: Foglio.Filtri = .init()) throws -> Foglio.Acquisizione {
        guard let originale = pagina.pageRef else { throw Problema.illeggibile }
        let riquadro = originale.getBoxRect(.cropBox).intersection(originale.getBoxRect(.mediaBox))
        guard riquadro.width.isFinite, riquadro.height.isFinite,
              riquadro.width > 0, riquadro.height > 0 else { throw Problema.illeggibile }
        let lato: CGFloat = 2400
        let ruotata = originale.rotationAngle % 180 != 0
        let massimo = max(riquadro.width, riquadro.height)
        let larghezza = max(1, Int(((ruotata ? riquadro.height : riquadro.width) / massimo * lato).rounded()))
        let altezza = max(1, Int(((ruotata ? riquadro.width : riquadro.height) / massimo * lato).rounded()))
        let destinazione = CGRect(x: 0, y: 0, width: larghezza, height: altezza)
        let trasformazione = originale.getDrawingTransform(.cropBox, rect: destinazione, rotate: 0,
                                                             preserveAspectRatio: true)
        let spazio = CGColorSpace(name: CGColorSpace.sRGB)!
        guard let contesto = CGContext(data: nil, width: larghezza, height: altezza, bitsPerComponent: 8,
                                      bytesPerRow: 0, space: spazio,
                                      bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else {
            throw Problema.illeggibile
        }
        contesto.setFillColor(gray: 1, alpha: 1)
        contesto.fill(destinazione)
        contesto.concatenate(trasformazione)
        contesto.drawPDFPage(originale)
        guard let immagine = contesto.makeImage() else { throw Problema.illeggibile }

        let righe = testo(pagina, in: destinazione, trasformazione: trasformazione)
        if righe.isEmpty {
            return try Foglio.riconosci(immagine, lingua:lingua, ritagliata:false, filtri:filtri, origine:.scansione)
        }
        let dati = PaginaOCR(width: larghezza, height: altezza, lines: righe, origine:.testoPDF)
        let jpeg = NSMutableData()
        guard let destinazioneJPEG = CGImageDestinationCreateWithData(jpeg, UTType.jpeg.identifier as CFString, 1, nil) else {
            throw Problema.illeggibile
        }
        CGImageDestinationAddImage(destinazioneJPEG, immagine, [kCGImageDestinationLossyCompressionQuality: 0.9] as CFDictionary)
        guard CGImageDestinationFinalize(destinazioneJPEG) else { throw Problema.illeggibile }
        return Foglio.Acquisizione(pagina: dati, jpeg: jpeg as Data, ritagliata: false)
    }

    private static func testo(_ pagina: PDFPage, in raster: CGRect,
                              trasformazione: CGAffineTransform) -> [PaginaOCR.Riga] {
        guard let valore = pagina.string, pagina.numberOfCharacters > 0,
              let selezione = pagina.selection(for: NSRange(location: 0, length: pagina.numberOfCharacters)) else {
            return []
        }
        let testo = valore as NSString

        func coordinate(_ r: CGRect) -> [CGFloat]? {
            let b = r.applying(trasformazione).intersection(raster)
            guard !b.isNull, !b.isEmpty, b.width.isFinite, b.height.isFinite else { return nil }
            return [b.minX/raster.width, 1-b.maxY/raster.height, b.width/raster.width, b.height/raster.height]
        }

        return selezione.selectionsByLine().flatMap { riga in
            (0..<riga.numberOfTextRanges(on: pagina)).compactMap { indice -> PaginaOCR.Riga? in
                let intervallo = riga.range(at: indice, on: pagina)
                guard intervallo.location < testo.length, intervallo.length <= testo.length - intervallo.location else {
                    return nil
                }
                let stringa = testo.substring(with: intervallo)
                var estratto = ""
                var voci: [PaginaOCR.Parola] = []
                var area = CGRect.null
                for parola in parole.matches(in: stringa, range: NSRange(location: 0, length: intervallo.length)) {
                    let posizione = NSRange(location: intervallo.location + parola.range.location,
                                           length: parola.range.length)
                    guard let originale = pagina.selection(for: posizione)?.bounds(for: pagina),
                          let box = coordinate(originale) else { continue }
                    // Una riga può includere parole fuori dalla CropBox.
                    // Ricostruire gli intervalli delle sole parole visibili.
                    if !estratto.isEmpty { estratto.append(" ") }
                    voci.append(.init(start: estratto.utf16.count, length: parola.range.length, box: box))
                    estratto.append(testo.substring(with: posizione))
                    area = area.union(originale)
                }
                guard !voci.isEmpty, let box = coordinate(area) else { return nil }
                return .init(text: estratto, box: box, confidence: 1, words: voci)
            }
        }
    }
}
