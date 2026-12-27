// Built-in module that exists only at Worker runtime. Bindings in api.ts types the bindings, so
// declare only that env exists, without adding @cloudflare/workers-types
declare module 'cloudflare:workers' {
  export const env: unknown;
}
