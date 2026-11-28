<script setup lang="ts">
import { localeLanguageTag } from '~~/shared/i18n/locales'
import { publicLearningCopy } from '~~/shared/i18n/public-learning/copy'
import WizardChallengeWorkspace from '~/components/challenge/WizardChallengeWorkspace.vue'
const { ui, interfaceLocale } = useLanguagePreferences()
const config = useRuntimeConfig()
const route = useRoute()
const copy = computed(() => publicLearningCopy(interfaceLocale.value))
const description = computed(() => copy.value.homeDescription)
const pageUrl = computed(() => `${String(config.public.siteUrl).replace(/\/$/u, '')}${route.path}`)

useHead(() => ({
  title: copy.value.homeTitle,
  titleTemplate: null,
  meta: [
    {
      name: 'description',
      content: description.value,
    },
    { property: 'og:title', content: copy.value.homeTitle },
    { property: 'og:description', content: description.value },
  ],
  script: [{
    key: 'home-learning-resource',
    type: 'application/ld+json',
    textContent: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: 'TATITOTU',
      description: description.value,
      url: pageUrl.value,
      learningResourceType: 'Interactive resource',
      educationalUse: ['Instruction', 'Practice'],
      inLanguage: localeLanguageTag(interfaceLocale.value),
      teaches: ui('Conjugaison française'),
      isAccessibleForFree: true,
    }),
  }],
}))
</script>

<template>
  <WizardChallengeWorkspace />
</template>
