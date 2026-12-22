import CoreImage
import Foundation

/// Flessione verticale delle righe verso il dorso, in frazioni della pagina.
/// Come in Core Image, l'origine è in basso a sinistra. La stessa stima si
/// applica al JPEG intero e alla miniatura, indipendentemente dalla risoluzione.
struct Curvatura: Codable, Equatable {
    let sinistra: Bool
    let basso: Double
    let alto: Double
    var intensita = 100

    private struct Punto {
        let x: Double, y: Double, altezza: Double
    }
    private struct Misura {
        let quota: Double, ampiezza: Double, guadagno: Double
    }

    private static func profilo(_ x: Double, sinistra: Bool) -> Double {
        let d = sinistra ? 1-x : x
        return d*d*d*d
    }

    /// Cerca le righe in fasce verticali parzialmente sovrapposte. Il livello
    /// della carta è locale alla fascia per tollerare l'ombra della piega.
    private static func tracce(_ toni: [UInt8], w: Int, h: Int) -> [[Punto]] {
        var tratti = [[Punto]]()
        let passo = max(8,w/40)
        for x in stride(from:passo,through:w-passo,by:passo) {
            var istogramma = [Int](repeating:0,count:256)
            for y in 0..<h {
                for i in (x-passo)..<(x+passo) { istogramma[Int(toni[y*w+i])] += 1 }
            }
            var carta = 255, chiari = 0
            while carta > 0 && chiari < passo*h/3 {
                chiari += istogramma[carta]
                carta -= 1
            }
            guard carta > 95 else { continue }
            let soglia = UInt8(carta*72/100)
            var inizio = 0, fine = -4, somma = 0, n = 0
            for y in 0..<(h+3) {
                var scuri = 0
                if y < h {
                    for i in (x-passo)..<(x+passo) where toni[y*w+i] < soglia { scuri += 1 }
                }
                if scuri >= max(2,passo/9) {
                    if n == 0 { inizio = y }
                    somma += scuri*y
                    n += scuri
                    fine = y
                } else if n > 0 && y-fine > 2 {
                    let altezza = fine-inizio+1
                    defer { n = 0; somma = 0 }
                    guard altezza >= 4, altezza < h/13, n > altezza*passo/6,
                          n < altezza*passo*3/2 else { continue }
                    let p = Punto(x:Double(x)/Double(w),y:Double(somma)/Double(n*h),altezza:Double(altezza)/Double(h))
                    var migliore: Int?
                    var distanza = 1.0
                    for j in tratti.indices.reversed() {
                        let precedente = tratti[j].last!
                        let dx = p.x-precedente.x
                        guard dx > 0 && dx < 0.066 else { continue }
                        let differenza = abs(p.y-precedente.y)
                        let media = (p.altezza+precedente.altezza)/2
                        if abs(p.altezza-precedente.altezza) < media && differenza < min(distanza,0.63*media+dx*0.10) {
                            distanza = differenza
                            migliore = j
                        }
                    }
                    if let migliore { tratti[migliore].append(p) }
                    else { tratti.append([p]) }
                }
            }
        }
        return tratti.filter { $0.count >= 19 && $0.last!.x-$0.first!.x >= 0.56 }
    }

    // Sottrai prima la migliore retta. Un'inclinazione della pagina non
    // costituisce una prova di curvatura. Stima solo lo scarto residuo.
    private static func misura(_ punti: [Punto], sinistra: Bool) -> Misura? {
        guard sinistra ? punti.first!.x < 0.19 : punti.last!.x > 0.81 else { return nil }
        let n = Double(punti.count)
        let mx = punti.reduce(0) { $0+$1.x } / n
        let my = punti.reduce(0) { $0+$1.y } / n
        let f = punti.map { profilo($0.x,sinistra:sinistra) }
        let mf = f.reduce(0,+) / n
        var xx = 0.0, xy = 0.0, xf = 0.0
        for (p,v) in zip(punti,f) {
            let x = p.x-mx
            xx += x*x
            xy += x*(p.y-my)
            xf += x*(v-mf)
        }
        guard xx > 0 else { return nil }
        var yy = 0.0, ff = 0.0, yf = 0.0
        for (p,v) in zip(punti,f) {
            let y = (p.y-my) - (p.x-mx)*xy/xx
            let a = (v-mf) - (p.x-mx)*xf/xx
            yy += y*y
            ff += a*a
            yf += a*y
        }
        guard ff > 0, yy > 0 else { return nil }
        let ampiezza = yf/ff
        let guadagno = yf*yf/(ff*yy)
        guard guadagno > 0.52, abs(ampiezza) > 0.005, abs(ampiezza) < 0.08 else { return nil }
        return .init(quota:my,ampiezza:ampiezza,guadagno:guadagno)
    }

    private static func mediana(_ valori: [Double]) -> Double {
        let v = valori.sorted()
        return (v[(v.count-1)/2]+v[v.count/2])/2
    }

    static func stima(_ foto: CIImage, libro: Bool = false) -> Self? {
        let r = foto.extent
        guard min(r.width,r.height) >= 280, r.width < 1.3*r.height else { return nil }
        let scala = min(1,1200/max(r.width,r.height))
        let piccola = foto.transformed(by:.init(translationX:-r.minX,y:-r.minY))
            .transformed(by:.init(scaleX:scala,y:scala))
        let w = Int(piccola.extent.width), h = Int(piccola.extent.height)
        guard w >= 320, h >= 320 else { return nil }
        var toni = [UInt8](repeating:0,count:w*h)
        Foglio.contesto.render(piccola,toBitmap:&toni,rowBytes:w,bounds:CGRect(x:0,y:0,width:w,height:h),
                               format:.L8,colorSpace:CGColorSpaceCreateDeviceGray())
        let righe = tracce(toni,w:w,h:h)
        let sx = righe.compactMap { misura($0,sinistra:true) }
        let dx = righe.compactMap { misura($0,sinistra:false) }
        let sinistra = sx.reduce(0){$0+$1.guadagno} > dx.reduce(0){$0+$1.guadagno}
        let misure = sinistra ? sx : dx
        let minimo = libro ? 3 : 4
        guard misure.count >= minimo, libro || misure.count*2 >= righe.count else { return nil }
        // Stima robusta della variazione lungo il dorso. Un titolo, un
        // rientro o una figura non devono determinare la piega del libro.
        var pendenze = [Double]()
        for (i,a) in misure.enumerated() {
            for b in misure.dropFirst(i+1) where abs(b.quota-a.quota)>0.16 {
                pendenze.append((b.ampiezza-a.ampiezza)/(b.quota-a.quota))
            }
        }
        guard !pendenze.isEmpty else { return nil }
        let k = mediana(pendenze)
        let basso = mediana(misure.map { $0.ampiezza-k*$0.quota })
        let alto = basso+k
        let limite = max(abs(basso),abs(alto))
        let coerenti = misure.filter { abs($0.ampiezza-(basso+k*$0.quota)) < max(0.003,limite*0.25) }
        guard limite < 0.08, abs(k) < 0.12, coerenti.count >= minimo, coerenti.count*3 >= misure.count*2 else { return nil }
        return Self(sinistra:sinistra,basso:basso,alto:alto)
    }

    /// Per ogni pixel di destinazione leggi un solo punto nella sorgente.
    /// Lo spostamento sfuma a zero sui bordi orizzontali. La funzione resta
    /// crescente e i margini sono conservati alla stessa risoluzione.
    func raddrizza(_ foto: CIImage, intensita richiesta: Int? = nil) throws -> CIImage {
        let intensita = richiesta ?? self.intensita
        guard intensita > 0 else { return foto }
        let r = foto.extent.integral
        let w = Int(r.width), h = Int(r.height)
        let ampiezza = max(abs(basso),abs(alto))
        guard ampiezza > 0, ampiezza <= 0.08, abs(alto-basso) <= 0.12, min(w,h) > 1,
              max(w,h) <= 2700, intensita <= 100 else { throw Foglio.Problema.immagine }
        let curva = (0..<w).map { Self.profilo(Double($0)/Double(w-1),sinistra:sinistra) }
        var ingresso = [UInt8](repeating:0,count:w*h*4)
        Foglio.contesto.render(foto,toBitmap:&ingresso,rowBytes:w*4,bounds:r,format:.RGBA8,colorSpace:Foglio.spazio)
        var uscita = Data(count:ingresso.count)
        uscita.withUnsafeMutableBytes { (buffer:UnsafeMutableRawBufferPointer) in
            let dst = buffer.bindMemory(to:UInt8.self)
            for y in 0..<h {
                let t = Double(y)/Double(h-1)
                let sfuma = min(1,min(t,1-t)/(1.6*ampiezza))
                let scarto = (basso+t*(alto-basso))*Double(h-1)*sfuma*Double(intensita)/100
                for x in 0..<w {
                    let posizione = max(0,min(Double(h-1),Double(y)+scarto*curva[x]))
                    let y0 = Int(posizione), y1 = min(h-1,y0+1)
                    let a = 4*(y0*w+x), b = 4*(y1*w+x), j = 4*(y*w+x)
                    let frazione = Int((posizione-Double(y0))*256)
                    for k in 0..<3 {
                        let valore = Int(ingresso[a+k])*(256-frazione)+Int(ingresso[b+k])*frazione
                        dst[j+k] = UInt8((valore+128)>>8)
                    }
                    dst[j+3] = 255
                }
            }
        }
        return CIImage(bitmapData:uscita,bytesPerRow:w*4,size:r.size,format:.RGBA8,colorSpace:Foglio.spazio)
    }
}
