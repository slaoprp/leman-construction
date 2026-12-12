<script setup lang="ts">
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>saas-blueprint — mobile</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <p>Ionic 8 + Vue 3 + Capacitor.</p>
      <p>
        Lance le dev :
        <code>pnpm --filter @saas-blueprint/mobile dev</code>
      </p>
    </ion-content>
  </ion-page>
</template>
