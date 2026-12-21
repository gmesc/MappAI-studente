import Foundation
import CoreGraphics

/// Una sola richiesta alla volta. Lo scatto richiede angoli fermi rispetto
/// alla prima misura, così una deriva lenta non viene scambiata per stabilità.
struct Guida {
    enum Indicazione: String {
        case inquadra, luce, ombra, solleva, avvicina, sinistra, destra
        case alto, basso, parallelo, fuoco, fermo, scatta, manuale
    }
    private var riferimento: [CGPoint] = []
    private var inizio: TimeInterval = 0
    private var ultimo: TimeInterval = 0
    private var misure = 0

    mutating func valuta(punti: [CGPoint]?, luce: Double, ombra: Bool, fuoco: Bool,
                         automatico: Bool, tempo: TimeInterval) -> Indicazione {
        func correzione() -> Indicazione? {
            if luce < 67 { return .luce }
            guard let p = punti, p.count == 4 else { return .inquadra }
            let r = p.reduce(CGRect.null) { $0.union(CGRect(origin: $1, size: .zero)) }
            if r.width > 0.96 || r.height > 0.96 { return .solleva }
            if r.minX < 0.025 || r.midX < 0.34 { return .sinistra }
            if r.maxX > 0.975 || r.midX > 0.66 { return .destra }
            if r.minY < 0.025 || r.midY < 0.34 { return .alto }
            if r.maxY > 0.975 || r.midY > 0.66 { return .basso }
            if r.width * r.height < 0.26 { return .avvicina }
            let lati = zip(p, p.dropFirst() + [p[0]]).map { hypot($0.x - $1.x, $0.y - $1.y) }
            if min(lati[0], lati[2]) < max(lati[0], lati[2]) * 0.7 ||
                min(lati[1], lati[3]) < max(lati[1], lati[3]) * 0.7 { return .parallelo }
            if ombra { return .ombra }
            if !fuoco { return .fuoco }
            return automatico ? nil : .manuale
        }
        if let consiglio = correzione() {
            riferimento = []
            return consiglio
        }
        guard let p = punti else { return .inquadra }
        if riferimento.isEmpty || tempo - ultimo > 0.65 ||
            zip(p, riferimento).contains(where: { hypot($0.x - $1.x, $0.y - $1.y) > 0.018 }) {
            riferimento = p
            inizio = tempo
            misure = 0
        }
        ultimo = tempo
        misure += 1
        return tempo - inizio >= 0.7 && misure >= 3 ? .scatta : .fermo
    }
}
