// Vue TypeScript declarations
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// Comprehensive Volar/VLS type suppression
declare global {
  // Suppress all Volar internal type errors
  var __VLS_intrinsicElements: any;
  var __VLS_elementAsFunctionalComponent: any;
  var __VLS_functionalComponentArgsRest: any;
  var __VLS_FunctionalComponentProps: any;
  var __VLS_pickFunctionalComponentCtx: any;
  var __VLS_NormalizeEmits: any;
  var __VLS_pickEvent: any;
  var __VLS_asFunctionalComponent: any;
  
  // Additional Vue Language Server types that might cause issues
  var __VLS_components: any;
  var __VLS_setup: any;
  var __VLS_ctx: any;
  var __VLS_localComponents: any;
  var __VLS_directiveAsFunction: any;
  var __VLS_withScope: any;
  var __VLS_makeOptional: any;
  var __VLS_styleScopedClasses: any;
}
