// swiftc -O Foglio.swift Curvatura.swift LibroAperto.swift ProvaRegolazione.swift -o ProvaRegolazione
import CoreImage
import CoreText
import Foundation

@main
struct ProvaRegolazione {
    static let spazio = CGColorSpace(name: CGColorSpace.sRGB)!
    static let contesto = CIContext()

    static func foglio() -> Data {
        let c = CGContext(data:nil, width:1200, height:1600, bitsPerComponent:8, bytesPerRow:0,
                          space:spazio, bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
        for x in 0..<1200 {
            let t = 0.66 + 0.32 * CGFloat(x)/1200
            c.setFillColor(red:t, green:t, blue:t, alpha:1)
            c.fill(CGRect(x:x,y:0,width:1,height:1600))
        }
        c.setFillColor(gray:0,alpha:0.14)
        c.fill(CGRect(x:160,y:320,width:850,height:10))
        let font = CTFontCreateWithName("Helvetica" as CFString, 52, nil)
        let s = NSAttributedString(string:"I semi sono 39.", attributes:[
            NSAttributedString.Key(kCTFontAttributeName as String):font])
        c.textPosition = CGPoint(x:100,y:1200)
        CTLineDraw(CTLineCreateWithAttributedString(s), c)
        return contesto.jpegRepresentation(of:CIImage(cgImage:c.makeImage()!),colorSpace:spazio)!
    }

    static func tono(_ jpeg:Data, y:CGFloat) -> Int {
        let foto = CIImage(data:jpeg)!
        var px = [UInt8](repeating:0,count:4)
        contesto.render(foto,toBitmap:&px,rowBytes:4,
                        bounds:CGRect(x:floor(foto.extent.width/2),y:floor(foto.extent.height*y/1600),width:1,height:1),
                        format:.RGBA8,colorSpace:spazio)
        return Int(px[0])
    }

    static func main() throws {
        let originale = foglio()
        let sessione = try Foglio.Regolazione(base:originale)
        func risultato(_ retro:Int, _ apple:Int) throws -> Data {
            let r = try sessione.applica(.init(retro:retro, apple:apple), anteprima:false, linguaOCR:nil)
            precondition(r.pagina == nil)
            return r.jpeg
        }
        let intermedia = try risultato(35,0)
        let forte = try risultato(100,0)
        let spenta = try risultato(0,0)
        let ritorno = try risultato(35,0)
        precondition(spenta == originale && intermedia == ritorno)
        let valori = [spenta,intermedia,forte].map { tono($0,y:325) }
        print("Riduzione del retro 0, 35, 100 · toni",valori)
        precondition(valori[0]+5 < valori[1] && valori[1]+5 < valori[2])

        var tempi = [Double]()
        var campioni = [Data]()
        for n in stride(from:0,through:100,by:10) {
            let inizio = Date()
            let bozza = try sessione.applica(.init(retro:0, apple:n), anteprima:true, linguaOCR:"it")
            let foto = CIImage(data:bozza.jpeg)!
            guard bozza.pagina == nil, foto.extent.height <= 1024,
                  abs(foto.extent.width / foto.extent.height - 0.75) < 0.002
            else { print("L’anteprima deve essere ridotta, proporzionata e senza OCR"); exit(1) }
            tempi.append(Date().timeIntervalSince(inizio)*1000)
            campioni.append(bozza.jpeg)
        }
        precondition(campioni.first != campioni[5] && campioni[5] != campioni.last)
        print("Anteprime Apple 0–100 · mediana ms", Int(tempi.sorted()[5]))
        let finale = try sessione.applica(.init(retro:35,apple:42), anteprima:false, linguaOCR:"it")
        guard let pagina = finale.pagina, pagina.width == 1200, pagina.height == 1600,
              pagina.lines.contains(where:{ $0.text.contains("39") }) else { print("Pagina illeggibile"); exit(1) }
        print("Applicazione · dimensioni e OCR verificati")
    }
}
