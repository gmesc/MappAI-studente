// Prova locale senza UIKit. Usare solo i dati dimostrativi qui definiti.
import Foundation

@main
enum ProvaCartella {
    static func main() throws {
        let nodo = "---\nid: \"r0\"\nlabel: \"Scienze\"\n---\n"
        let file = ["index.yaml":"rootNodeLabel: \"Scienze\"\n","links.json":"[]","Nodi/r0.md":nodo]
        let cartella = try CartellaMappa(file)
        let seconda = try CartellaMappa(file)
        defer { seconda.elimina() }
        precondition(cartella.url != seconda.url)
        let testo = try String(contentsOf: cartella.url.appendingPathComponent("Nodi/r0.md"), encoding: .utf8)
        precondition(testo == nodo)
        cartella.elimina()
        cartella.elimina()
        precondition(!FileManager.default.fileExists(atPath: cartella.url.path))
        precondition(FileManager.default.fileExists(atPath: seconda.url.path))
        for nome in ["../x", "Nodi/a0.md", "Nodi/p1.md\n", "Nodi/a3.md.jpg", "file.jpg", "Nodi/../p3.md", "Nodi/🐛.md", "Nodi/P2.md"] {
            var dati = file
            dati[nome] = nodo
            precondition((try? CartellaMappa(dati)) == nil)
        }
        var manca = file
        manca["links.json"] = nil
        precondition((try? CartellaMappa(manca)) == nil)
        print("Cartelle separate, nomi consentiti e pulizia verificati")
    }
}
