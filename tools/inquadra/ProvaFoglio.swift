// Prova dell'OCR con un foglio disegnato da CoreText. Nessun file reale.
import Foundation
import CoreText
import CoreImage
import ImageIO

@main
enum ProvaFoglio {
    static func foglio(citta: Bool = false) -> CGImage {
        let c = CGContext(data: nil, width: 1200, height: 1600, bitsPerComponent: 8,
                          bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        c.setFillColor(CGColor(gray: 1, alpha: 1))
        c.fill(CGRect(x: 0, y: 0, width: 1200, height: 1600))
        c.setFillColor(CGColor(gray: 0.07, alpha: 1))
        let righe = citta ? [
            (1435, 66, "La città di Riva"),
            (1295, 45, "Nel gioco di classe siamo gli abitanti"),
            (1230, 45, "di una città immaginaria."),
            (1090, 45, "Al mercato ogni negoziante vende i suoi"),
            (1025, 45, "prodotti e paga le imposte del comune."),
            (885, 45, "Il consiglio comunale decide le imposte"),
            (820, 45, "e sceglie i servizi per i cittadini."),
            (680, 45, "Con queste entrate la città apre"),
            (615, 45, "una biblioteca per tutti.")
        ] : [
            (1400, 62, "I semi in viaggio"),
            (1260, 39, "Il vento trasporta i semi leggeri."),
            (1195, 39, "Ogni seme cerca un terreno adatto."),
            (1010, 44, "6. Conta i frutti sul ramo."),
            (880, 44, "7. Cerchia i frutti che NON hanno semi."),
            (750, 44, "8. Disegna una mela.")
        ]
        for (y, corpo, testo) in righe {
            let font = CTFontCreateWithName("Helvetica" as CFString, CGFloat(corpo), nil)
            let s = NSAttributedString(string: testo, attributes: [
                NSAttributedString.Key(kCTFontAttributeName as String): font
            ])
            c.textPosition = CGPoint(x: 110, y: y)
            CTLineDraw(CTLineCreateWithAttributedString(s), c)
        }
        return c.makeImage()!
    }

    // Due pagine incurvate verso la rilegatura, con intensità diversa.
    static func libro(piega: CGFloat = 0.66) -> CIImage {
        let c = CGContext(data: nil, width: 2200, height: 1620, bitsPerComponent: 8,
                          bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        c.setFillColor(CGColor(gray: 0.20, alpha: 1))
        c.fill(CGRect(x: 0, y: 0, width: 2200, height: 1620))
        for destra in [false, true] {
            c.saveGState()
            c.translateBy(x: 1100, y: 0)
            if !destra { c.scaleBy(x: -1, y: 1) }
            c.move(to: CGPoint(x: 0, y: 160))
            c.addQuadCurve(to: CGPoint(x: 1010, y: 110), control: CGPoint(x: 210, y: 65))
            c.addLine(to: CGPoint(x: 1000, y: 1510))
            c.addQuadCurve(to: CGPoint(x: 0, y: 1460), control: CGPoint(x: 240, y: 1560))
            c.closePath()
            c.clip()
            c.setFillColor(CGColor(gray: destra ? 0.93 : 1, alpha: 1))
            c.fill(CGRect(x: 0, y: 0, width: 1100, height: 1620))
            for x in 0..<135 {
                c.setFillColor(CGColor(gray: 0, alpha: piega * pow(1 - CGFloat(x)/135, 2)))
                c.fill(CGRect(x: x, y: 0, width: 1, height: 1620))
            }
            c.restoreGState()
            let font = CTFontCreateWithName("Helvetica" as CFString, 44, nil)
            let righe = destra ? ["Montagne e colline", "La neve ricopre le cime.", "Le rocce sono antiche."] :
                ["Fiumi e laghi", "La sorgente si trova in alto.", "I fiumi raggiungono il mare."]
            for (i, riga) in righe.enumerated() {
                c.setFillColor(CGColor(gray: 0.05, alpha: 1))
                let testo = NSAttributedString(string: riga, attributes: [
                    NSAttributedString.Key(kCTFontAttributeName as String): font
                ])
                c.textPosition = CGPoint(x: destra ? 1170 : 175, y: 1320-i*98)
                CTLineDraw(CTLineCreateWithAttributedString(testo),c)
            }
        }
        return CIImage(cgImage: c.makeImage()!)
    }

    static func main() {
        do { try controlla() }
        catch { print("Prova interrotta", error); exit(1) }
    }

    static func controlla() throws {
        let sinistra = Foglio.Contorno(punti: [CGPoint(x:0.08,y:0.9), CGPoint(x:0.49,y:0.91),
            CGPoint(x:0.45,y:0.1), CGPoint(x:0.06,y:0.1)])
        precondition(sinistra.contiene([CGRect(x:0.15,y:0.42,width:0.25,height:0.03)]))
        precondition(!sinistra.contiene([CGRect(x:0.17,y:0.15,width:0.31,height:0.03)]))
        precondition(!sinistra.contiene([CGRect(x:0.56,y:0.55,width:0.23,height:0.03)]))
        precondition(sinistra.affiancato(a: sinistra) == nil)
        let immagine = foglio()
        let pagina = try Foglio.leggi(immagine, lingua: "it")
        let sette = pagina.lines.first { $0.text.contains("Cerchia") }
        guard let r = sette, let v = r.words.first(where: {
            (r.text as NSString).substring(with: NSRange(location: $0.start, length: $0.length)) == "NON"
        }) else { fatalError("La consegna o la negazione non sono state riconosciute") }
        precondition(pagina.width == 1200 && pagina.height == 1600)
        precondition((0.39...0.47).contains(v.box[1]) && v.box[0] > 0.3 && v.box[0] < 0.65)
        print("Vision · \(pagina.lines.count) righe · \(r.text) · NON \(v.box)")
        let fondo = CIImage(color: .init(red: 0.23, green: 0.28, blue: 0.3))
            .cropped(to: CGRect(x: 0, y: 0, width: 1550, height: 1980))
        let foto = CIImage(cgImage: immagine).applyingFilter("CIPerspectiveTransform", parameters: [
            "inputTopLeft": CIVector(x: 165, y: 1710), "inputTopRight": CIVector(x: 1300, y: 1820),
            "inputBottomLeft": CIVector(x: 65, y: 190), "inputBottomRight": CIVector(x: 1430, y: 80)
        ]).composited(over: fondo)
        let analisi = Foglio.anteprima(foto)
        guard let contorno = analisi.punti, contorno.count == 4, analisi.luce > 100,
              !analisi.ombra else { print("Contorno non riconosciuto", analisi); exit(1) }
        let acquisita = try Foglio.acquisisci(foto, lingua: "it", ritaglia: true)
        let p = acquisita.pagina
        // La correzione prospettica può aumentare la risoluzione. Verificare
        // invece il colore dei bordi sul JPEG effettivamente mostrato.
        guard let risultato = CIImage(data: acquisita.jpeg) else { exit(1) }
        let ctx = CIContext()
        var bianchi = 0
        for x in [0.04, 0.5, 0.96] {
            for y in [0.04, 0.96] {
                var tono: UInt8 = 0
                let rect = CGRect(x: floor(Double(p.width) * x), y: floor(Double(p.height) * y), width: 1, height: 1)
                ctx.render(risultato, toBitmap: &tono, rowBytes: 1, bounds: rect,
                           format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
                if tono > 200 { bianchi += 1 }
            }
        }
        print("Bordi interni bianchi", bianchi, "di 6")
        guard acquisita.ritagliata, bianchi == 6, (0.68...0.83).contains(Double(p.width) / Double(p.height)),
              p.lines.count == 6,
              p.lines.contains(where: { $0.text.contains("NON") }),
              p.lines.contains(where: { $0.text.contains("mela") }) else {
            print("Controllare prospettiva", p.width, p.height, p.lines.map(\.text)); exit(1)
        }
        print("Prospettiva · \(p.width) × \(p.height) · \(p.lines.count) righe")
        for intensita: CGFloat in [0.20, 0.72, 0.93] {
            let scena = libro(piega: intensita)
            let analisiLibro = Foglio.anteprima(scena)
            let coppia = try Foglio.acquisisciPagine(scena,lingua:"it",ritaglia:true,tipo:.aperto,separa:true)
            print("Pagine sul tavolo",intensita,coppia.map { $0.pagina.width })
            guard coppia.count == 2,
                  coppia[0].pagina.lines.contains(where:{ $0.text.contains("sorgente") }),
                  coppia[1].pagina.lines.contains(where:{ $0.text.contains("rocce") }) else { exit(1) }
            let acquisita = try Foglio.acquisisci(scena, lingua: "it", ritaglia: true)
            let righe = acquisita.pagina.lines.map(\.text)
            let xs = analisiLibro.punti?.map(\.x) ?? []
            guard let sx = xs.min(), let dx = xs.max(), sx < 0.1, dx > 0.9,
                  !analisiLibro.ombra, righe.count >= 6,
                  ["Fiumi", "Montagne", "sorgente", "rocce"].allSatisfy(righe.joined(separator:" ").contains)
            else { print("Libro incompleto", intensita, xs, righe); exit(1) }
            print("Libro · ombra \(intensita) · \(righe.count) righe · bordi \(Int(sx*100))–\(Int(dx*100))%")
        }
        let intera = try Foglio.acquisisci(libro(), lingua:"it", ritaglia:false)
        precondition(!intera.ritagliata && intera.pagina.width == 2200 && intera.pagina.height == 1620)
        if CommandLine.arguments.count > 1 {
            let dir = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
            try JSONEncoder().encode(p).write(to: dir.appendingPathComponent("pagina.json"))
            try acquisita.jpeg.write(to: dir.appendingPathComponent("pagina.jpg"))
            if CommandLine.arguments.contains("--aree") {
                let riva = try Foglio.acquisisci(CIImage(cgImage: foglio(citta: true)), lingua: "it", ritaglia: false)
                let testo = riva.pagina.lines.map(\.text).joined(separator: " ")
                precondition(["mercato","imposte","consiglio comunale","servizi"].allSatisfy(testo.contains))
                try JSONEncoder().encode(riva.pagina).write(to: dir.appendingPathComponent("riva.json"))
                try riva.jpeg.write(to: dir.appendingPathComponent("riva.jpg"))
                print("Evidenziatori · \(riva.pagina.lines.count) righe · quattro concetti riconosciuti")
            }
        }
    }
}
