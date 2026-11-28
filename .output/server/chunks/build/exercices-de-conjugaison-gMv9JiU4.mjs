import { _ as __nuxt_component_0 } from './nuxt-link-icjx6oE7.mjs';
import { defineComponent, computed, unref, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderList } from 'vue/server-renderer';
import { aG as localeLanguageTag } from '../nitro/nitro.mjs';
import { a as useLanguagePreferences, b as useRoute, p as publicLearningCopy, u as useHead, g as useRuntimeConfig } from './server.mjs';
import { b as localizedExercise } from '../_/content.mjs';
import { W as WizardChallengeWorkspace } from './WizardChallengeWorkspace-BR37EMau.mjs';
import { a as TENSE_EXERCISE_PAGES } from '../_/tense-exercise-pages.mjs';
import { _ as _export_sfc } from './_plugin-vue_export-helper-1tPrXgE0.mjs';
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
import '../_/mode-tense-pedagogy.mjs';
import '../_/guided-tour.mjs';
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
import '../_/conjugation-display.mjs';
import '../_/near-future.mjs';
import './useTenseClassification-DcBiWL4X.mjs';
import '../_/verb-search.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "exercices-de-conjugaison",
  __ssrInlineRender: true,
  setup(__props) {
    const { ui, interfaceLocale, localePath } = useLanguagePreferences();
    const config = useRuntimeConfig();
    const route = useRoute();
    const copy = computed(() => publicLearningCopy(interfaceLocale.value));
    const description = computed(() => copy.value.exercisesDescription);
    const pageTitle = computed(() => copy.value.exercisesTitle);
    const tensePages = computed(() => TENSE_EXERCISE_PAGES.map((page) => localizedExercise(page, interfaceLocale.value)));
    const pageUrl = computed(() => `${String(config.public.siteUrl).replace(/\/$/u, "")}${route.path}`);
    useHead(() => ({
      title: pageTitle.value,
      titleTemplate: null,
      meta: [
        { name: "description", content: description.value },
        { property: "og:title", content: pageTitle.value },
        { property: "og:description", content: description.value }
      ],
      script: [{
        key: "exercise-learning-resource",
        type: "application/ld+json",
        textContent: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: pageTitle.value,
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
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(_attrs)} data-v-7d70cc88>`);
      _push(ssrRenderComponent(WizardChallengeWorkspace, {
        "home-heading": unref(ui)("Exercices de conjugaison française")
      }, null, _parent));
      _push(`<section class="tense-links" aria-labelledby="tense-links-title" data-v-7d70cc88><h2 id="tense-links-title" data-v-7d70cc88>${ssrInterpolate(unref(copy).tenseLinks)}</h2><ul data-v-7d70cc88><!--[-->`);
      ssrRenderList(unref(tensePages), (page) => {
        _push(`<li data-v-7d70cc88>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: unref(localePath)(`/exercices/${page.slug}`)
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(page.linkLabel)}`);
            } else {
              return [
                createTextVNode(toDisplayString(page.linkLabel), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</li>`);
      });
      _push(`<!--]--></ul></section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/exercices-de-conjugaison.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const exercicesDeConjugaison = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-7d70cc88"]]);

export { exercicesDeConjugaison as default };
//# sourceMappingURL=exercices-de-conjugaison-gMv9JiU4.mjs.map
