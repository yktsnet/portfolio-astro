// Built-in module that exists only at Worker runtime. Binding types are held by Bindings in api.ts, so
// declare only that env exists, without adding @cloudflare/workers-types
declare module 'cloudflare:workers' {
  export const env: unknown;
}
