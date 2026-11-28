import { defineComponent, computed, useSSRContext } from 'vue';
import { ssrRenderComponent } from 'vue/server-renderer';
import { aG as localeLanguageTag } from '../nitro/nitro.mjs';
import { a as useLanguagePreferences, b as useRoute, p as publicLearningCopy, u as useHead, g as useRuntimeConfig } from './server.mjs';
import { W as WizardChallengeWorkspace } from './WizardChallengeWorkspace-BR37EMau.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'web-push';
import 'mysql2/promise';
import 'node:fs/promises';
import 'node:url';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/plugins';
import 'unhead/utils';
import 'vue-router';
import '../_/guided-tour.mjs';
import './_plugin-vue_export-helper-1tPrXgE0.mjs';
import '@fortawesome/vue-fontawesome';
import '@fortawesome/free-solid-svg-icons';
import './main-CsjvkeiV.mjs';
import '../_/learner-question-snapshot.mjs';
import '../_/radical-reference.mjs';
import './useLearnerAuth-tqISusbB.mjs';
import '../_/passive-voice.mjs';
import '../_/impersonal-verbs.mjs';
import './useSiteAnalytics-B3_coq30.mjs';
import '../_/analytics-consent.mjs';
import './nuxt-link-icjx6oE7.mjs';
import '../_/conjugation-display.mjs';
import '../_/near-future.mjs';
import './useTenseClassification-DcBiWL4X.mjs';
import '../_/verb-search.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { ui, interfaceLocale } = useLanguagePreferences();
    const config = useRuntimeConfig();
    const route = useRoute();
    const copy = computed(() => publicLearningCopy(interfaceLocale.value));
    const description = computed(() => copy.value.homeDescription);
    const pageUrl = computed(() => `${String(config.public.siteUrl).replace(/\/$/u, "")}${route.path}`);
    useHead(() => ({
      title: copy.value.homeTitle,
      titleTemplate: null,
      meta: [
        {
          name: "description",
          content: description.value
        },
        { property: "og:title", content: copy.value.homeTitle },
        { property: "og:description", content: description.value }
      ],
      script: [{
        key: "home-learning-resource",
        type: "application/ld+json",
        textContent: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: "TATITOTU",
          description: description.value,
          url: pageUrl.value,
          learningResourceType: "Interactive resource",
          educationalUse: ["Instruction", "Practice"],
          inLanguage: localeLanguageTag(interfaceLocale.value),
          teaches: ui("Conjugaison française"),
          isAccessibleForFree: true
        })
      }]
    }));
    return (_ctx, _push, _parent, _attrs) => {
      _push(ssrRenderComponent(WizardChallengeWorkspace, _attrs, null, _parent));
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=index-DT5SkMQ2.mjs.map
