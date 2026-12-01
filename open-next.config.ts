// default open-next.config.ts file created by @opennextjs/cloudflare
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Prerendered HTML halaman tool disimpan di incremental cache. Tanpa cache,
// tiap request MISS -> dynamicParams=false -> 404 (bug konversi PDF nyasar).
// static-assets: cache dibaca dari ASSETS (cdn-cgi/_next_cache), tanpa R2/KV.
export default defineCloudflareConfig({
	incrementalCache: staticAssetsIncrementalCache
});
