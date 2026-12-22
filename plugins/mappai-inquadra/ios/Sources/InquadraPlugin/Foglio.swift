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
    enum Origine: String, Codable { case foto, scansione, testoPDF }
    var origine: Origine?
    var filtri: Foglio.Filtri?
    var curvatura: Curvatura?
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
    enum TipoPagina: String { case automatico, piano, libro, aperto }
    struct Filtri: Codable, Equatable {
        let retro: Int
        let apple: Int

        init(retro: Int = 65, apple: Int = 42) {
            self.retro = min(max(retro, 0), 100)
            self.apple = min(max(apple, 0), 100)
        }

        init(debleed: Bool, documento: Bool) {
            self.init(retro:debleed ? 65 : 0, apple:documento ? 42 : 0)
        }

        var attivi: Bool { retro > 0 || apple > 0 }
    }
    struct Acquisizione {
        let pagina: PaginaOCR
        let jpeg: Data
        let ritagliata: Bool
        var originale: Data? = nil
    }
    enum Problema: Error { case immagine }

    static let contesto = CIContext(options: [.cacheIntermediates: false])
    static let spazio = CGColorSpace(name: CGColorSpace.sRGB)!

    private static func riduci(_ input: CIImage, lato: CGFloat) -> CIImage {
        let r = input.extent
        let scala = min(1, lato / max(r.width, r.height))
        let origine = input.transformed(by: CGAffineTransform(translationX: -r.minX, y: -r.minY))
        return origine.transformed(by: CGAffineTransform(scaleX: scala, y: scala))
    }

    // Due rettangoli alti che si incontrano sul dorso possono appartenere
    // allo stesso libro. Due riquadri distanti o sfalsati restano distinti.
    struct Contorno {
        let punti: [CGPoint]  // da sinistra in alto, in senso orario
        var rettangolo: CGRect {
            punti.reduce(.null) { $0.union(CGRect(origin:$1, size:.zero)) }
        }
        var area: CGFloat { rettangolo.width * rettangolo.height }

        func contiene(_ righe: [CGRect]) -> Bool {
            let bordo = CGMutablePath()
            bordo.addLines(between: punti)
            bordo.closeSubpath()
            return righe.allSatisfy { r in
                [r.minX,r.maxX].allSatisfy { x in
                    [r.minY,r.maxY].allSatisfy { y in bordo.contains(CGPoint(x:x, y:y)) }
                }
            }
        }

        func affiancato(a altro: Contorno) -> Contorno? {
            let a = rettangolo, b = altro.rettangolo
            guard a.midX < 0.5, b.midX > 0.5,
                  min(a.height,b.height) > 0.42, min(a.width,b.width) > 0.19,
                  min(a.width,b.width) > max(a.width,b.width) * 0.62,
                  abs(a.minY-b.minY) < 0.07, abs(a.maxY-b.maxY) < 0.07,
                  (-0.03...0.08).contains(b.minX-a.maxX) else { return nil }
            return Contorno(punti:[punti[0],altro.punti[1],altro.punti[2],punti[3]])
        }
    }

    private static func contorno(_ r: VNRectangleObservation) -> Contorno {
        Contorno(punti:[r.topLeft, r.topRight, r.bottomRight, r.bottomLeft])
    }

    private static func bordi(_ foto: CIImage, finale: Bool) -> Contorno? {
        let piccola = riduci(foto, lato: finale ? 1280 : 640)
        let rileva = VNImageRequestHandler(ciImage: piccola)
        var righe = [CGRect]()
        if finale {
            // Sullo scatto controlliamo i riquadri del testo prima del taglio.
            // Nessun secondo riconoscimento delle parole o spostamento dei rimandi.
            let testo = VNDetectTextRectanglesRequest()
            let doc = VNDetectDocumentSegmentationRequest()
            guard (try? rileva.perform([testo,doc])) != nil else { return nil }
            righe = (testo.results ?? []).map(\.boundingBox).filter { $0.width > 0.018 && $0.height > 0.006 }
            if let r = doc.results?.first.map(contorno), r.area > 0.24, r.contiene(righe),
               r.rettangolo.minX < 0.38, r.rettangolo.maxX > 0.62 { return r }
        }
        let richiesta = VNDetectRectanglesRequest()
        richiesta.minimumAspectRatio = 0.28
        richiesta.minimumSize = 0.22
        richiesta.maximumObservations = 6
        richiesta.quadratureTolerance = 27
        richiesta.minimumConfidence = 0.55
        try? rileva.perform([richiesta])
        let fogli = (richiesta.results ?? []).map(contorno)
        let libri = fogli.flatMap { sx in fogli.compactMap { sx.affiancato(a:$0) } }
        // Se persino il contorno più ampio esclude parte del testo, usa
        // lo scatto intero. Il controllo include gli angoli in prospettiva.
        return (fogli + libri).filter { $0.contiene(righe) }.max { $0.area < $1.area }
    }

    static func anteprima(_ foto: CIImage) -> Anteprima {
        let r = bordi(foto, finale: false)
        let punti = r.map { q in
            q.punti.map { CGPoint(x: $0.x, y: 1 - $0.y) }
        }
        // Confronta il bianco in zone interne. Ignorare il tavolo scuro attorno al foglio.
        let normalizzata = r?.rettangolo ?? CGRect(x: 0, y: 0, width: 1, height: 1)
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

    static func acquisisci(_ foto: CIImage, lingua: String, ritaglia: Bool, filtri: Filtri = .init(),
                           tipo: TipoPagina = .automatico, intensita: Int = 100) throws -> Acquisizione {
        try acquisisciPagine(foto,lingua:lingua,ritaglia:ritaglia,filtri:filtri,
                             tipo:tipo,intensita:intensita,separa:false)[0]
    }

    static func acquisisciPagine(_ foto: CIImage, lingua: String, ritaglia: Bool, filtri: Filtri = .init(),
                                 tipo: TipoPagina, intensita: Int = 100, separa: Bool) throws -> [Acquisizione] {
        guard !foto.extent.isEmpty, !foto.extent.isInfinite else { throw Problema.immagine }
        var foglio = riduci(foto, lato: 3200)
        var ritagliata = false
        if ritaglia, let r = bordi(foglio, finale: true),
           r.area > 0.24 {
            func punto(_ p: CGPoint) -> CIVector {
                CIVector(x: p.x * foglio.extent.width, y: p.y * foglio.extent.height)
            }
            let corretta = foglio.applyingFilter("CIPerspectiveCorrection", parameters: [
                "inputTopLeft": punto(r.punti[0]), "inputTopRight": punto(r.punti[1]),
                "inputBottomRight": punto(r.punti[2]), "inputBottomLeft": punto(r.punti[3])
            ])
            if min(corretta.extent.width, corretta.extent.height) > 200 {
                foglio = corretta
                ritagliata = true
            }
        }
        func leggiLato(_ parte: CIImage, tipo: TipoPagina) throws -> Acquisizione {
            try autoreleasepool {
                let pagina = riduci(parte, lato:2688)
                guard let raster = contesto.createCGImage(pagina,from:pagina.extent.integral,format:.RGBA8,colorSpace:spazio)
                else { throw Problema.immagine }
                return try riconosci(raster,lingua:lingua,ritagliata:ritagliata,filtri:filtri,tipo:tipo,intensita:intensita)
            }
        }
        // Il ritaglio precede la riduzione alla risoluzione di lettura.
        // I due originali coprono l'intera pagina rettificata senza sovrapporsi.
        let unico = riduci(foglio,lato:3200)
        if separa, tipo == .aperto || tipo == .automatico,
           let x = LibroAperto.dorso(unico,esplicito:tipo == .aperto) {
            let (sx,dx) = unico.extent.divided(atDistance:CGFloat(x),from:.minXEdge)
            let singola: TipoPagina = tipo == .aperto ? .libro : .automatico
            let prima = try leggiLato(unico.cropped(to:sx),tipo:singola)
            let seconda = try leggiLato(unico.cropped(to:dx),tipo:singola)
            if !prima.pagina.lines.isEmpty && !seconda.pagina.lines.isEmpty { return [prima,seconda] }
        }
        // Con un solo lato leggibile, restituisci la foto completa.
        return [try leggiLato(unico,tipo:tipo == .aperto ? .piano : tipo)]
    }

    // Il fondo viene stimato su una miniatura. Chiusura morfologica e
    // sfocatura colmano i tratti sottili, seguendo invece le ombre ampie.
    private static func attenuaRetro(_ sorgente: CIImage, livello: Int) -> CIImage? {
        let r = sorgente.extent
        let w = Int(r.width), h = Int(r.height)
        let piccola = riduci(sorgente, lato: 800)
        let scala = r.width / piccola.extent.width
        let fondo = piccola.clampedToExtent()
            .applyingFilter("CIColorControls", parameters:[kCIInputSaturationKey:0])
            .applyingFilter("CIMorphologyMaximum", parameters:[kCIInputRadiusKey:5])
            .applyingFilter("CIMorphologyMinimum", parameters:[kCIInputRadiusKey:5])
            .applyingGaussianBlur(sigma:6)
            .cropped(to:piccola.extent).clampedToExtent()
            .transformed(by:CGAffineTransform(scaleX:scala, y:scala))
        guard let grigio = CGColorSpace(name:CGColorSpace.genericGrayGamma2_2) else { return nil }
        var carta = [UInt8](repeating:0, count:w*h)
        contesto.render(fondo, toBitmap:&carta, rowBytes:w, bounds:r, format:.L8, colorSpace:grigio)
        // A 65 si conserva la curva della 1.1 (15). Sotto 65 si riduce
        // la miscelazione, sopra si recupera più stampa grigia sul fondo.
        let miscela = min(1, Float(livello)/65) * 0.992
        let soglia = 0.115 + max(0, Float(livello-65)) * 0.0016
        var pixel = Data(count:w*h*4)
        pixel.withUnsafeMutableBytes { (buffer: UnsafeMutableRawBufferPointer) in
            contesto.render(sorgente, toBitmap:buffer.baseAddress!, rowBytes:w*4, bounds:r, format:.RGBA8, colorSpace:spazio)
            let p = buffer.bindMemory(to:UInt8.self)
            for i in carta.indices {
                let j = i*4
                let maxRGB = max(p[j],p[j+1],p[j+2]), minRGB = min(p[j],p[j+1],p[j+2])
                // Protegge inchiostro colorato e aree scure. La curva morbida
                // riduce la stampa tenue senza una soglia bianco/nero.
                let peso = max(0, 1 - Float(maxRGB-minRGB)/55) * min(1,max(0,(Float(carta[i])-100)/65))
                if peso == 0 { continue }
                let bianco = max(1,Float(carta[i]))
                let scarto = max(0,1 - Float(maxRGB)/bianco)
                let recupero = min(soglia,scarto * 0.995) * max(0, min(1,(0.31-scarto)/0.18))
                for k in j...j+2 {
                    let v = Float(p[k])
                    let nuovo = min(255,255 * (v/bianco + recupero))
                    p[k] = UInt8(v + peso * miscela * (nuovo-v) + 0.5)
                }
            }
        }
        return CIImage(bitmapData:pixel, bytesPerRow:w*4, size:r.size, format:.RGBA8, colorSpace:spazio)
    }

    private static func comprimi(_ foto: CIImage) -> Data? {
        contesto.jpegRepresentation(of:foto, colorSpace:spazio,
            options:[CIImageRepresentationOption(rawValue:"LossyCompressionQuality"):0.91])
    }

    private static func elabora(_ sorgente: CIImage, filtri: Filtri) throws -> CGImage {
        var lavoro = sorgente
        if filtri.retro > 0 {
            guard let pulita = attenuaRetro(sorgente, livello:filtri.retro) else { throw Problema.immagine }
            lavoro = pulita
        }
        if filtri.apple > 0 {
            guard let filtro = CIFilter(name:"CIDocumentEnhancer", parameters:[
                kCIInputImageKey:lavoro, "inputAmount":Double(filtri.apple)/100
            ]), let filtroApple = filtro.outputImage else { throw Problema.immagine }
            lavoro = filtroApple.cropped(to:sorgente.extent)
        }
        guard let copia = contesto.createCGImage(lavoro, from:sorgente.extent, format:.RGBA8, colorSpace:spazio)
        else { throw Problema.immagine }
        return copia
    }

    // Una sessione lavora sempre sullo stesso JPEG, anche dopo molte regolazioni.
    final class Regolazione {
        private let base: Data
        private let sorgente: CIImage
        private var miniatura: CIImage?
        private var stimaEseguita = false
        private var stima: Curvatura?
        private var miniaturaDistesa: (Curvatura,CIImage)?

        private func geometria(_ intensita: Int, conserva: Curvatura?) -> Curvatura? {
            guard intensita > 0 else { return nil }
            // Sui fogli con fonti viene sempre ripresa la stima salvata.
            if conserva == nil && !stimaEseguita {
                stima = Curvatura.stima(sorgente, libro:true)
                stimaEseguita = true
            }
            var curva = conserva ?? stima
            curva?.intensita = min(100,intensita)
            return curva
        }

        init(base: Data) throws {
            guard let foto = CIImage(data:base), !foto.extent.isEmpty,
                  max(foto.extent.width, foto.extent.height) <= 2700 else { throw Problema.immagine }
            self.base = base
            self.sorgente = foto
        }

        func applica(_ filtri: Filtri, anteprima: Bool, linguaOCR: String?, intensita: Int = 0,
                     conserva: Curvatura? = nil) throws -> (jpeg:Data, pagina:PaginaOCR?, curvatura:Curvatura?) {
            let curva = geometria(intensita, conserva:conserva)
            let elaborata = filtri.attivi || curva != nil
            let ingresso: CIImage
            if anteprima {
                if let miniatura { ingresso = miniatura }
                else {
                    let piccola = riduci(sorgente, lato:1024)
                    guard let raster = contesto.createCGImage(piccola, from:piccola.extent.integral,
                                                              format:.RGBA8, colorSpace:spazio)
                    else { throw Problema.immagine }
                    ingresso = CIImage(cgImage:raster)
                    miniatura = ingresso
                }
            } else {
                if !elaborata && linguaOCR == nil { return (base,nil,nil) }
                ingresso = sorgente
            }
            var pagina = ingresso
            if let curva {
                if anteprima, let (modello,immagine) = miniaturaDistesa, modello == curva { pagina = immagine }
                else {
                    pagina = try curva.raddrizza(ingresso)
                    if anteprima { miniaturaDistesa = (curva,pagina) }
                }
            }
            let copia = try elabora(pagina, filtri:filtri)
            guard let jpeg = (anteprima || elaborata) ? comprimi(CIImage(cgImage:copia)) : base
            else { throw Problema.immagine }
            if anteprima { return (jpeg,nil,curva) }
            return (jpeg, try linguaOCR.map { try leggi(copia, lingua:$0) }, curva)
        }
    }

    static func riconosci(_ raster: CGImage, lingua: String, ritagliata: Bool, filtri: Filtri,
                          origine: PaginaOCR.Origine = .foto, tipo: TipoPagina = .automatico,
                          intensita: Int = 100) throws -> Acquisizione {
        let sorgente = CIImage(cgImage:raster)
        guard let base = comprimi(sorgente) else { throw Problema.immagine }
        func senzaFiltri() throws -> Acquisizione {
            var pagina = try leggi(raster, lingua:lingua)
            pagina.origine = origine
            pagina.filtri = .init(retro:0, apple:0)
            return .init(pagina:pagina, jpeg:base, ritagliata:ritagliata)
        }
        var curva: Curvatura?
        if origine == .foto && tipo != .piano && intensita > 0 {
            curva = Curvatura.stima(sorgente, libro:tipo == .libro)
            curva?.intensita = min(100,intensita)
        }
        guard filtri.attivi || curva != nil,
              let lavoro = try? (curva?.raddrizza(sorgente) ?? sorgente),
              let copia = try? elabora(lavoro, filtri:filtri),
              let jpeg = comprimi(CIImage(cgImage:copia)), jpeg != base,
              var pagina = try? leggi(copia, lingua:lingua), !pagina.lines.isEmpty
        else { return try senzaFiltri() }
        pagina.origine = origine
        pagina.filtri = filtri
        pagina.curvatura = curva
        return .init(pagina:pagina, jpeg:jpeg, ritagliata:ritagliata, originale:base)
    }
}
