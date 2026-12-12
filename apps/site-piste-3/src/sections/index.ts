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
    A: { title: 'Image arrondie, chiffres et carte fondateur', component: HeroA },
    B: { title: 'Titre centré, avis en verre sur la photo', component: HeroB },
    C: { title: 'Bloc partagé avec mini-cartes', component: HeroC },
  },
  services: {
    A: { title: 'Grille de cartes douces', component: ServicesA },
    B: { title: "Panneaux verticaux qui s'ouvrent", component: ServicesB },
    C: { title: 'Bento photos et textes', component: ServicesC },
  },
  about: {
    A: { title: 'Trois colonnes, image centrale', component: AboutA },
    B: { title: 'Carte du fondateur', component: AboutB },
    C: { title: 'Grands chiffres et image large', component: AboutC },
  },
  projects: {
    A: { title: 'Cartes projets', component: ProjectsA },
    B: { title: 'Filtres par type', component: ProjectsB },
    C: { title: 'Diaporama plein cadre', component: ProjectsC },
  },
  process: {
    A: { title: 'Quatre cartes', component: ProcessA },
    B: { title: 'Image fixe et accordéon', component: ProcessB },
    C: { title: 'Bloc noir', component: ProcessC },
  },
  reviews: {
    A: { title: "Colonnes d'avis qui défilent", component: ReviewsA },
    B: { title: 'Bandeau horizontal', component: ReviewsB },
    C: { title: 'Avis vedette et liste', component: ReviewsC },
  },
  faq: {
    A: { title: 'Deux colonnes', component: FaqA },
    B: { title: 'Accordéon centré', component: FaqB },
    C: { title: 'Grille de questions', component: FaqC },
  },
  contact: {
    A: { title: 'Formulaire sur photo', component: ContactA },
    B: { title: 'Carte noire et photo', component: ContactB },
    C: { title: 'Visite à réserver', component: ContactC },
  },
}
