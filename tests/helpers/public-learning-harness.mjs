import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { build } = require('esbuild')
const { parse, compileScript, compileStyle } = require('@vue/compiler-sfc')
export const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/u, '')

// Real page components, app metadata and Unhead; only Nuxt's routing/runtime and
// the unrelated exercise wizard are replaced. No HTTP calls or database writes.
export const runtimeSource = `
  import {computed,h,ref,reactive,nextTick,Suspense} from 'vue';
  import {useHead} from '@unhead/vue';
  import {localeFromPath,localeLanguageTag,localizePath,stripLocaleFromPath} from '${root}/shared/i18n/locales';
  import {translateUiMessage} from '${root}/shared/i18n/ui-messages';
  export function runtime(path,params={}) {
    const route=reactive({path,params,query:{}});
    const locale=computed(()=>localeFromPath(route.path));
    return {route,useRoute:()=>route,useRuntimeConfig:()=>({public:{siteUrl:'https://conjugaison.tatitotu.ch'}}),
      usePageSeoOverride:()=>({pageSeoOverride:ref(null)}),
      createError:options=>new Error(options.statusMessage),
      navigateTo:()=>{throw new Error('Unexpected redirect')},
      useLanguagePreferences:()=>{
        useHead(()=>({htmlAttrs:{lang:localeLanguageTag(locale.value)}}));
        return {interfaceLocale:locale,ui:text=>translateUiMessage(locale.value,text),localePath:path=>localizePath(path,locale.value)};
      },
    };
  }
  export function register(app,pages,state){
    app.component('NuxtRouteAnnouncer',{render:()=>null});
    app.component('NuxtLayout',{setup:(_,context)=>()=>h('div',{class:'site-shell'},[h('div',{class:'mountain-backdrop','aria-hidden':'true'}),context.slots.default?.()])});
    app.component('NuxtPage',{props:['pageKey'],setup:()=>()=>h(Suspense,null,{default:()=>h(pages[state.kind],{key:stripLocaleFromPath(state.route.path)})})});
    app.component('NuxtLink',{props:['to'],setup:(props,context)=>()=>{
      const to=props.to;
      const href=typeof to==='string'?to:to.path+(to.query?'?'+new URLSearchParams(to.query):'');
      return h('a',{href},context.slots.default?.());
    }});
  }
`

export async function compilePublicPages({ browserDirectory } = {}) {
  const entry = `
    export {default as Root} from '${root}/app/app.vue';
    import Home from '${root}/app/pages/index.vue';
    import General from '${root}/app/pages/exercices-de-conjugaison.vue';
    import Exercise from '${root}/app/pages/exercices/[parcours].vue';
    import Lesson from '${root}/app/pages/modes/[mode]/[temps].vue';
    export const pages={home:Home,general:General,exercise:Exercise,lesson:Lesson};
    ${runtimeSource}
  `
  const plugins = [{ name: 'public-learning-pages', setup(builder) {
    builder.onResolve({ filter: /^~~\// }, args => ({ path: join(root, args.path.slice(3)) + '.ts' }))
    builder.onResolve({ filter: /^~\/components\/challenge\/WizardChallengeWorkspace.vue$/ }, () => ({ path: 'wizard-stub', namespace: 'fixture' }))
    builder.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: `import {h} from 'vue';export default {props:['homeHeading'],setup:props=>()=>h('h1',props.homeHeading||'Wizard')};`, loader: 'js', resolveDir: root }))
    builder.onLoad({ filter: /\.vue$/ }, async args => {
      const { descriptor } = parse(await readFile(args.path, 'utf8'), { filename: args.path })
      const id = 'data-v-public-' + Buffer.from(args.path).toString('hex').slice(-24)
      const script = compileScript(descriptor, { id, inlineTemplate: true })
      const css = descriptor.styles.map(style => compileStyle({ source: style.content, filename: args.path, id, scoped: style.scoped }).code).join('\n')
      return { loader: 'ts', resolveDir: dirname(args.path), contents: `
        import {computed,ref} from 'vue';
        import {useHead,useSeoMeta} from '@unhead/vue';
        const useLanguagePreferences=(...args)=>globalThis.__publicLearning.useLanguagePreferences(...args);
        const useRoute=()=>globalThis.__publicLearning.useRoute();
        const useRuntimeConfig=()=>globalThis.__publicLearning.useRuntimeConfig();
        const usePageSeoOverride=()=>globalThis.__publicLearning.usePageSeoOverride();
        const navigateTo=(...args)=>globalThis.__publicLearning.navigateTo(...args);
        const createError=(...args)=>globalThis.__publicLearning.createError(...args);
        ${script.content.replace('export default', 'const component =')}
        component.__scopeId=${JSON.stringify(id)};
        if(typeof document!=='undefined'){const style=document.createElement('style');style.textContent=${JSON.stringify(css)};document.head.append(style)}
        export default component;
      ` }
    })
  } }]
  if (browserDirectory) {
    const layout = parse(await readFile(join(root, 'app/layouts/default.vue'), 'utf8')).descriptor
    const layoutCss = layout.styles.map(style => style.content).join('\n')
    return build({ stdin: { contents: `
      import {createApp,nextTick} from 'vue';import {createHead} from '@unhead/vue/client';
      import '${root}/app/assets/css/main.css';import '${root}/app/assets/css/dark-theme.css';
      ${entry.replace('export {default as Root} from', 'import {default as Root} from').replaceAll('export ', '')}
      const layoutStyle=document.createElement('style');layoutStyle.textContent=${JSON.stringify(layoutCss)};document.head.append(layoutStyle);
      const state=runtime('/de/indicatif/present',{mode:'indicatif',temps:'present'});state.kind='lesson';globalThis.__publicLearning=state;
      const app=createApp(Root);app.use(createHead());register(app,pages,state);window.errors=[];app.config.errorHandler=e=>window.errors.push(String(e));app.mount('#app');
      window.changeLocale=async locale=>{state.route.path=localizePath(state.route.path,locale);await nextTick()};
      window.showPage=async(kind,path,params)=>{state.kind=kind;state.route.params=params;state.route.path=path;await nextTick()};
      window.ready=true;
    `, loader: 'ts', resolveDir: root }, bundle: true, format: 'iife', outfile: join(browserDirectory, 'harness.js'), absWorkingDir: root,
    define: { 'process.env.NODE_ENV': '"development"' }, plugins })
  }
  const output = await build({ stdin: { contents: entry, loader: 'ts', resolveDir: root }, bundle: true, platform: 'node', format: 'cjs', external: ['vue', '@unhead/vue'], write: false, plugins })
  const module = { exports: {} }
  new Function('require', 'module', 'exports', output.outputFiles[0].text)(require, module, module.exports)
  return module.exports
}
