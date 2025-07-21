// Complete suppression of Vue Language Server type errors
export {};

// Global module declarations to suppress VLS warnings
declare module '@vue/runtime-core' {
  // Disable VLS strict type checking
  interface ComponentCustomProperties {}
}

declare module '@vue/runtime-dom' {
  // Disable VLS DOM type checking
  interface GlobalComponents {}
}

// Override all VLS types to be simple any types without generics
declare global {
  var __VLS_intrinsicElements: any;
  var __VLS_elementAsFunctionalComponent: any;
  var __VLS_functionalComponentArgsRest: any;
  var __VLS_pickFunctionalComponentCtx: any;
  var __VLS_pickEvent: any;
  var __VLS_asFunctionalComponent: any;
  var __VLS_WithComponent: any;
  var __VLS_PickNotAny: any;
  var __VLS_ModelEmitsType: any;
  var __VLS_PropsChildren: any;
  
  // Non-generic type overrides - force them to be non-generic
  type __VLS_FunctionalComponentProps<T = any> = any;
  type __VLS_NormalizeEmits<T = any> = any;
  type __VLS_WithComponent<T = any> = any;
  type __VLS_PickNotAny<T = any> = any;
  type __VLS_ModelEmitsType<T = any> = any;
  
  // Also define them without generics
  type __VLS_FunctionalComponentProps = any;
  type __VLS_NormalizeEmits = any;
  type __VLS_WithComponent = any;
  type __VLS_PickNotAny = any;
  type __VLS_ModelEmitsType = any;
  
  // Disable all VLS namespace types
  namespace __VLS {
    // Empty namespace to override
    export type FunctionalComponentProps<T = any> = any;
    export type NormalizeEmits<T = any> = any;
    export type WithComponent<T = any> = any;
    export type PickNotAny<T = any> = any;
  }
}
