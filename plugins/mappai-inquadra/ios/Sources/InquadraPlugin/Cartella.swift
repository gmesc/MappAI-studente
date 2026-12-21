import Foundation

/// Solo cartelle temporanee di nostra creazione. Non si cancella né si
/// ispeziona la destinazione che la persona sceglie nel selettore di File.
final class CartellaMappa {
    enum Errore: Error { case formato }
    let url: URL
    private var presente = false
    private static let nomeSpazio = "mappai-inquadra-esportazioni"

    // Un solo giro per processo. Anche se Capacitor ricrea il ponte o
    // l'esportazione parte subito, la copia in uso non viene ripulita.
    private static let primoAvvio: Void = {
        #if os(iOS)
        try? ripulisci(in: FileManager.default.temporaryDirectory)
        #endif
    }()
    static func avvia() { _ = primoAvvio }

    private static func directory(_ url: URL) throws -> Bool {
        let tipo = try url.resourceValues(forKeys: [.isDirectoryKey, .isSymbolicLinkKey])
        return tipo.isDirectory == true && tipo.isSymbolicLink == false
    }
    static func ripulisci(in temporanei: URL) throws {
        let fs = FileManager.default
        let spazio = temporanei.appendingPathComponent(nomeSpazio, isDirectory: true)
        guard fs.fileExists(atPath: spazio.path), try directory(spazio) else { return }
        let copie = try fs.contentsOfDirectory(at: spazio, includingPropertiesForKeys: [.isDirectoryKey, .isSymbolicLinkKey])
        for copia in copie {
            guard copia.lastPathComponent.range(of: #"\AMappa-[0-9A-F]{8}-[0-9A-F]{3}\z"#, options: .regularExpression) != nil,
                  (try? directory(copia)) == true else { continue }
            try? fs.removeItem(at: copia)
        }
    }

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
        Self.avvia()
        let spazio = gestore.temporaryDirectory.appendingPathComponent(Self.nomeSpazio, isDirectory: true)
        try gestore.createDirectory(at: spazio, withIntermediateDirectories: true)
        guard try Self.directory(spazio) else { throw Errore.formato }
        let nome = "Mappa-" + UUID().uuidString.prefix(12)
        url = spazio.appendingPathComponent(nome, isDirectory: true)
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
