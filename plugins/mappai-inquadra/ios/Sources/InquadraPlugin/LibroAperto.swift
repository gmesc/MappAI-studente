import CoreImage
import Foundation

/// Riconosce l'ombra della rilegatura su una copia ridotta della foto
/// rettificata. Non basta il vuoto tra due colonne o una linea verticale.
enum LibroAperto {
    static func dorso(_ foto: CIImage, esplicito: Bool) -> Int? {
        let r = foto.extent
        let rapporto = r.width/r.height
        guard r.width >= 720, r.height >= 480, (1.03...2.15).contains(rapporto) else { return nil }
        let scala = min(1,1152/r.width)
        let w = Int(r.width*scala), h = Int(r.height*scala)
        let mini = foto.transformed(by:.init(translationX:-r.minX,y:-r.minY))
            .transformed(by:.init(scaleX:scala,y:scala))
        var toni = [UInt8](repeating:0,count:w*h)
        Foglio.contesto.render(mini,toBitmap:&toni,rowBytes:w,bounds:CGRect(x:0,y:0,width:w,height:h),
                               format:.L8,colorSpace:CGColorSpaceCreateDeviceGray())
        // Stima il tono della carta ignorando i tratti di testo e i margini.
        var carta = [Int](repeating:0,count:w)
        for x in 0..<w {
            var istogramma = [Int](repeating:0,count:256)
            for y in stride(from:h/10,to:h-h/10,by:3) { istogramma[Int(toni[y*w+x])] += 1 }
            var n = 0
            for valore in (0...255).reversed() {
                n += istogramma[valore]
                if n >= h/15 { carta[x] = valore; break }
            }
        }

        let raggio = w/300, vicino = w/90, esterno = w/18
        let minimo = esplicito ? 17 : 31
        func media(_ x: Int) -> Int {
            carta[(x-raggio)...(x+raggio)].reduce(0,+)/(2*raggio+1)
        }
        var candidati = [(x:Int, forza:Int)]()
        for x in w*34/100...w*66/100 {
            let fondo = media(x)
            let sinistra = media(x-esterno), destra = media(x+esterno)
            let profondita = min(sinistra,destra)-fondo
            guard min(sinistra,destra) > 145, profondita >= minimo else { continue }
            // L'ombra si attenua gradualmente sui due lati. Escludi i filetti
            // sottili e le bande uniformi delle tabelle.
            let a = media(x-vicino), b = media(x+vicino)
            guard min(a,b)-fondo >= max(4,profondita/12),
                  min(sinistra-a,destra-b) >= max(4,profondita/6) else { continue }
            candidati.append((x, 2*profondita-abs(a-b)))
        }
        // Due pieghe distinte e di forza simile non identificano un dorso.
        // I punti vicini appartengono invece alla stessa ombra.
        guard let migliore = candidati.max(by: { $0.forza < $1.forza }), migliore.forza > 0,
              !candidati.contains(where: {
                  abs($0.x-migliore.x) > 2*vicino && 100*$0.forza >= 85*migliore.forza
              }) else { return nil }
        let centro = migliore.x

        // La discesa deve essere continua in altezza. Nella zona del taglio
        // non devono passare parole, nemmeno nel titolo o in una didascalia.
        var righeOmbra = 0
        var attraversate = [Bool](repeating:false,count:h)
        var righeSx = 0, righeDx = 0
        let fascia = w/65
        for y in 0..<h {
            let base = y*w
            let fondo = Int(toni[base+centro])
            let lato = min(toni[base+centro-esterno],toni[base+centro+esterno])
            if Int(lato)-fondo >= minimo*2/3 { righeOmbra += 1 }
            var scuri = 0
            for x in (centro-fascia)...(centro+fascia) where Int(toni[base+x]) < carta[x]-48 {
                scuri += 1
            }
            attraversate[y] = scuri >= 2
            if y < h/16 || y >= h-h/16 { continue }
            func inchiostro(_ intervallo: Range<Int>) -> Bool {
                var n = 0
                for x in intervallo where carta[x] > 115 && Int(toni[base+x]) < carta[x]-65 {
                    n += 1
                }
                return n >= max(5,intervallo.count/42) && n < intervallo.count/2
            }
            if inchiostro((w/12)..<(centro-esterno)) { righeSx += 1 }
            if inchiostro((centro+esterno)..<(w-w/12)) { righeDx += 1 }
        }
        // Il tavolo può entrare come un cuneo scuro nel bordo della
        // rilegatura. Escludi solo il tratto continuo a contatto col bordo.
        let basso = attraversate.prefix(while: { $0 }).count
        let alto = attraversate.reversed().prefix(while: { $0 }).count
        let interne = attraversate.filter { $0 }.count-basso-alto
        guard max(basso,alto) < h/12, interne <= max(2,h/220),
              righeOmbra*100 >= h*(esplicito ? 68 : 78),
              min(righeSx,righeDx) >= h/50 else { return nil }
        return Int((Double(centro)/scala).rounded())
    }
}
