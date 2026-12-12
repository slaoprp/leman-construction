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
    A: { title: 'Vidéo à droite, carte projet', component: HeroA },
    B: { title: 'Vidéo plein écran, avis qui défilent', component: HeroB },
    C: { title: 'Éditorial, chiffres et bandeau photo', component: HeroC },
  },
  services: {
    A: { title: 'Grille de cartes illustrées', component: ServicesA },
    B: { title: 'Liste éditoriale, image au survol', component: ServicesB },
    C: { title: 'Onglets avec grande image', component: ServicesC },
  },
  about: {
    A: { title: 'Texte, chiffre clé et tableau', component: AboutA },
    B: { title: 'Portrait du fondateur', component: AboutB },
    C: { title: 'Bandeau de chiffres', component: AboutC },
  },
  projects: {
    A: { title: 'Grande image et trois cartes', component: ProjectsA },
    B: { title: 'Carrousel horizontal', component: ProjectsB },
    C: { title: 'Liste et image interactive', component: ProjectsC },
  },
  process: {
    A: { title: 'Cartes en diagonale au défilement', component: ProcessA },
    B: { title: 'Frise horizontale', component: ProcessB },
    C: { title: 'Bandeau vidéo et étapes', component: ProcessC },
  },
  reviews: {
    A: { title: 'Cartes qui défilent', component: ReviewsA },
    B: { title: 'Note Google et grille', component: ReviewsB },
    C: { title: 'Grande citation', component: ReviewsC },
  },
  faq: {
    A: { title: 'Deux colonnes et accordéon', component: FaqA },
    B: { title: 'Filtres par thème', component: FaqB },
    C: { title: 'Grille de réponses', component: FaqC },
  },
  contact: {
    A: { title: 'Appel final et grand nom', component: ContactA },
    B: { title: 'Bandeau vidéo et coordonnées', component: ContactB },
    C: { title: 'Formulaire de devis', component: ContactC },
  },
}
