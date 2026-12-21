import Foundation

/// Solo cartelle temporanee di nostra creazione. Non si cancella né si
/// ispeziona la destinazione che la persona sceglie nel selettore di File.
final class CartellaMappa {
    enum Errore: Error { case formato }
    let url: URL
    private var presente = false

    init(_ file: [String: String]) throws {
        let fissi = Set(["index.yaml", "links.json", "Nodi/r0.md"])
        guard fissi.isSubset(of: file.keys), file.count <= 10000,
              file.values.reduce(0, { $0 + $1.utf8.count }) <= 16 * 1024 * 1024 else {
            throw Errore.formato
        }
        for k in file.keys where !fissi.contains(k) {
            guard k.range(of: #"\ANodi/[ap][1-9][0-9]{0,15}\.md\z"#, options: .regularExpression) != nil
            else { throw Errore.formato }
        }
        let gestore = FileManager.default
        let nome = "Mappa-" + UUID().uuidString.prefix(12)
        url = gestore.temporaryDirectory.appendingPathComponent(nome, isDirectory: true)
        try gestore.createDirectory(at: url, withIntermediateDirectories: false)
        presente = true
        do {
            try gestore.createDirectory(at: url.appendingPathComponent("Nodi", isDirectory: true),
                                        withIntermediateDirectories: false)
            for (nome, valore) in file {
                var opzioni: Data.WritingOptions = [.withoutOverwriting]
                #if os(iOS)
                opzioni.insert(.completeFileProtection)
                #endif
                try Data(valore.utf8).write(to: url.appendingPathComponent(nome), options: opzioni)
            }
        } catch {
            elimina()
            throw error
        }
    }

    func elimina() {
        guard presente else { return }
        do {
            try FileManager.default.removeItem(at: url)
            presente = false
        } catch { /* un secondo tentativo alla fine della sessione */ }
    }
    deinit { elimina() }
}
