// Prova locale senza UIKit. Usare solo i dati dimostrativi qui definiti.
import Foundation

@main
enum ProvaCartella {
    static func main() throws {
        // Un arresto forzato non lascia tempo a deinit. Al successivo avvio
        // si tolgono solo le copie proprie, mai un'altra cartella o un link.
        let fs = FileManager.default
        let tmp = fs.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory:true)
        let riservata = tmp.appendingPathComponent("mappai-inquadra-esportazioni", isDirectory:true)
        let scaduta = riservata.appendingPathComponent("Mappa-12AB34CD-567", isDirectory:true)
        let scelta = tmp.appendingPathComponent("Mappa-12AB34CD-567", isDirectory:true)
        let ignota = riservata.appendingPathComponent("Altra", isDirectory:true)
        let rimando = riservata.appendingPathComponent("Mappa-77777777-ABC")
        try fs.createDirectory(at:tmp,withIntermediateDirectories:false)
        defer { try? fs.removeItem(at:tmp) }
        for url in [scaduta,scelta,ignota] {
            try fs.createDirectory(at:url,withIntermediateDirectories:true)
            try Data("Esempio".utf8).write(to:url.appendingPathComponent("index.yaml"))
        }
        try fs.createSymbolicLink(at:rimando,withDestinationURL:scelta)
        try CartellaMappa.ripulisci(in:tmp)
        precondition(!fs.fileExists(atPath:scaduta.path))
        for url in [scelta,ignota,rimando] {
            let dati=try Data(contentsOf:url.appendingPathComponent("index.yaml"))
            precondition(dati == Data("Esempio".utf8))
        }
        let nodo = "---\nid: \"r0\"\nlabel: \"Scienze\"\n---\n"
        let file = ["index.yaml":"rootNodeLabel: \"Scienze\"\n","links.json":"[]","Nodi/r0.md":nodo]
        let cartella = try CartellaMappa(file)
        let seconda = try CartellaMappa(file)
        defer { seconda.elimina() }
        precondition(cartella.url != seconda.url)
        precondition(cartella.url.deletingLastPathComponent().lastPathComponent == "mappai-inquadra-esportazioni")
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
