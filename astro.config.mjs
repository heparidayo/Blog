import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwind from "@astrojs/tailwind";
import swup from "@swup/astro";
import { defineConfig } from "astro/config";
import Compress from "astro-compress";
import icon from "astro-icon";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeComponents from "rehype-components"; /* Render the custom directive content */
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkDirective from "remark-directive"; /* Handle directives */
import remarkGithubAdmonitionsToDirectives from "remark-github-admonitions-to-directives";
import remarkMath from "remark-math";
import remarkSectionize from "remark-sectionize";
import { AdmonitionComponent } from "./src/plugins/rehype-component-admonition.mjs";
import { GithubCardComponent } from "./src/plugins/rehype-component-github-card.mjs";
import { parseDirectiveNode } from "./src/plugins/remark-directive-rehype.js";
import { remarkExcerpt } from "./src/plugins/remark-excerpt.js";
import { remarkReadingTime } from "./src/plugins/remark-reading-time.mjs";

// https://astro.build/config
export default defineConfig({
	site: "https://heparidayo.com",
	base: "/",
	trailingSlash: "always",
	// Preserve old public URLs after consolidating articles.
	redirects: {
		"/posts/unrealengine/pcg/pcg02":
			"/posts/unrealengine/pcg/pcg01/",
		"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-2":
			"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-1/",
		"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-3":
			"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-1/",
		"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-3ex":
			"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-1/",
		"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-4":
			"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-1/",
		"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-5":
			"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-1/",
		"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-6":
			"/posts/unrealengine/이득우언리얼part1/1_uobject/uepart1-1/",
		"/posts/unrealengine/이득우언리얼part1/2_modernoop/uepart1-8":
			"/posts/unrealengine/이득우언리얼part1/2_modernoop/uepart1-7/",
		"/posts/unrealengine/이득우언리얼part1/2_modernoop/uepart1-9":
			"/posts/unrealengine/이득우언리얼part1/2_modernoop/uepart1-7/",
		"/posts/unrealengine/이득우언리얼part1/3_datastructmemory/uepart1-11":
			"/posts/unrealengine/이득우언리얼part1/3_datastructmemory/uepart1-10/",
		"/posts/unrealengine/이득우언리얼part1/3_datastructmemory/uepart1-12":
			"/posts/unrealengine/이득우언리얼part1/3_datastructmemory/uepart1-10/",
		"/posts/unrealengine/이득우언리얼part1/4_assets/uepart1-13-1415":
			"/posts/unrealengine/이득우언리얼part1/3_datastructmemory/uepart1-10/",
	},
	integrations: [
		tailwind({
			nesting: true,
		}),
		swup({
			theme: false,
			animationClass: "transition-swup-", // see https://swup.js.org/options/#animationselector
			// the default value `transition-` cause transition delay
			// when the Tailwind class `transition-all` is used
			containers: ["main", "#toc"],
			smoothScrolling: true,
			cache: true,
			preload: true,
			accessibility: true,
			updateHead: true,
			updateBodyClass: false,
			globalInstance: true,
		}),
		icon({
			include: {
				"preprocess: vitePreprocess(),": ["*"],
				"fa6-brands": ["*"],
				"fa6-regular": ["*"],
				"fa6-solid": ["*"],
			},
		}),
		svelte(),
		sitemap(),
		Compress({
			CSS: false,
			Image: false,
			Action: {
				Passed: async () => true, // https://github.com/PlayForm/Compress/issues/376
			},
		}),
	],
	markdown: {
		remarkPlugins: [
			remarkMath,
			remarkReadingTime,
			remarkExcerpt,
			remarkGithubAdmonitionsToDirectives,
			remarkDirective,
			remarkSectionize,
			parseDirectiveNode,
		],
		rehypePlugins: [
			rehypeKatex,
			rehypeSlug,
			[
				rehypeComponents,
				{
					components: {
						github: GithubCardComponent,
						note: (x, y) => AdmonitionComponent(x, y, "note"),
						tip: (x, y) => AdmonitionComponent(x, y, "tip"),
						important: (x, y) => AdmonitionComponent(x, y, "important"),
						caution: (x, y) => AdmonitionComponent(x, y, "caution"),
						warning: (x, y) => AdmonitionComponent(x, y, "warning"),
					},
				},
			],
			[
				rehypeAutolinkHeadings,
				{
					behavior: "append",
					properties: {
						className: ["anchor"],
					},
					content: {
						type: "element",
						tagName: "span",
						properties: {
							className: ["anchor-icon"],
							"data-pagefind-ignore": true,
						},
						children: [
							{
								type: "text",
								value: "#",
							},
						],
					},
				},
			],
		],
	},
	vite: {
		build: {
			rollupOptions: {
				onwarn(warning, warn) {
					// temporarily suppress this warning
					if (
						warning.message.includes("is dynamically imported by") &&
						warning.message.includes("but also statically imported by")
					) {
						return;
					}
					warn(warning);
				},
			},
		},
	},
});
