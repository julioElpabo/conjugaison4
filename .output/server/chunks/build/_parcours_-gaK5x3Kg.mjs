import { _ as __nuxt_component_0 } from './nuxt-link-icjx6oE7.mjs';
import { defineComponent, withAsyncContext, computed, mergeProps, unref, withCtx, createTextVNode, toDisplayString, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderList } from 'vue/server-renderer';
import { t as tenseExercisePage, r as relatedTenseExercisePages } from '../_/tense-exercise-pages.mjs';
import { aG as localeLanguageTag } from '../nitro/nitro.mjs';
import { b as useRoute, a as useLanguagePreferences, n as navigateTo, o as createError, p as publicLearningCopy, u as useHead, t as useSeoMeta } from './server.mjs';
import { b as localizedExercise } from '../_/content.mjs';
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

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[parcours]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    const { interfaceLocale, localePath } = useLanguagePreferences();
    const requestedSlug = String(route.params.parcours || "");
    const canonicalSlug = requestedSlug === "present" ? "present-indicatif" : requestedSlug;
    if (requestedSlug === "present") {
      [__temp, __restore] = withAsyncContext(() => navigateTo(localePath("/exercices/present-indicatif"), { redirectCode: 301, replace: true })), await __temp, __restore();
    }
    const sourcePage = tenseExercisePage(canonicalSlug);
    if (!sourcePage) {
      throw createError({ statusCode: 404, statusMessage: "Temps introuvable" });
    }
    const page = computed(() => localizedExercise(sourcePage, interfaceLocale.value));
    const copy = computed(() => publicLearningCopy(interfaceLocale.value));
    const relatedPages = computed(() => relatedTenseExercisePages(sourcePage).map((page2) => localizedExercise(page2, interfaceLocale.value)));
    const generalExercisesUrl = computed(() => localePath("/exercices-de-conjugaison"));
    const exerciseUrl = computed(() => ({
      path: generalExercisesUrl.value,
      query: { mode: sourcePage.mode, temps: sourcePage.queryTense }
    }));
    useHead(() => ({
      title: page.value.title,
      titleTemplate: null,
      meta: [
        { name: "description", content: page.value.description },
        { property: "og:title", content: page.value.title },
        { property: "og:description", content: page.value.description },
        { property: "og:type", content: "website" }
      ],
      script: [{
        key: "tense-exercise-learning-resource",
        type: "application/ld+json",
        textContent: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: page.value.h1,
          description: page.value.description,
          learningResourceType: "Exercise",
          educationalUse: "Practice",
          inLanguage: localeLanguageTag(interfaceLocale.value),
          teaches: `${copy.value.subject} : ${page.value.label}`,
          isAccessibleForFree: true
        })
      }]
    }));
    useSeoMeta({ twitterCard: "summary" });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<main${ssrRenderAttrs(mergeProps({ class: "tense-exercise-page" }, _attrs))} data-v-3e1475d1><header class="tense-exercise-page__hero" data-v-3e1475d1><p data-v-3e1475d1>${ssrInterpolate(unref(copy).subject)}</p><h1 data-v-3e1475d1>${ssrInterpolate(unref(page).h1)}</h1><p data-v-3e1475d1>${ssrInterpolate(unref(page).intro)}</p>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "exercise-landing__primary",
        to: unref(exerciseUrl)
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`${ssrInterpolate(unref(copy).start(unref(page).label))}`);
          } else {
            return [
              createTextVNode(toDisplayString(unref(copy).start(unref(page).label)), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header><section class="tense-exercise-page__practice" aria-labelledby="practice-title" data-v-3e1475d1><div data-v-3e1475d1><p data-v-3e1475d1>${ssrInterpolate(unref(copy).preselected)}</p><h2 id="practice-title" data-v-3e1475d1>${ssrInterpolate(unref(copy).configureTitle(unref(page).label))}</h2><span data-v-3e1475d1>${ssrInterpolate(unref(copy).configure)}</span></div>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: unref(exerciseUrl) }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`${ssrInterpolate(unref(copy).start(unref(page).label))} <span aria-hidden="true" data-v-3e1475d1${_scopeId}>→</span>`);
          } else {
            return [
              createTextVNode(toDisplayString(unref(copy).start(unref(page).label)) + " ", 1),
              createVNode("span", { "aria-hidden": "true" }, "→")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</section><section class="tense-exercise-page__explanation" data-v-3e1475d1><h2 data-v-3e1475d1>${ssrInterpolate(unref(copy).why(unref(page).label))}</h2><p data-v-3e1475d1>${ssrInterpolate(unref(page).explanation)}</p></section><nav class="tense-exercise-page__related" aria-labelledby="related-title" data-v-3e1475d1><h2 id="related-title" data-v-3e1475d1>${ssrInterpolate(unref(copy).related)}</h2><ul data-v-3e1475d1><!--[-->`);
      ssrRenderList(unref(relatedPages), (related) => {
        _push(`<li data-v-3e1475d1>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: unref(localePath)(`/exercices/${related.slug}`)
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(related.linkLabel)}`);
            } else {
              return [
                createTextVNode(toDisplayString(related.linkLabel), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</li>`);
      });
      _push(`<!--]--></ul></nav>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "tense-exercise-page__back",
        to: unref(generalExercisesUrl)
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span aria-hidden="true" data-v-3e1475d1${_scopeId}>←</span> ${ssrInterpolate(unref(copy).back)}`);
          } else {
            return [
              createVNode("span", { "aria-hidden": "true" }, "←"),
              createTextVNode(" " + toDisplayString(unref(copy).back), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</main>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/exercices/[parcours].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _parcours_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-3e1475d1"]]);

export { _parcours_ as default };
//# sourceMappingURL=_parcours_-gaK5x3Kg.mjs.map
