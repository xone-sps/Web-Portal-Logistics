import { useNotificationStore } from "@/stores/useNotificationStore";

declare module '*.vue' {
    import type { DefineComponent } from 'vue';
    const component: DefineComponent<{}, {}, any>;
    export default component;
}

declare module "@vue/runtime-core" {
    interface ComponentCustomProperties {
        $notification: ReturnType<typeof useNotificationStore>;
    }
}

// Disable Volar's problematic type checking for internal types
declare module "@vue/runtime-dom" {
    interface IntrinsicElementAttributes {
        [key: string]: any;
    }
}
