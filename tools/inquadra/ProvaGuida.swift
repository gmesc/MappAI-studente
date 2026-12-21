import Foundation
import CoreGraphics

@main
enum ProvaGuida {
    static func main() {
        var guida = Guida()
        let centro = CGRect(x: 0.14, y: 0.10, width: 0.72, height: 0.8)
        func passo(_ tempo: Double, _ r: CGRect?, luce: Double = 175,
                   ombra: Bool = false, fuoco: Bool = true, automatico: Bool = true) -> Guida.Indicazione {
            let punti = r.map { [CGPoint(x: $0.minX, y: $0.minY), CGPoint(x: $0.maxX, y: $0.minY),
                                CGPoint(x: $0.maxX, y: $0.maxY), CGPoint(x: $0.minX, y: $0.maxY)] }
            return guida.valuta(punti: punti, luce: luce, ombra: ombra, fuoco: fuoco,
                                automatico: automatico, tempo: tempo)
        }
        precondition(passo(0, nil) == .inquadra)
        precondition(passo(1, centro, luce: 40) == .luce)
        precondition(passo(2, centro, ombra: true) == .ombra)
        precondition(passo(3, centro.offsetBy(dx: 0.13, dy: 0)) == .destra)
        precondition(passo(4, centro.insetBy(dx: -0.135, dy: -0.1)) == .solleva)
        precondition(passo(5, centro.insetBy(dx: 0.22, dy: 0.21)) == .avvicina)
        precondition(passo(6, centro) == .fermo)
        precondition(passo(6.4, centro, fuoco: false) == .fuoco)
        precondition(passo(6.9, centro) == .fermo)
        precondition(passo(7.3, centro) == .fermo)
        precondition(passo(7.7, centro.offsetBy(dx: 0.004, dy: 0)) == .scatta)
        precondition(passo(8.0, centro, automatico: false) == .manuale)
        precondition(passo(8.4, centro) == .fermo)
        precondition(passo(9.9, centro) == .fermo, "un'interruzione azzera la stabilità")
        precondition(passo(10.1, centro.offsetBy(dx: 0.06, dy: 0)) == .fermo)
        precondition(passo(10.4, centro) == .fermo)
        precondition(passo(10.7, centro) == .fermo)
        print("Guida · bordi, luce, ombra, fuoco, stabilità, scatto e interruzioni verificati")
    }
}
