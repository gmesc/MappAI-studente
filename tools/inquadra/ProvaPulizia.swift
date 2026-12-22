// swiftc -O Foglio.swift Curvatura.swift LibroAperto.swift ProvaPulizia.swift -o ProvaPulizia
import Foundation
import CoreImage
import CoreText
import ImageIO

@main
struct ProvaPulizia {
    static let spazio = CGColorSpace(name: CGColorSpace.sRGB)!
    static func foglio(_ ombra: Bool) -> CIImage {
        let c = CGContext(data:nil, width:1200, height:1500, bitsPerComponent:8, bytesPerRow:0,
                          space:spazio, bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
        for x in 0..<1200 {
            let tono = ombra ? 0.97 - 0.31 * pow(1 - CGFloat(x)/1200, 2) : 1
            c.setFillColor(red:tono, green:tono, blue:tono, alpha:1)
            c.fill(CGRect(x:x,y:0,width:1,height:1500))
        }
        func stampa(_ frase: String, _ y: Int, _ opacita: CGFloat) {
            let font = CTFontCreateWithName("Helvetica" as CFString, 48, nil)
            let s = NSAttributedString(string:frase, attributes:[
                NSAttributedString.Key(kCTFontAttributeName as String):font,
                NSAttributedString.Key(kCTForegroundColorAttributeName as String):CGColor(gray:0,alpha:opacita)])
            c.textPosition = CGPoint(x:95,y:y)
            CTLineDraw(CTLineCreateWithAttributedString(s), c)
        }
        if ombra {
            c.saveGState()
            c.translateBy(x:1200,y:0)
            c.scaleBy(x:-1,y:1)
            for y in stride(from:470,through:1400,by:130) { stampa("Testo sul retro della pagina",y,0.105) }
            c.restoreGState()
        }
        stampa("La città è sul lago.",1260,1)
        stampa("Nel 2026 ci sono 37 libri.",970,0.88)
        stampa("NON saltare la riga.",720,0.52)
        c.setFillColor(red:0.12,green:0.58,blue:0.79,alpha:1)
        c.fill(CGRect(x:600,y:120,width:200,height:60))
        for (y, a) in [(320,0.10),(240,0.32)] {
            c.setFillColor(gray:0,alpha:a)
            c.fill(CGRect(x:160,y:y,width:700,height:6))
        }
        return CIImage(cgImage:c.makeImage()!)
    }

    static func main() throws {
        let ctx = CIContext()
        for ombra in [false,true] {
            var base = Data()
            var retro = 0, righeBase = 0
            for (retroOn, apple) in [(false,false),(true,false),(false,true),(true,true)] {
                let a = try Foglio.acquisisci(foglio(ombra), lingua:"it", ritaglia:false,
                                               filtri:.init(debleed:retroOn, documento:apple))
                if base.isEmpty { base = a.jpeg }
                guard (a.originale ?? a.jpeg) == base, (a.originale != nil) == (retroOn || apple),
                      let img = CIImage(data:a.jpeg), img.extent == CIImage(data:base)?.extent,
                      a.pagina.width == 1200, a.pagina.height == 1500 else { fatalError("Copia o geometria errata") }
                func rgb(_ x:Int,_ y:Int) -> [Int] {
                    var b = [UInt8](repeating:0,count:4)
                    ctx.render(img,toBitmap:&b,rowBytes:4,bounds:CGRect(x:x,y:y,width:1,height:1),format:.RGBA8,colorSpace:spazio)
                    return b.map(Int.init)
                }
                let foglio = rgb(600,360)[0], tenue = foglio - rgb(600,323)[0], tratto = foglio - rgb(600,243)[0]
                let blu = rgb(670,150)
                let testo = a.pagina.lines.map(\.text).joined(separator:" ")
                print("ombra",ombra,"retro",retroOn,"Apple",apple,"contrasto retro",tenue,"segno",tratto,"fondo",rgb(80,360)[0],"righe",a.pagina.lines.count)
                if !retroOn && !apple { retro = tenue; righeBase = a.pagina.lines.count }
                guard ["città","è","2026","37","NON"].allSatisfy(testo.contains), tratto >= 40,
                      blu[2] - blu[0] > 90, a.pagina.lines.allSatisfy({ $0.box.allSatisfy { (0...1).contains($0) } })
                else { print("Controllare testo e colore"); exit(1) }
                if retroOn {
                    guard !ombra || a.pagina.lines.count < righeBase, tenue < retro * 3/4, !ombra || rgb(80,360)[0] > 205
                    else { print("Riduzione insufficiente"); exit(1) }
                }
            }
        }
        let vuoto = CIImage(color:.white).cropped(to:CGRect(x:0,y:0,width:640,height:880))
        let a = try Foglio.acquisisci(vuoto, lingua:"it", ritaglia:false)
        precondition(a.originale == nil && a.pagina.lines.isEmpty)
    }
}
