// swiftc -O Foglio.swift Curvatura.swift LibroAperto.swift ProvaLibroAperto.swift -o ProvaLibroAperto
import CoreImage
import CoreText
import Foundation

@main
struct ProvaLibroAperto {
    enum Scena { case libro, colonne, divisore, griglia, titolo, vuota, parziale, duePieghe }
    static let w = 2400, h = 1620
    static let sx = ["Il fiume scorre verso il mare.", "La sorgente si trova a monte.",
                     "Le acque dei torrenti sono fredde.", "Il fiume attraversa la pianura."]
    static let dx = ["La collina ha un profilo dolce.", "Sulla cima si vedono le rocce.",
                     "Il sentiero sale tra le querce.", "La collina è coperta di boschi."]

    static func esempio(_ scena: Scena = .libro, dorso: Int = 1200, ombra: CGFloat = 0.57) -> CIImage {
        let c = CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:0,space:Foglio.spazio,
                          bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
        c.setFillColor(gray:1,alpha:1)
        c.fill(CGRect(x:0,y:0,width:w,height:h))
        let distanza = scena == .duePieghe ? 165 : 0
        for x in (dorso-distanza-153)...(dorso+distanza+153) {
            let dist = CGFloat(abs(abs(x-dorso)-distanza))
            if dist > 153 { continue }
            var profondita = ombra * pow(1-dist/153,2)
            if scena == .colonne { profondita = 0 }
            if scena == .divisore { profondita = dist < 4 ? 0.85 : 0 }
            if scena == .griglia { profondita = dist < 36 ? 0.42 : 0 }
            c.setFillColor(gray:0,alpha:profondita)
            c.fill(CGRect(x:x,y:0,width:1,height:scena == .parziale ? h/2 : h))
        }
        let font = CTFontCreateWithName("Helvetica" as CFString, 46, nil)
        func riga(_ testo:String, x:Int, y:Int, larghezza:Int) {
            let a = NSAttributedString(string:testo,attributes:[NSAttributedString.Key(kCTFontAttributeName as String):font])
            let linea = CTLineCreateWithAttributedString(a)
            c.saveGState()
            c.translateBy(x:CGFloat(x),y:CGFloat(y))
            c.scaleBy(x:Double(larghezza)/CTLineGetTypographicBounds(linea,nil,nil,nil),y:1)
            c.textPosition = .zero
            CTLineDraw(linea,c)
            c.restoreGState()
        }
        for i in 0..<10 {
            let y = 150+140*i
            riga(sx[i%4],x:108,y:y,larghezza:dorso-distanza-205)
            if scena != .vuota { riga(dx[i%4],x:dorso+distanza+100,y:y,larghezza:w-dorso-distanza-211) }
        }
        if scena == .titolo { riga("Testo su una riga che attraversa il centro",x:650,y:1540,larghezza:1100) }
        let disegno = CIImage(cgImage:c.makeImage()!)
        guard scena == .libro else { return disegno }
        // La piega è diversa sui due lati e l'ombra è presente anche dove non c'è testo.
        var pixel = [UInt8](repeating:0,count:w*h*4)
        Foglio.contesto.render(disegno,toBitmap:&pixel,rowBytes:w*4,bounds:disegno.extent,format:.RGBA8,colorSpace:Foglio.spazio)
        var copia = pixel
        for x in 0..<w {
            let t = x < dorso ? Double(x)/Double(dorso) : Double(w-x)/Double(w-dorso)
            let dy = Int((pow(t,3.5)*(x < dorso ? 33 : 48)).rounded())
            for y in 0..<h {
                let a = 4*(max(0,y-dy)*w+x), b = 4*(y*w+x)
                for k in 0..<3 { copia[b+k]=pixel[a+k] }
            }
        }
        return CIImage(bitmapData:Data(copia),bytesPerRow:w*4,size:disegno.extent.size,format:.RGBA8,colorSpace:Foglio.spazio)
    }

    static func main() throws {
        for dorso in [1200,1065,1330] {
            let trovato = LibroAperto.dorso(esempio(dorso:dorso),esplicito:false)
            print("Dorso",dorso,trovato ?? -1)
            guard abs((trovato ?? 0)-dorso)<10 else { exit(1) }
        }
        for scena:Scena in [.colonne,.divisore,.griglia,.titolo,.vuota,.parziale,.duePieghe] {
            let foto = esempio(scena)
            guard LibroAperto.dorso(foto,esplicito:false) == nil, LibroAperto.dorso(foto,esplicito:true) == nil
            else { print("Separazione inattesa",scena); exit(1) }
        }
        print("Colonne, divisori, riga trasversale, pagina vuota, dorso parziale e doppia piega conservati")
        if CommandLine.arguments.contains("--misure") { return }
        let foto = esempio()
        let pagine = try Foglio.acquisisciPagine(foto,lingua:"it",ritaglia:false,tipo:.automatico,separa:true)
        guard pagine.count == 2 else { print("Due pagine attese");exit(1) }
        for (i,r) in pagine.enumerated() {
            let testo = r.pagina.lines.map(\.text).joined(separator:" ")
            print("Pagina",i+1,r.pagina.width,r.pagina.height,r.pagina.lines.count,"righe, dorso a sinistra",r.pagina.curvatura?.sinistra as Any)
            guard r.pagina.width == w/2, r.pagina.height == h, r.pagina.lines.count == 10,
                  r.pagina.curvatura?.sinistra == (i == 1), r.originale != nil,
                  testo.contains(i == 0 ? "fiume" : "collina"), !testo.contains(i == 0 ? "collina" : "fiume")
            else { print("Errore di pagina",testo); exit(1) }
        }
        if let i = CommandLine.arguments.firstIndex(of:"--campione"),i+1<CommandLine.arguments.count {
            let dir = URL(fileURLWithPath:CommandLine.arguments[i+1],isDirectory:true)
            for (j,p) in pagine.enumerated() {
                try JSONEncoder().encode(p.pagina).write(to:dir.appendingPathComponent("pagina-\(j).json"))
                try p.jpeg.write(to:dir.appendingPathComponent("pagina-\(j).jpg"))
                try p.originale!.write(to:dir.appendingPathComponent("base-\(j).jpg"))
            }
        }
        for (tipo,separa) in [(Foglio.TipoPagina.libro,true),(.piano,true),(.aperto,false)] {
            let intera = try Foglio.acquisisciPagine(foto,lingua:"it",ritaglia:false,tipo:tipo,separa:separa)
            guard intera.count == 1 && intera[0].pagina.width == w else { print("Taglio indesiderato");exit(1) }
        }
        let piatto = try Foglio.acquisisciPagine(esempio(.colonne),lingua:"it",ritaglia:false,tipo:.aperto,separa:true)
        guard piatto.count == 1 && piatto[0].pagina.width == w else { print("Colonne separate"); exit(1) }
        let aperto = try Foglio.acquisisciPagine(esempio(dorso:1065),lingua:"it",ritaglia:true,tipo:.aperto,intensita:60,separa:true)
        guard aperto.count == 2, aperto.allSatisfy({$0.pagina.curvatura?.intensita == 60})
        else { print("Dorso decentrato",aperto.map { $0.pagina.width }); exit(1) }
        print("Dorso decentrato dopo la prospettiva",aperto.map { $0.pagina.width })
    }
}
