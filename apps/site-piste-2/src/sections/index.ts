import type { SectionRegistry } from '@saas-blueprint/site-kit/sections'
import AboutA from './about/AboutA.vue'
import AboutB from './about/AboutB.vue'
import AboutC from './about/AboutC.vue'
import ContactA from './contact/ContactA.vue'
import ContactB from './contact/ContactB.vue'
import ContactC from './contact/ContactC.vue'
import FaqA from './faq/FaqA.vue'
import FaqB from './faq/FaqB.vue'
import FaqC from './faq/FaqC.vue'
import HeroA from './hero/HeroA.vue'
import HeroB from './hero/HeroB.vue'
import HeroC from './hero/HeroC.vue'
import ProcessA from './process/ProcessA.vue'
import ProcessB from './process/ProcessB.vue'
import ProcessC from './process/ProcessC.vue'
import ProjectsA from './projects/ProjectsA.vue'
import ProjectsB from './projects/ProjectsB.vue'
import ProjectsC from './projects/ProjectsC.vue'
import ReviewsA from './reviews/ReviewsA.vue'
import ReviewsB from './reviews/ReviewsB.vue'
import ReviewsC from './reviews/ReviewsC.vue'
import ServicesA from './services/ServicesA.vue'
import ServicesB from './services/ServicesB.vue'
import ServicesC from './services/ServicesC.vue'

export const sections: SectionRegistry = {
  hero: {
    A: { title: 'Diaporama avec vignettes', component: HeroA },
    B: { title: 'Écran partagé et autocollant de note', component: HeroB },
    C: { title: "Photo plein écran et bandeau d'avis", component: HeroC },
  },
  about: {
    A: { title: 'Image et panneau bleu', component: AboutA },
    B: { title: 'Introduction et compteurs', component: AboutB },
    C: { title: 'Le fondateur', component: AboutC },
  },
  services: {
    A: { title: 'Grille noire, photo au survol', component: ServicesA },
    B: { title: 'Cartes photo numérotées', component: ServicesB },
    C: { title: "Panneaux qui s'ouvrent", component: ServicesC },
  },
  projects: {
    A: { title: 'Carrousel de projets', component: ProjectsA },
    B: { title: 'Mosaïque avec détails au survol', component: ProjectsB },
    C: { title: 'Grand diaporama', component: ProjectsC },
  },
  process: {
    A: { title: 'Panneau bleu et quatre étapes', component: ProcessA },
    B: { title: 'Bande noire et grands chiffres', component: ProcessB },
    C: { title: 'Image fixe et étapes défilantes', component: ProcessC },
  },
  reviews: {
    A: { title: 'Témoignage en grand, autocollant de note', component: ReviewsA },
    B: { title: 'Bandeau jaune et cartes', component: ReviewsB },
    C: { title: 'Grille noire', component: ReviewsC },
  },
  faq: {
    A: { title: 'Image et accordéon', component: FaqA },
    B: { title: 'Deux colonnes', component: FaqB },
    C: { title: 'Liste numérotée sur fond noir', component: FaqC },
  },
  contact: {
    A: { title: 'Bannière photo et encart jaune', component: ContactA },
    B: { title: 'Formulaire et panneau noir', component: ContactB },
    C: { title: 'Grand appel et numéro géant', component: ContactC },
  },
}
