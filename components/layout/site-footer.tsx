import Link from "next/link"
import { Mail, MapPin, Monitor, Phone } from "lucide-react"

const LINKS = [
  { label: "Nos services", href: "/#services" },
  { label: "Contact", href: "/#contact" },
  { label: "FAQ", href: "/dashboard?tab=faq" },
]

/** Pied de page commun à l'accueil et aux pages d'authentification. */
export default function SiteFooter() {
  return (
    <footer className="bg-slate-800 py-12">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                <Monitor className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">IT Support</span>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Votre partenaire de confiance pour tous vos besoins informatiques. Solutions professionnelles, support
              technique et maintenance préventive.
            </p>
          </div>

          <div>
            <h3 className="text-white font-bold text-lg mb-6">Contact</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-green-500" />
                <span className="text-gray-300">+33 1 23 45 67 89</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-green-500" />
                <span className="text-gray-300">contact@itsupport.fr</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-green-500" />
                <span className="text-gray-300">123 Avenue des Technologies, 75001 Paris</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold text-lg mb-6">Liens rapides</h3>
            <div className="space-y-3">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-gray-300 hover:text-green-400 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-12 pt-8 text-center">
          <p className="text-gray-400">&copy; {new Date().getFullYear()} IT Support. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  )
}
