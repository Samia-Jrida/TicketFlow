import type { ReactNode } from "react"
import { HelpCircle, Mail, MessageCircle, Phone, type LucideIcon } from "lucide-react"

const FAQ_ITEMS = [
  {
    question: "Comment réinitialiser mon mot de passe ?",
    answer: 'Cliquez sur "Mot de passe oublié" sur la page de connexion et suivez les instructions.',
  },
  {
    question: "Comment installer une nouvelle imprimante ?",
    answer: "Allez dans Paramètres > Imprimantes et scanners > Ajouter une imprimante.",
  },
  {
    question: "Que faire si mon ordinateur est lent ?",
    answer: "Redémarrez votre ordinateur, fermez les applications inutiles et vérifiez l'espace disque.",
  },
]

function PanelHeading({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="text-center mb-8">
      <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Icon className="w-8 h-8 text-white" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-600">{children}</p>
    </div>
  )
}

export function FaqPanel() {
  return (
    <div className="space-y-4">
      <PanelHeading icon={HelpCircle} title="Questions fréquentes">
        Trouvez rapidement des réponses aux problèmes courants
      </PanelHeading>
      {FAQ_ITEMS.map((item) => (
        <div
          key={item.question}
          className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300"
        >
          <h3 className="font-bold text-gray-900 mb-3 text-lg">{item.question}</h3>
          <p className="text-gray-600 leading-relaxed">{item.answer}</p>
        </div>
      ))}
    </div>
  )
}

export function ContactPanel() {
  return (
    <div>
      <PanelHeading icon={MessageCircle} title="Contactez notre équipe">
        Nous sommes là pour vous aider
      </PanelHeading>
      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        <a
          href="tel:+33123456789"
          className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 text-center hover:shadow-xl transition-shadow"
        >
          <Phone className="w-8 h-8 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Téléphone</h3>
          <p className="text-gray-900 font-semibold">+33 1 23 45 67 89</p>
        </a>
        <a
          href="mailto:contact@itsupport.fr"
          className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 text-center hover:shadow-xl transition-shadow"
        >
          <Mail className="w-8 h-8 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Email</h3>
          <p className="text-gray-900 font-semibold">contact@itsupport.fr</p>
        </a>
      </div>
    </div>
  )
}
