// swiftc -O Foglio.swift Curvatura.swift LibroAperto.swift ProvaCurvatura.swift -o ProvaCurvatura
import CoreImage
import CoreText
import Foundation

@main
struct ProvaCurvatura {
    static let spazio = CGColorSpace(name: CGColorSpace.sRGB)!
    static let contesto = CIContext()
    static let w = 1200, h = 1600
    static let basi = Array(stride(from:130, through:1460, by:120))
    static let testi = [
        "La città è attraversata da 39 piccoli canali.",
        "I canneti proteggono gli argini del fiume.",
        "I sentieri passano vicino alle vecchie case.",
        "Dal ponte si vedono le barche dei pescatori."
    ]

    // Disegno indipendente dalla stima. Le righe si piegano sempre di più
    // avvicinandosi al bordo, con una diversa ampiezza lungo la pagina.
    static func libro(sinistra: Bool = true, piega: Double = 44, pendenza: Double = 0,
                      righe: Int = 12, disegno: Bool = false, variabile: Bool = false) -> CIImage {
        let c = CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:0,
                          space:spazio, bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
        c.setFillColor(gray:1,alpha:1)
        c.fill(CGRect(x:0,y:0,width:w,height:h))
        let font = CTFontCreateWithName("Helvetica" as CFString, 46, nil)
        for (i,y) in basi.prefix(righe).enumerated() {
            let s = NSAttributedString(string:testi[i%testi.count], attributes:[
                NSAttributedString.Key(kCTFontAttributeName as String):font])
            let riga = CTLineCreateWithAttributedString(s)
            c.saveGState()
            c.translateBy(x:68,y:CGFloat(y))
            c.scaleBy(x:1060 / CTLineGetTypographicBounds(riga,nil,nil,nil),y:1)
            c.textPosition = .zero
            CTLineDraw(riga,c)
            c.restoreGState()
        }
        if disegno {
            c.setFillColor(red:0.1,green:0.3,blue:0.25,alpha:1)
            c.fillEllipse(in:CGRect(x:160,y:490,width:880,height:600))
        }
        let piana = CIImage(cgImage:c.makeImage()!)
        var originale = [UInt8](repeating:0,count:w*h*4)
        contesto.render(piana,toBitmap:&originale,rowBytes:w*4,bounds:piana.extent,format:.RGBA8,colorSpace:spazio)
        var uscita = [UInt8](repeating:255,count:originale.count)
        for x in 0..<w {
            let u = Double(x)/Double(w-1)
            let fattore = pow(sinistra ? 1-u : u, 3.6)
            for y in 0..<h {
                let t = Double(y)/Double(h)
                let spostamento = variabile ? (2*t-1) : (0.55+0.9*t)
                let scarto = piega*fattore*spostamento + pendenza*(u-0.5)
                let da = y-Int(scarto.rounded())
                guard da>=0 && da<h else { continue }
                for k in 0..<3 { uscita[(y*w+x)*4+k] = originale[(da*w+x)*4+k] }
            }
        }
        return CIImage(bitmapData:Data(uscita),bytesPerRow:w*4,size:piana.extent.size,format:.RGBA8,colorSpace:spazio)
    }

    // Scostamento medio dei baricentri dell'inchiostro in pixel, rispetto
    // alle stesse lettere prima della deformazione, compresi i due margini.
    static func misura(_ foto: CIImage) -> [Double] {
        precondition(foto.extent.width == CGFloat(w) && foto.extent.height == CGFloat(h))
        var toni = [UInt8](repeating:0,count:w*h)
        contesto.render(foto,toBitmap:&toni,rowBytes:w,bounds:foto.extent,format:.L8,colorSpace:CGColorSpaceCreateDeviceGray())
        var punti = [Double]()
        for base in basi {
            for x in stride(from:68, through:1080, by:48) {
                var somma = 0, n = 0
                for y in (base-45)..<(base+75) {
                    for i in x..<(x+48) where toni[y*w+i]<130 { somma += y; n += 1 }
                }
                punti.append(n > 0 ? Double(somma)/Double(n) : 0)
            }
        }
        return punti
    }
    static func scarto(_ foto: CIImage, riferimento: [Double]) -> Double {
        let insieme = zip(misura(foto),riferimento).filter { $1 > 0 }
        precondition(insieme.allSatisfy { $0.0>0 }, "Manca inchiostro su una riga")
        return insieme.reduce(0){$0+abs($1.0-$1.1)}/Double(insieme.count)
    }

    static func main() throws {
        let riferimento = misura(libro(piega:0))
        for (sinistra,piega) in [(true,44.0),(false,-42.0),(true,25.0),(false,27.0)] {
            let f = libro(sinistra:sinistra,piega:piega)
            let inizio = Date()
            guard let curva = Curvatura.stima(f), curva.sinistra == sinistra else {
                print("Dorso non riconosciuto",sinistra,piega); exit(1)
            }
            let intera = try curva.raddrizza(f)
            let tempo = Int(Date().timeIntervalSince(inizio)*1000)
            let prima = scarto(f,riferimento:riferimento)
            let dopo = scarto(intera,riferimento:riferimento)
            let meta = scarto(try curva.raddrizza(f,intensita:50),riferimento:riferimento)
            print(sinistra ? "Sinistra" : "Destra",piega,curva,"0/50/100",prima,meta,dopo,"ms",tempo)
            guard dopo < prima*0.42, prima > meta, meta > dopo else { exit(1) }
        }
        for f in [libro(piega:0),libro(piega:0,pendenza:64),libro(righe:2),libro(righe:1,disegno:true)] {
            guard Curvatura.stima(f) == nil else { print("Falso positivo");exit(1) }
        }
        print("Fogli piani, inclinati, disegno e dati insufficienti invariati")
        let opposta = libro(sinistra:false,piega:56,pendenza:12,variabile:true)
        guard let modello = Curvatura.stima(opposta), !modello.sinistra else {
            print("Curvatura variabile non riconosciuta"); exit(1)
        }
        let rif = misura(libro(piega:0,pendenza:12))
        let primaVariabile = scarto(opposta,riferimento:rif)
        let dopoVariabile = scarto(try modello.raddrizza(opposta),riferimento:rif)
        print("Cambio di segno e inclinazione",primaVariabile,dopoVariabile)
        guard dopoVariabile < primaVariabile * 0.5 else { exit(1) }
        if CommandLine.arguments.contains("--misure") { return }
        let foto = libro()
        let spenti = Foglio.Filtri(retro:0,apple:0)
        let base = try Foglio.acquisisci(foto,lingua:"it",ritaglia:false,filtri:spenti,tipo:.piano)
        precondition(base.originale == nil && base.pagina.curvatura == nil)
        let r = try Foglio.acquisisci(foto,lingua:"it",ritaglia:false,filtri:.init(retro:0,apple:0))
        let prima = scarto(foto,riferimento:riferimento)
        let dopo = scarto(CIImage(data:r.jpeg)!,riferimento:riferimento)
        print("Dorso a sinistra · scarto iniziale e finale",prima,dopo)
        let valide = r.pagina.lines.filter { $0.text.contains("39") && $0.text.contains("città") }
        print("Vision",r.pagina.lines.count,"righe,",valide.count,"con cifra e accento")
        guard dopo < prima*0.35, let originale = r.originale, originale == base.jpeg,
              let curva = r.pagina.curvatura, curva.intensita == 100, valide.count == 3,
              r.pagina.lines.count == basi.count else { print("Correzione o lettura incompleta"); exit(1) }
        if let i = CommandLine.arguments.firstIndex(of:"--campione"),i+1<CommandLine.arguments.count {
            let dir = URL(fileURLWithPath:CommandLine.arguments[i+1],isDirectory:true)
            try JSONEncoder().encode(r.pagina).write(to:dir.appendingPathComponent("distesa.json"))
            try r.jpeg.write(to:dir.appendingPathComponent("distesa.jpg"))
            try originale.write(to:dir.appendingPathComponent("base.jpg"))
        }
        let dati = try JSONDecoder().decode(PaginaOCR.self,from:JSONEncoder().encode(r.pagina))
        let sessione = try Foglio.Regolazione(base:originale)
        let zero = try sessione.applica(spenti,anteprima:false,linguaOCR:nil)
        precondition(zero.jpeg == originale && zero.curvatura == nil)
        let bozza = try sessione.applica(spenti,anteprima:true,linguaOCR:"it",intensita:55)
        precondition(bozza.curvatura?.intensita == 55 && bozza.pagina == nil)
        let meta = try sessione.applica(spenti,anteprima:false,linguaOCR:"it",intensita:55)
        precondition(meta.curvatura == bozza.curvatura && meta.pagina?.lines.count == basi.count)
        let riaperta = try sessione.applica(spenti,anteprima:false,linguaOCR:nil,intensita:100,conserva:dati.curvatura)
        precondition(riaperta.pagina == nil && riaperta.curvatura == curva)
        let ritorno = scarto(CIImage(data:riaperta.jpeg)!,riferimento:riferimento)
        let mezzo = scarto(CIImage(data:meta.jpeg)!,riferimento:riferimento)
        print("Riapertura",ritorno,"al 55%",mezzo)
        precondition(abs(ritorno-dopo) < 0.15 && ritorno < mezzo && mezzo < prima)
    }
}
