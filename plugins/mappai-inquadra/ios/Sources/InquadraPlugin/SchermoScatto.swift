import UIKit
import AVFoundation

/// Inquadratura completa fra le due fasce. Nessun comando copre gli angoli del foglio.
final class SchermoScatto: UIView {
    let fine = UIButton(type: .system)
    let flash = UIButton(type: .system)
    let voce = UIButton(type: .system)
    let modo = UIButton(type: .system)
    let taglio = UIButton(type: .system)
    let scatto = UIButton(type: .system)
    let pagina = UILabel()
    let consiglio = UILabel()
    let video = UIView()
    let anteprima = AVCaptureVideoPreviewLayer()
    private let cornice = CAShapeLayer()
    private let verde = UIColor(red: 110/255, green: 231/255, blue: 183/255, alpha: 1)
    private let testo = UIColor(white: 0.19, alpha: 1)

    override init(frame: CGRect) {
        super.init(frame: frame)
        backgroundColor = .black
        anteprima.videoGravity = .resizeAspect
        video.layer.addSublayer(anteprima)
        video.layer.addSublayer(cornice)
        cornice.fillColor = UIColor.clear.cgColor
        cornice.lineJoin = .round
        cornice.lineWidth = 4
        cornice.strokeColor = verde.cgColor
        cornice.shadowOpacity = 0.7
        cornice.shadowRadius = 2
        cornice.shadowOffset = .zero

        for b in [fine, flash, voce, modo, taglio, scatto] {
            var c = UIButton.Configuration.filled()
            c.baseBackgroundColor = b === scatto ? verde : UIColor(white: 0.18, alpha: 1)
            c.baseForegroundColor = b === scatto ? testo : .white
            c.contentInsets = NSDirectionalEdgeInsets(top: 7, leading: 8, bottom: 7, trailing: 8)
            c.background.cornerRadius = 10
            c.titleAlignment = .center
            let stile: UIFont.TextStyle = b === scatto ? .title2 : .headline
            c.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { attributi in
                var a = attributi
                a.font = .preferredFont(forTextStyle: stile)
                return a
            }
            b.configuration = c
            b.titleLabel?.adjustsFontForContentSizeCategory = true
            b.titleLabel?.textAlignment = .center
            b.heightAnchor.constraint(greaterThanOrEqualToConstant: b === scatto ? 56 : 46).isActive = true
            let larghezza = b.widthAnchor.constraint(greaterThanOrEqualToConstant: 48)
            // La pila riduce a zero la larghezza del pulsante sui modelli senza torcia.
            if b === flash { larghezza.priority = .defaultHigh }
            larghezza.isActive = true
        }
        for v in [pagina, consiglio] {
            v.textColor = .white
            v.font = .preferredFont(forTextStyle: v === pagina ? .headline : .title2)
            v.numberOfLines = 0
            v.adjustsFontForContentSizeCategory = true
            v.textAlignment = v === pagina ? .right : .center
        }
        flash.isHidden = true
        flash.setContentHuggingPriority(.required, for: .horizontal)
        let testa = UIStackView(arrangedSubviews: [fine, flash, pagina])
        let opzioni = UIStackView(arrangedSubviews: [voce, modo, taglio])
        opzioni.distribution = .fillEqually
        testa.spacing = 10
        opzioni.spacing = 10
        fine.setContentHuggingPriority(.required, for: .horizontal)
        let pila = UIStackView(arrangedSubviews: [testa, video, consiglio, opzioni, scatto])
        pila.axis = .vertical
        pila.spacing = 12
        pila.translatesAutoresizingMaskIntoConstraints = false
        addSubview(pila)
        let safe = safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            pila.topAnchor.constraint(equalTo: safe.topAnchor, constant: 10),
            pila.bottomAnchor.constraint(equalTo: safe.bottomAnchor, constant: -12),
            pila.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 14),
            pila.trailingAnchor.constraint(equalTo: safe.trailingAnchor, constant: -14),
            consiglio.heightAnchor.constraint(greaterThanOrEqualToConstant: 40)
        ])
    }

    func mostraFlash(_ stato: Flash, pronto: Bool, inglese: Bool) {
        flash.isHidden = stato == .assente
        flash.isEnabled = pronto && (stato == .acceso || stato == .spento)
        let acceso = stato == .acceso
        var c = flash.configuration
        c?.image = UIImage(systemName: acceso ? "bolt.fill" : "bolt.slash")
        c?.baseBackgroundColor = acceso ? verde : UIColor(white: 0.18, alpha: 1)
        c?.baseForegroundColor = acceso ? testo : .white
        flash.configuration = c
        flash.accessibilityLabel = "Flash"
        flash.accessibilityValue = stato == .indisponibile ? (inglese ? "Unavailable" : "Non disponibile")
            : acceso ? (inglese ? "On" : "Acceso") : (inglese ? "Off" : "Spento")
        flash.accessibilityHint = inglese ? "Switch the rear light on or off." : "Accende o spegne la luce posteriore."
    }

    required init?(coder: NSCoder) { nil }

    override func layoutSubviews() {
        super.layoutSubviews()
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        if anteprima.frame != video.bounds { cornice.path = nil }
        anteprima.frame = video.bounds
        cornice.frame = video.bounds
        CATransaction.commit()
    }

    func aggiorna(_ punti: [CGPoint]?, dimensione: CGSize) {
        guard let punti = punti, punti.count == 4 else { cornice.path = nil; return }
        let r = AVMakeRect(aspectRatio: dimensione, insideRect: video.bounds)
        let traccia = UIBezierPath()
        for (i, p) in punti.enumerated() {
            let qui = CGPoint(x: r.minX + p.x * r.width, y: r.minY + p.y * r.height)
            if i == 0 { traccia.move(to: qui) } else { traccia.addLine(to: qui) }
        }
        traccia.close()
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        cornice.path = traccia.cgPath
        CATransaction.commit()
    }
}

extension Guida.Indicazione {
    func testo(_ en: Bool) -> String {
        switch self {
        case .inquadra: return en ? "Show all four corners" : "Inquadra i quattro angoli"
        case .luce: return en ? "Find more light" : "Cerca più luce"
        case .ombra: return en ? "Move the shadow off the page" : "Sposta l’ombra dal foglio"
        case .solleva: return en ? "Raise the iPad a little" : "Solleva un po’ l’iPad"
        case .avvicina: return en ? "Move closer" : "Avvicina l’iPad al foglio"
        case .sinistra: return en ? "Move left" : "Sposta l’iPad a sinistra"
        case .destra: return en ? "Move right" : "Sposta l’iPad a destra"
        case .alto: return en ? "Move towards the top of the page" : "Spostati verso l’alto del foglio"
        case .basso: return en ? "Move towards the bottom of the page" : "Spostati verso il basso del foglio"
        case .parallelo: return en ? "Keep the iPad flat" : "Tieni l’iPad parallelo al foglio"
        case .fuoco: return en ? "Focusing" : "Metto a fuoco"
        case .fermo: return en ? "Hold still" : "Resta fermo"
        case .scatta: return en ? "Taking photo" : "Scatto"
        case .manuale: return en ? "Ready to take a photo" : "Puoi scattare"
        }
    }
}
