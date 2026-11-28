import { _ as __nuxt_component_0 } from './nuxt-link-icjx6oE7.mjs';
import { defineComponent, computed, mergeProps, unref, withCtx, createVNode, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderAttr } from 'vue/server-renderer';
import { w as withDutchVariants, aG as localeLanguageTag } from '../nitro/nitro.mjs';
import { i as isModeLandingSlug, m as modeLandingPage } from '../_/mode-landing-pages.mjs';
import { m as modeTensePage } from '../_/mode-tense-pages.mjs';
import { l as localizedLesson, a as localizedEndings } from '../_/content.mjs';
import { b as useRoute, a as useLanguagePreferences, o as createError, p as publicLearningCopy, u as useHead } from './server.mjs';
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
import '../_/mode-tense-pedagogy.mjs';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/plugins';
import 'unhead/utils';
import 'vue-router';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[temps]",
  __ssrInlineRender: true,
  setup(__props) {
    const route = useRoute();
    const { interfaceLocale, localePath } = useLanguagePreferences();
    const modeSlug = String(route.params.mode || "");
    const tenseSlug = String(route.params.temps || "");
    if (!isModeLandingSlug(modeSlug)) {
      throw createError({ statusCode: 404, statusMessage: "Mode introuvable" });
    }
    const tense = modeTensePage(modeSlug, tenseSlug);
    const pedagogy = computed(() => localizedLesson(modeSlug, tenseSlug, interfaceLocale.value));
    const endingsGuide = computed(() => localizedEndings(modeSlug, tenseSlug, interfaceLocale.value));
    const pageCopy = computed(() => publicLearningCopy(interfaceLocale.value));
    if (!tense || !pedagogy.value || !endingsGuide.value) {
      throw createError({ statusCode: 404, statusMessage: "Temps introuvable" });
    }
    const mode = computed(() => modeLandingPage(modeSlug, interfaceLocale.value));
    const endingPronouns = computed(() => {
      if (modeSlug === "participe") return [];
      if (modeSlug === "imperatif") return ["(tu)", "(nous)", "(vous)"];
      if (modeSlug === "subjonctif") return ["que je / j’", "que tu", "qu’il / elle / on", "que nous", "que vous", "qu’ils / elles"];
      return ["je / j’", "tu", "il / elle / on", "nous", "vous", "ils / elles"];
    });
    function endingForms(endings) {
      return endings.split("·").map((ending) => ending.trim());
    }
    const endingTableGroups = computed(() => endingsGuide.value.groups.filter((group) => endingForms(group.endings).length === endingPronouns.value.length));
    const endingReferenceGroups = computed(() => endingsGuide.value.groups.filter((group) => !endingTableGroups.value.includes(group)));
    const learnUrl = computed(() => localePath("/apprendre"));
    const frenchUseTitle = computed(() => {
      if (modeSlug === "participe") {
        const form = tenseSlug === "present" ? "le participe présent" : tenseSlug === "passe" ? "le participe passé" : `${/^[aeiouyéèêàâîïôöùûü]/iu.test(tense.label) ? "l’" : "le "}${tense.label}`;
        return `Quand choisir ${form} ?`;
      }
      const tenseArticle = /^[aeiouyéèêàâîïôöùûü]/iu.test(tense.label) ? "l’" : "le ";
      const modeArticle = /^[aeiouyéèêàâîïôöùûü]/iu.test(mode.value.modeName) ? "de l’" : "du ";
      return `Quand choisir ${tenseArticle}${tense.label} ${modeArticle}${mode.value.modeName} ?`;
    });
    const copy = computed(() => withDutchVariants({
      fr: { title: `${tense.label} — ${mode.value.modeName}`, description: `${tense.label} du mode ${mode.value.modeName} : emplois, terminaisons et exemples contextualisés.`, endings: "Les terminaisons", uses: frenchUseTitle.value, examples: "Phrases exemples : pourquoi employer ce temps ?", examplesIntro: `Chaque phrase met en évidence un usage du ${tense.label}. Le contexte fournit les indices et la justification explique précisément pourquoi ce temps convient.`, example: "Phrase exemple", context: "Situation et indices", reason: "Justification de l’usage du temps", back: "Retour", practise: `Créer un exercice au ${tense.label}` },
      de: { title: `${tense.label} — ${mode.value.modeName}`, description: `Verstehe die Wahl von ${tense.label} im Modus ${mode.value.modeName} anhand konkreter Situationen.`, endings: "Endungen", uses: `Wann verwendet man ${tense.label} im ${mode.value.modeName}?`, examples: "Beispiele: Warum diese Zeit verwenden?", examplesIntro: "Jeder Satz zeigt eine Verwendung dieser Zeit. Der Kontext liefert die Hinweise und die Begründung erklärt die Wahl.", example: "Beispielsatz", context: "Situation und Hinweise", reason: "Begründung der Zeitwahl", back: "Zurück zu Lernen", practise: `Übung: ${tense.label}` },
      en: { title: `${tense.label} — ${mode.value.modeName}`, description: `Understand why ${tense.label} is chosen within the ${mode.value.modeName} through concrete situations.`, endings: "Endings", uses: `When should you use the ${tense.label} ${mode.value.modeName}?`, examples: "Example sentences: why use this tense?", examplesIntro: "Each sentence illustrates one use of the tense. The context provides the clues and the explanation justifies the choice.", example: "Example sentence", context: "Situation and clues", reason: "Why this tense is used", back: "Back to Learn", practise: `Practise ${tense.label}` },
      it: { title: `${tense.label} — ${mode.value.modeName}`, description: `Comprendi perché si sceglie ${tense.label} nel modo ${mode.value.modeName} attraverso situazioni concrete.`, endings: "Desinenze", uses: `Quando scegliere ${tense.label} del ${mode.value.modeName}?`, examples: "Frasi di esempio: perché usare questo tempo?", examplesIntro: "Ogni frase mostra un uso del tempo. Il contesto fornisce gli indizi e la spiegazione giustifica la scelta.", example: "Frase di esempio", context: "Situazione e indizi", reason: "Giustificazione dell’uso del tempo", back: "Torna a Imparare", practise: `Esercitati: ${tense.label}` },
      es: { title: `${tense.label} — ${mode.value.modeName}`, description: `Comprende por qué se elige ${tense.label} en el modo ${mode.value.modeName} mediante situaciones concretas.`, endings: "Terminaciones", uses: `¿Cuándo elegir ${tense.label} del ${mode.value.modeName}?`, examples: "Frases de ejemplo: ¿por qué usar este tiempo?", examplesIntro: "Cada frase muestra un uso del tiempo. El contexto aporta las pistas y la explicación justifica la elección.", example: "Frase de ejemplo", context: "Situación y pistas", reason: "Justificación del uso del tiempo", back: "Volver a Aprender", practise: `Practicar ${tense.label}` },
      nl: { title: `${tense.label} — ${mode.value.modeName}`, description: `Begrijp aan de hand van concrete situaties waarom je ${tense.label} gebruikt binnen de ${mode.value.modeName}.`, endings: "Uitgangen", uses: `Wanneer gebruik je de ${tense.label} ${mode.value.modeName}?`, examples: "Voorbeeldzinnen: waarom gebruik je deze tijd?", examplesIntro: "Elke zin toont een gebruik van de tijd. De context geeft aanwijzingen en de uitleg verklaart de keuze.", example: "Voorbeeldzin", context: "Situatie en aanwijzingen", reason: "Waarom deze tijd wordt gebruikt", back: "Terug naar Leren", practise: `Oefen ${tense.label}` }
    })[interfaceLocale.value]);
    const exerciseUrl = computed(() => ({
      path: localePath("/exercices-de-conjugaison"),
      query: { mode: modeSlug, temps: tense.label }
    }));
    useHead(() => ({
      title: pageCopy.value.lessonSeo(copy.value.title),
      titleTemplate: null,
      meta: [
        { name: "description", content: copy.value.description },
        { property: "og:title", content: copy.value.title },
        { property: "og:description", content: copy.value.description },
        { property: "og:type", content: "website" }
      ],
      script: [{
        key: "mode-tense-learning-resource",
        type: "application/ld+json",
        textContent: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: copy.value.title,
          description: copy.value.description,
          learningResourceType: "Lesson",
          educationalUse: ["Instruction", "Practice"],
          inLanguage: localeLanguageTag(interfaceLocale.value),
          teaches: `${pageCopy.value.subject} : ${tense.label} — ${mode.value.modeName}`,
          isAccessibleForFree: true
        })
      }]
    }));
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<main${ssrRenderAttrs(mergeProps({ class: "tense-page" }, _attrs))} data-v-7226d436>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "tense-page__back",
        to: unref(learnUrl)
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span aria-hidden="true" data-v-7226d436${_scopeId}>←</span> ${ssrInterpolate(unref(copy).back)}`);
          } else {
            return [
              createVNode("span", { "aria-hidden": "true" }, "←"),
              createTextVNode(" " + toDisplayString(unref(copy).back), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<header class="tense-page__hero" data-v-7226d436><p data-v-7226d436>${ssrInterpolate(unref(mode).modeName)} · ${ssrInterpolate(unref(tense).label)}</p><h1 data-v-7226d436>${ssrInterpolate(unref(copy).title)}</h1></header><div class="tense-page__content" data-v-7226d436><section class="tense-page__panel tense-page__panel--uses" data-v-7226d436><h2 data-v-7226d436>${ssrInterpolate(unref(copy).uses)}</h2><ul data-v-7226d436><!--[-->`);
      ssrRenderList(unref(pedagogy).uses, (use) => {
        _push(`<li data-v-7226d436>${ssrInterpolate(use)}</li>`);
      });
      _push(`<!--]--></ul></section><section class="tense-page__endings" data-v-7226d436><header data-v-7226d436><h2 data-v-7226d436>${ssrInterpolate(unref(copy).endings)}</h2><p data-v-7226d436>${ssrInterpolate(unref(endingsGuide).intro)}</p></header>`);
      if (unref(endingPronouns).length && unref(endingTableGroups).length) {
        _push(`<div class="tense-page__table-wrap" data-v-7226d436><table data-v-7226d436><thead data-v-7226d436><tr data-v-7226d436><th scope="col" data-v-7226d436>${ssrInterpolate(unref(pageCopy).pronoun)}</th><!--[-->`);
        ssrRenderList(unref(endingTableGroups), (group) => {
          _push(`<th scope="col" data-v-7226d436>${ssrInterpolate(group.label)}</th>`);
        });
        _push(`<!--]--></tr></thead><tbody data-v-7226d436><!--[-->`);
        ssrRenderList(unref(endingPronouns), (pronoun, index) => {
          _push(`<tr data-v-7226d436><th scope="row" lang="fr" data-v-7226d436>${ssrInterpolate(pronoun)}</th><!--[-->`);
          ssrRenderList(unref(endingTableGroups), (group) => {
            _push(`<td data-v-7226d436><strong data-v-7226d436>${ssrInterpolate(endingForms(group.endings)[index])}</strong></td>`);
          });
          _push(`<!--]--></tr>`);
        });
        _push(`<!--]--></tbody></table></div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(endingReferenceGroups).length) {
        _push(`<div class="tense-page__table-wrap tense-page__table-wrap--reference" data-v-7226d436><table data-v-7226d436><thead data-v-7226d436><tr data-v-7226d436><th scope="col" data-v-7226d436>${ssrInterpolate(unref(pageCopy).group)}</th><th scope="col" data-v-7226d436>${ssrInterpolate(unref(pageCopy).construction)}</th><th scope="col" data-v-7226d436>${ssrInterpolate(unref(pageCopy).example)}</th></tr></thead><tbody data-v-7226d436><!--[-->`);
        ssrRenderList(unref(endingReferenceGroups), (group) => {
          _push(`<tr data-v-7226d436><th scope="row" data-v-7226d436>${ssrInterpolate(group.label)}</th><td data-v-7226d436><strong data-v-7226d436>${ssrInterpolate(group.endings)}</strong></td><td lang="fr" data-v-7226d436>${ssrInterpolate(group.example)}</td></tr>`);
        });
        _push(`<!--]--></tbody></table></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="tense-page__ending-notes" data-v-7226d436><!--[-->`);
      ssrRenderList(unref(endingsGuide).groups.filter((item) => item.note), (group) => {
        _push(`<p data-v-7226d436><strong data-v-7226d436>${ssrInterpolate(group.label)} :</strong> ${ssrInterpolate(group.note)}</p>`);
      });
      _push(`<!--]--></div></section><section class="tense-page__examples"${ssrRenderAttr("aria-labelledby", `${unref(modeSlug)}-${unref(tenseSlug)}-examples`)} data-v-7226d436><header data-v-7226d436><p data-v-7226d436>02</p><div data-v-7226d436><h2${ssrRenderAttr("id", `${unref(modeSlug)}-${unref(tenseSlug)}-examples`)} data-v-7226d436>${ssrInterpolate(unref(copy).examples)}</h2><p data-v-7226d436>${ssrInterpolate(unref(copy).examplesIntro)}</p></div></header><div data-v-7226d436><!--[-->`);
      ssrRenderList(unref(pedagogy).examples, (example, index) => {
        _push(`<article data-v-7226d436><p class="tense-page__example-label" data-v-7226d436>${ssrInterpolate(unref(copy).example)} ${ssrInterpolate(String(index + 1).padStart(2, "0"))}</p><blockquote lang="fr" data-v-7226d436>${ssrInterpolate(example.sentence)}</blockquote><dl data-v-7226d436><div data-v-7226d436><dt data-v-7226d436>${ssrInterpolate(unref(copy).context)}</dt><dd data-v-7226d436>${ssrInterpolate(example.context)}</dd></div><div data-v-7226d436><dt data-v-7226d436>${ssrInterpolate(unref(copy).reason)}</dt><dd data-v-7226d436>${ssrInterpolate(example.reason)}</dd></div></dl></article>`);
      });
      _push(`<!--]--></div></section></div><footer class="tense-page__actions" data-v-7226d436>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "tense-page__footer-back",
        to: unref(learnUrl)
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span aria-hidden="true" data-v-7226d436${_scopeId}>←</span> ${ssrInterpolate(unref(copy).back)}`);
          } else {
            return [
              createVNode("span", { "aria-hidden": "true" }, "←"),
              createTextVNode(" " + toDisplayString(unref(copy).back), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "is-primary",
        to: unref(exerciseUrl)
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`${ssrInterpolate(unref(copy).practise)} <span aria-hidden="true" data-v-7226d436${_scopeId}>→</span>`);
          } else {
            return [
              createTextVNode(toDisplayString(unref(copy).practise) + " ", 1),
              createVNode("span", { "aria-hidden": "true" }, "→")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</footer></main>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/modes/[mode]/[temps].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _temps_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-7226d436"]]);

export { _temps_ as default };
//# sourceMappingURL=_temps_-BjGLfMDE.mjs.map
