import CoreGraphics
import CoreText
import Foundation
import ImageIO
import PDFKit

@main enum ProvaPDF {
    static func stampa(_ testo: String, in c: CGContext, x: CGFloat, y: CGFloat, misura: CGFloat) {
        let font = CTFontCreateWithName("Helvetica" as CFString, misura, nil)
        let linea = CTLineCreateWithAttributedString(NSAttributedString(string: testo,
            attributes: [NSAttributedString.Key(kCTFontAttributeName as String): font]))
        c.textPosition = CGPoint(x: x, y: y)
        CTLineDraw(linea, c)
    }

    static func verifica(_ lettura: Foglio.Acquisizione, contiene parola: String) {
        let p = lettura.pagina
        precondition(p.lines.contains { $0.text.localizedCaseInsensitiveContains(parola) }, p.lines.map(\.text).joined(separator: " "))
        let riga = p.lines.first { $0.text.localizedCaseInsensitiveContains(parola) }!
        let r = riga.words.first { voce in
            (riga.text as NSString).substring(with: NSRange(location: voce.start, length: voce.length))
                .localizedCaseInsensitiveContains(parola)
        }!
        precondition(r.box[0] >= 0 && r.box[1] >= 0 && r.box[2] > 0 && r.box[3] > 0)

        let jpg = CGImageSourceCreateWithData(lettura.jpeg as CFData, nil)!
        let rgb = CGImageSourceCreateImageAtIndex(jpg, 0, nil)!
        precondition(rgb.width == p.width && rgb.height == p.height)
        let c = CGContext(data: nil, width: p.width, height: p.height, bitsPerComponent: 8,
                          bytesPerRow: p.width * 4, space: CGColorSpaceCreateDeviceRGB(),
                          bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
        c.draw(rgb, in: CGRect(x: 0, y: 0, width: p.width, height: p.height))
        let pixel = c.data!.assumingMemoryBound(to: UInt8.self)
        let x = Int(r.box[0] * Double(p.width))
        let y = Int(r.box[1] * Double(p.height))
        let dx = min(p.width, Int((r.box[0] + r.box[2]) * Double(p.width)))
        let dy = min(p.height, Int((r.box[1] + r.box[3]) * Double(p.height)))
        var scuri = 0
        for i in y..<dy {
            for j in x..<dx where pixel[(i * p.width + j) * 4] < 100 { scuri += 1 }
        }
        precondition(scuri > 5, "Il testo è fuori dalla sua evidenziatura")
    }

    static func main() throws {
        let fm = FileManager.default
        let cartella = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try fm.createDirectory(at: cartella, withIntermediateDirectories: false)
        defer { try? fm.removeItem(at: cartella) }
        let fonte = cartella.appendingPathComponent("fonte.pdf")
        var pagina = CGRect(x: 0, y: 0, width: 450, height: 630)
        let pdf = CGContext(fonte as CFURL, mediaBox: &pagina, nil)!
        pdf.beginPDFPage(nil)
        stampa("Il fiume attraversa la città.", in: pdf, x: 47, y: 450, misura: 20)
        stampa("La riva è verde.", in: pdf, x: 47, y: 404, misura: 20)
        pdf.endPDFPage()

        let raster = CGContext(data: nil, width: 900, height: 1260, bitsPerComponent: 8,
                              bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                              bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
        raster.setFillColor(gray: 1, alpha: 1)
        raster.fill(CGRect(x: 0, y: 0, width: 900, height: 1260))
        raster.setFillColor(gray: 0, alpha: 1)
        stampa("The river carries small seeds.", in: raster, x: 60, y: 830, misura: 53)
        pdf.beginPDFPage(nil)
        pdf.draw(raster.makeImage()!, in: pagina)
        pdf.endPDFPage()

        pdf.beginPDFPage(nil)
        stampa("Parola ruotata", in: pdf, x: 49, y: 512, misura: 27)
        pdf.endPDFPage()
        pdf.closePDF()

        let provvisorio = try LetturaPDF.apri(fonte)
        let terza = provvisorio.page(at: 2)!
        terza.rotation = 90
        terza.setBounds(CGRect(x: 25, y: 73, width: 385, height: 510), for: .cropBox)
        let misto = cartella.appendingPathComponent("misto.pdf")
        precondition(provvisorio.write(to: misto))
        let documento = try LetturaPDF.apri(misto)
        precondition(documento.pageCount == 3)
        let testo = try LetturaPDF.converti(documento.page(at: 0)!, lingua: "it")
        precondition(testo.pagina.lines.map(\.text) == ["Il fiume attraversa la città.", "La riva è verde."])
        precondition(testo.pagina.lines.allSatisfy { $0.confidence == 1 })
        verifica(testo, contiene: "città")
        precondition(documento.page(at: 1)!.numberOfCharacters == 0)
        let ocr = try LetturaPDF.converti(documento.page(at: 1)!, lingua: "en")
        verifica(ocr, contiene: "river")
        let spenta = try LetturaPDF.converti(documento.page(at: 1)!, lingua: "en",
                                             filtri: .init(debleed:false, documento:false))
        precondition(testo.originale == nil && spenta.originale == nil && ocr.originale == spenta.jpeg)
        verifica(spenta, contiene: "river")
        // Alla riapertura il lettore deve poter distinguere PDF nativo e
        // scansione anche quando i filtri spenti producono una sola copia.
        func ingresso(_ pagina: PaginaOCR) throws -> PaginaOCR {
            try JSONDecoder().decode(PaginaOCR.self,from:JSONEncoder().encode(pagina))
        }
        let selezionabile = try ingresso(testo.pagina)
        let scansione = try ingresso(spenta.pagina)
        precondition(selezionabile.origine == .testoPDF && selezionabile.filtri == nil)
        precondition(scansione.origine == .scansione && scansione.filtri == .init(retro:0, apple:0))
        precondition(ocr.pagina.filtri == .init(retro:65, apple:42))
        let ruotata = try LetturaPDF.converti(documento.page(at: 2)!, lingua: "it")
        precondition(ruotata.pagina.width > ruotata.pagina.height)
        verifica(ruotata, contiene: "ruotata")
        let rotazione = documento.page(at: 2)!.rotation
        precondition(rotazione == 90)
        let nonPDF = cartella.appendingPathComponent("invalido.pdf")
        try Data("Nessun PDF".utf8).write(to: nonPDF)
        do {
            _ = try LetturaPDF.apri(nonPDF)
            preconditionFailure("File non PDF accettato")
        } catch LetturaPDF.Problema.illeggibile {}
        let chiuso = cartella.appendingPathComponent("chiuso.pdf")
        let protetto = CGContext(chiuso as CFURL, mediaBox: &pagina, [
            kCGPDFContextUserPassword as String: "accesso-prova",
            kCGPDFContextOwnerPassword as String: "proprietario-prova"
        ] as CFDictionary)!
        protetto.beginPDFPage(nil)
        stampa("Documento sintetico protetto", in: protetto, x: 40, y: 410, misura: 25)
        protetto.endPDFPage()
        protetto.closePDF()
        do {
            _ = try LetturaPDF.apri(chiuso)
            preconditionFailure("File protetto aperto senza password")
        } catch LetturaPDF.Problema.protetto {}
        print("PDF nativo: testo, OCR, ritaglio, rotazione, coordinate, file illeggibile e PDF protetto verificati.")
    }
}
