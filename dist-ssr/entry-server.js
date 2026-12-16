import { Component, StrictMode, Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { renderToString } from "react-dom/server";
import { r as parseStrapVariant, t as createStrapStatsSummary } from "./assets/strapStats-DY5HeguP.js";
import * as CookieConsent from "vanilla-cookieconsent";
import { jsx, jsxs } from "react/jsx-runtime";
// src/lib/webgl.js
/** Returns true when the browser can create a WebGL context (needed by the 3D card). */
function hasWebGL(doc = globalThis.document) {
	try {
		const canvas = doc?.createElement("canvas");
		return Boolean(canvas?.getContext("webgl2") || canvas?.getContext("webgl"));
	} catch {
		return false;
	}
}
// src/lib/browserSnapshot.js
/**
* What only the browser knows (WebGL, the URL). The prerender of the build (spec 02) has no browser, so
* its snapshot is null; React hydrates with null and then re-renders with the browser's values, so both
* first renders match. The snapshot is read once per URL (creating a WebGL context is not free).
*/
var browserSnapshot = null;
function readBrowser() {
	const search = window.location.search;
	if (browserSnapshot?.search !== search) browserSnapshot = {
		search,
		canRender3D: hasWebGL(),
		strapVariant: parseStrapVariant(search),
		strapStats: createStrapStatsSummary(search)
	};
	return browserSnapshot;
}
var subscribe = () => () => {};
"G-SRH9KVL93Y".replace(/^G-/, "");
/** Opens the preferences panel (footer link "Preferencias de cookies"). */
function showCookiePreferences(cc = CookieConsent) {
	cc.showPreferences();
}
// src/lib/track.js
/**
* Records a product event (for example copiar_skills). It only announces it on the page as an
* "analitica" CustomEvent; the analytics module of spec 03 forwards it to GA4, and only after the
* visitor has accepted. Without that module, or without consent, nothing leaves the page.
* Params must be categories and numbers only: never personal data.
*/
function track(name, params = {}, target = globalThis) {
	target.dispatchEvent?.(new CustomEvent("analitica", { detail: {
		name,
		params
	} }));
}
var profile_default = {
	updatedAt: "2026-12-15",
	name: "Manuel Mendoza Tapia",
	title: "QA Automation Engineer · Analista QA Senior",
	location: "Santiago, Chile · Remoto o híbrido",
	summary: "Más de 7 años asegurando la calidad de software web, mobile y APIs para minería, banca, construcción, servicios sanitarios, e-commerce y sector público. Automatizo con Playwright, Cypress y Selenium, y aplico Spec-Driven Development y agentes de IA con Claude Code para llevar la calidad desde el inicio (Shift-Left). Mi sello: detectar no solo errores, sino riesgos de negocio.",
	contact: {
		"email": "manuelmendozatapia02@gmail.com",
		"linkedin": "https://www.linkedin.com/in/manuel-mendoza-tapia-208823455",
		"github": "https://github.com/p8751771-hue"
	},
	skills: [
		{
			"category": "Automatización de pruebas",
			"items": [
				"Playwright",
				"Cypress",
				"Selenium WebDriver",
				"Appium",
				"WebdriverIO",
				"Page Object Model"
			]
		},
		{
			"category": "Tipos de prueba",
			"items": [
				"Funcionales",
				"Regresión",
				"End-to-end",
				"API REST",
				"Exploratorias",
				"Mobile iOS / Android",
				"Cross-browser",
				"Rendimiento",
				"Seguridad OWASP Top 10",
				"SEO técnico"
			]
		},
		{
			"category": "API y rendimiento",
			"items": [
				"Postman",
				"k6",
				"Grafana",
				"InfluxDB",
				"Lighthouse",
				"Web Vitals"
			]
		},
		{
			"category": "CI/CD y calidad de código",
			"items": [
				"GitHub Actions",
				"GitLab CI",
				"Docker",
				"Git",
				"SonarQube / SonarCloud",
				"Trivy",
				"Cypress Cloud"
			]
		},
		{
			"category": "Gestión de pruebas y defectos",
			"items": [
				"Jira",
				"Azure DevOps Test Plans",
				"QASE.io",
				"QMetry",
				"Trello"
			]
		},
		{
			"category": "IA aplicada a QA",
			"items": [
				"Claude Code",
				"Subagentes, skills y hooks",
				"MCP",
				"Spec-Driven Development",
				"OpenCode",
				"Ollama",
				"Prompt engineering"
			]
		},
		{
			"category": "Lenguajes y bases de datos",
			"items": [
				"JavaScript",
				"TypeScript",
				"C# / .NET",
				"Python",
				"SQL Server",
				"Oracle",
				"PostgreSQL",
				"MongoDB"
			]
		},
		{
			"category": "Metodologías",
			"items": [
				"Scrum",
				"Kanban",
				"Agile Testing",
				"ISTQB",
				"Shift-Left Testing"
			]
		}
	],
	projects: [
		{
			"name": "Arcade Vault",
			"period": "2026 – actualidad",
			"description": "Plataforma de juegos arcade con ranking, a la que diseñé un flujo de QA completo: 30 specs con Spec-Driven Development, 7 subagentes de Claude Code (5 creados por mí), E2E con Playwright, carga con k6 y Grafana en Docker, Trivy y quality gate de SonarCloud en cada PR.",
			"tech": [
				"Next.js",
				"TypeScript",
				"Three.js",
				"Supabase",
				"Playwright",
				"k6",
				"SonarCloud",
				"Claude Code"
			],
			"url": "https://github.com/p8751771-hue/arcade-vault"
		},
		{
			"name": "Tarjeta 3D de presentación",
			"period": "2024 – actualidad",
			"description": "Este sitio: una credencial 3D con física que se arrastra, con datos editables, pruebas automatizadas positivas y negativas, CSP y despliegue continuo en GitHub Pages.",
			"tech": [
				"React",
				"Three.js",
				"Rapier",
				"Vite",
				"Vitest",
				"Playwright",
				"GitHub Actions"
			],
			"url": "https://github.com/monthorum/UserCard"
		},
		{
			"name": "Simulador 3D de usuarios con IA para e-commerce",
			"period": "2026",
			"description": "Agentes de IA que navegan y compran en una tienda como distintos perfiles de usuario, reproduciendo errores humanos para encontrar fallas antes que los clientes reales. Probado sobre la tienda Shopify de MED-DIGITAL-CAD.",
			"tech": [
				"Three.js",
				".NET",
				"SQL Server",
				"Playwright",
				"Claude",
				"MCP"
			]
		},
		{
			"name": "Agente de pruebas mobile en emuladores Android",
			"period": "2026",
			"description": "Agente que recibe en lenguaje natural qué probar, genera los casos y los ejecuta en emuladores Android: versiones, FPS, GPU y rendimiento con quality gates.",
			"tech": [
				"Agentes de IA",
				"Android Emulator",
				"k6",
				"Grafana"
			]
		},
		{
			"name": "Agente local de monitoreo para Linux",
			"period": "2025 – actualidad",
			"description": "Agente con un modelo local que revisa un equipo Ubuntu y reporta problemas de rendimiento, logs de error y señales de rootkits, sin enviar datos a la nube.",
			"tech": [
				"Ollama",
				"Ubuntu",
				"LLM local"
			]
		}
	],
	experience: [
		{
			"company": "MED-DIGITAL-CAD",
			"role": "Desarrollador Shopify y QA (freelance)",
			"period": "Nov 2026 – actualidad",
			"highlights": ["Flujo de compra inmersivo en Shopify con Liquid y animaciones 3D.", "Diseño, desarrollo, SEO técnico y pruebas de la tienda de punta a punta."]
		},
		{
			"company": "KI Technologies",
			"role": "Analista QA Automatizador Senior",
			"period": "Mar 2022 – Oct 2026",
			"highlights": [
				"Diseñé el procedimiento de QA de la empresa con buenas prácticas ISTQB.",
				"Calidad de más de 10 proyectos para Enaex (Grupo Sigdo Koppers), Polpaico, Esval, Aguas del Valle, Innova Minerals y PDI.",
				"Automatización con Cypress, incluido login OAuth 2.0, en Docker.",
				"Agente supervisor con IA que registraba en Jira hallazgos de accesibilidad y SEO."
			]
		},
		{
			"company": "Allit System",
			"role": "Analista QA Funcional (cliente abcdin)",
			"period": "2020 – 2021",
			"highlights": ["Certifiqué una app financiera de tarjetas Visa en iOS, Android, Huawei y web.", "Automatización con Selenium WebDriver y C#."]
		},
		{
			"company": "PuntoTicket",
			"role": "Analista QA Funcional Junior",
			"period": "2019 – 2020",
			"highlights": ["Pruebas funcionales de caja negra e inicio de la automatización con Selenium (.NET)."]
		}
	],
	certifications: [
		{
			"name": "Claude 101",
			"issuer": "Anthropic",
			"year": "2026",
			"url": "https://academy.claude.com/verify/1e327409d4f9f2fe833956abddf45bc1"
		},
		{
			"name": "Scrum Master",
			"issuer": "Scrum Manager",
			"year": "2021"
		},
		{
			"name": "Scrum Foundation Professional Certificate (SFPC)",
			"issuer": "CertiProf",
			"year": "2020"
		},
		{
			"name": "Diplomado en Gestión de Proyectos TI (Magna Cum Laude)",
			"issuer": "Universidad Andrés Bello",
			"year": "2021"
		},
		{
			"name": "Desarrollo web: Control de calidad automatizado",
			"issuer": "LinkedIn Learning",
			"year": "2025"
		},
		{
			"name": "Seguridad defensiva: OWASP como framework",
			"issuer": "LinkedIn Learning",
			"year": "2025"
		},
		{
			"name": "Performance Testing con k6",
			"issuer": "Platzi",
			"year": "2024"
		}
	]
};
// src/components/ErrorBoundary.jsx
/** Keeps the page usable when the 3D card fails (no WebGL, blocked asset, driver error). */
var ErrorBoundary = class extends Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false };
	}
	static getDerivedStateFromError() {
		return { hasError: true };
	}
	componentDidCatch(error) {
		console.warn("No se pudo mostrar la tarjeta 3D:", error?.message);
	}
	render() {
		return this.state.hasError ? this.props.fallback : this.props.children;
	}
};
// src/lib/clipboard.js
/**
* Copies text with the async Clipboard API. Resolves to true when it worked and false when it is
* missing (no HTTPS, old browser) or rejected (permission denied): the caller then shows the text
* so it can be copied by hand. Never throws.
*/
async function copyText(text, clipboard = globalThis.navigator?.clipboard) {
	if (!clipboard?.writeText) return false;
	try {
		await clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
// src/lib/site.js
/** Canonical address of the published portfolio (GitHub Pages). */
var SITE_URL = "https://monthorum.github.io/UserCard/";
/** Adds UTM parameters so GA4 can attribute visits that come from a given source (spec 04). */
function trackedUrl(source, url = SITE_URL) {
	const target = new URL(url);
	target.searchParams.set("utm_source", source);
	target.searchParams.set("utm_medium", "referral");
	target.searchParams.set("utm_campaign", "portafolio");
	return target.href;
}
// src/lib/skillsText.js
var COPY_SOURCE = "copiar_skills";
/**
* Plain text with Manuel's skills, ready to paste into an ATS, an email or a spreadsheet (spec 04).
* Everything comes from profile.json; with `category` only that line is included.
* Returns { text, count } (count = number of skills copied, for the analytics event).
*/
function buildSkillsText(profile, category) {
	const groups = category ? profile.skills.filter((group) => group.category === category) : profile.skills;
	const lines = [`${profile.name} — ${profile.title}`];
	let count = 0;
	for (const group of groups) {
		lines.push(`${group.category}: ${group.items.join(", ")}`);
		count += group.items.length;
	}
	if (!category) lines.push(`LinkedIn: ${profile.contact.linkedin}`);
	lines.push(`Portafolio: ${trackedUrl(COPY_SOURCE)}`);
	return {
		text: lines.join("\n"),
		count
	};
}
// src/components/CopySkills.jsx
var COPIED_MS = 2e3;
/**
* "Copiar skills" button (spec 04). Copies all the skills, or one category's, as plain text with a
* tracked link back to the portfolio. If the clipboard is not available the text is shown already
* selected, so it can be copied by hand: never a silent failure.
*/
function CopySkills({ profile, category, className = "button copy-button", label = "Copiar skills" }) {
	const [state, setState] = useState("idle");
	const [fallback, setFallback] = useState("");
	const textarea = useRef(null);
	useEffect(() => {
		if (state !== "copied") return void 0;
		const timer = setTimeout(() => setState("idle"), COPIED_MS);
		return () => clearTimeout(timer);
	}, [state]);
	useEffect(() => {
		if (!fallback) return;
		textarea.current.focus();
		textarea.current.select();
	}, [fallback]);
	const copy = async () => {
		const { text, count } = buildSkillsText(profile, category);
		const ok = await copyText(text);
		track("copiar_skills", {
			alcance: category ?? "todas",
			cantidad: count
		});
		if (ok) {
			setFallback("");
			setState("copied");
		} else {
			setFallback(text);
			setState("idle");
		}
	};
	const name = category ? `Copiar skills de ${category}` : void 0;
	return /* @__PURE__ */ jsxs("span", {
		className: "copy-skills",
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className,
				onClick: copy,
				"aria-label": name,
				"data-testid": category ? "copy-category" : "copy-skills",
				children: state === "copied" ? "Copiado ✓" : label
			}),
			/* @__PURE__ */ jsx("span", {
				className: "visually-hidden",
				"aria-live": "polite",
				children: state === "copied" ? "Skills copiadas al portapapeles" : ""
			}),
			fallback && /* @__PURE__ */ jsx("span", {
				className: "copy-fallback",
				children: /* @__PURE__ */ jsxs("label", { children: ["Mantén presionado y copia:", /* @__PURE__ */ jsx("textarea", {
					ref: textarea,
					readOnly: true,
					value: fallback,
					rows: 6,
					"data-testid": "copy-fallback"
				})] })
			})
		]
	});
}
// src/lib/url.js
/**
* Only absolute https:// links are allowed in the profile data.
* This blocks javascript:, data:, file: and plain http: URLs (XSS / mixed content).
*/
function isSafeHttpsUrl(value) {
	if (typeof value !== "string" || value.trim() !== value || value.length === 0) return false;
	try {
		const url = new URL(value);
		return url.protocol === "https:" && url.hostname.length > 0 && url.username === "" && url.password === "";
	} catch {
		return false;
	}
}
// src/components/ExternalLink.jsx
/** Link to another site: only https, opened in a new tab without leaking window.opener. */
function ExternalLink({ href, children, className, onClick }) {
	if (!isSafeHttpsUrl(href)) return /* @__PURE__ */ jsx("span", {
		className,
		children
	});
	return /* @__PURE__ */ jsx("a", {
		href,
		className,
		target: "_blank",
		rel: "noopener noreferrer",
		onClick,
		children
	});
}
// src/lib/seo.js
var OG_IMAGE = `${SITE_URL}og.png`;
var AUTOMATION = "Automatización de pruebas";
var AI = "IA aplicada a QA";
var itemsOf = (profile, category) => profile.skills.find((group) => group.category === category)?.items ?? [];
var list = (items) => items.length > 1 ? `${items.slice(0, -1).join(", ")} y ${items.at(-1)}` : items.join("");
/** "Santiago, Chile · Remoto o híbrido" → { place: "Santiago, Chile", city: "Santiago", country: "Chile", modality }. */
function parseLocation(location) {
	const [place, modality = ""] = location.split("·").map((part) => part.trim());
	const [city, country = ""] = place.split(",").map((part) => part.trim());
	return {
		place,
		city,
		country,
		modality
	};
}
/** Meta description: name, title and the first sentence of the summary, cut at a word under 155 characters. */
function buildDescription(profile) {
	const firstSentence = profile.summary.split(/(?<=\.)\s/)[0];
	const full = `${profile.name}, ${profile.title}. ${firstSentence}`;
	if (full.length <= 155) return full;
	return `${full.slice(0, 154).replace(/\s+\S*$/, "")}…`;
}
/**
* Frequently asked questions for answer engines (AEO). Each answer opens with the direct answer in
* one sentence, and only says what profile.json says. A question without data is left out.
*/
function buildFaq(profile) {
	const { name, title, summary, contact } = profile;
	const { place, modality } = parseLocation(profile.location);
	const faq = [{
		question: `¿Qué hace ${name}?`,
		answer: `${name} es ${title} en ${place}. ${summary}`
	}];
	const automation = itemsOf(profile, AUTOMATION);
	if (automation.length) faq.push({
		question: "¿Qué herramientas de automatización usa?",
		answer: `Automatiza pruebas con ${list(automation)}.`
	});
	const ai = itemsOf(profile, AI);
	if (ai.length) faq.push({
		question: "¿Trabaja con IA aplicada a QA?",
		answer: `Sí. Aplica ${list(ai)} en su trabajo de QA.`
	});
	if (modality) faq.push({
		question: "¿Está disponible para trabajo remoto o híbrido?",
		answer: `Sí. Está en ${place} y acepta trabajo ${modality.toLowerCase()}.`
	});
	faq.push({
		question: `¿Cómo contactar a ${name}?`,
		answer: `Por correo a ${contact.email}, por LinkedIn (${contact.linkedin}) o en GitHub (${contact.github}).`
	});
	return faq;
}
/** JSON-LD graph: ProfilePage → Person, WebSite and FAQPage. */
function buildJsonLd(profile) {
	const { city, country } = parseLocation(profile.location);
	const person = {
		"@type": "Person",
		"@id": `${SITE_URL}#manuel`,
		name: profile.name,
		jobTitle: profile.title,
		description: profile.summary,
		url: SITE_URL,
		image: OG_IMAGE,
		address: {
			"@type": "PostalAddress",
			addressLocality: city,
			addressCountry: country
		},
		sameAs: [profile.contact.linkedin, profile.contact.github],
		knowsAbout: profile.skills.flatMap((group) => group.items),
		hasCredential: profile.certifications.map((cert) => ({
			"@type": "EducationalOccupationalCredential",
			name: cert.name,
			credentialCategory: "certificate",
			recognizedBy: {
				"@type": "Organization",
				name: cert.issuer
			},
			...cert.year ? { dateCreated: cert.year } : {},
			...cert.url ? { url: cert.url } : {}
		}))
	};
	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "ProfilePage",
				"@id": SITE_URL,
				url: SITE_URL,
				name: `${profile.name} · ${profile.title}`,
				inLanguage: "es-CL",
				dateModified: profile.updatedAt,
				mainEntity: { "@id": person["@id"] }
			},
			person,
			{
				"@type": "WebSite",
				"@id": `${SITE_URL}#sitio`,
				url: SITE_URL,
				name: `${profile.name} · Portafolio`,
				inLanguage: "es-CL"
			},
			{
				"@type": "FAQPage",
				"@id": `${SITE_URL}#preguntas`,
				mainEntity: buildFaq(profile).map(({ question, answer }) => ({
					"@type": "Question",
					name: question,
					acceptedAnswer: {
						"@type": "Answer",
						text: answer
					}
				}))
			}
		]
	};
}
var escapeAttr = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
/** Tags for <head>: canonical, description, robots, Open Graph, Twitter Card and the JSON-LD. */
function buildHeadTags(profile) {
	const title = `${profile.name} · ${profile.title}`;
	const description = buildDescription(profile);
	const jsonLd = JSON.stringify(buildJsonLd(profile)).replace(/</g, "\\u003c");
	const meta = [
		[
			"name",
			"description",
			description
		],
		[
			"name",
			"robots",
			"index, follow, max-image-preview:large"
		],
		[
			"property",
			"og:type",
			"profile"
		],
		[
			"property",
			"og:url",
			SITE_URL
		],
		[
			"property",
			"og:title",
			title
		],
		[
			"property",
			"og:description",
			description
		],
		[
			"property",
			"og:image",
			OG_IMAGE
		],
		[
			"property",
			"og:image:width",
			"1200"
		],
		[
			"property",
			"og:image:height",
			"630"
		],
		[
			"property",
			"og:locale",
			"es_CL"
		],
		[
			"name",
			"twitter:card",
			"summary_large_image"
		],
		[
			"name",
			"twitter:title",
			title
		],
		[
			"name",
			"twitter:description",
			description
		],
		[
			"name",
			"twitter:image",
			OG_IMAGE
		]
	];
	return [
		`<link rel="canonical" href="${SITE_URL}" />`,
		...meta.map(([key, name, content]) => `<meta ${key}="${name}" content="${escapeAttr(content)}" />`),
		`<script type="application/ld+json">${jsonLd}<\/script>`
	].join("\n    ");
}
/** sitemap.xml with the one URL, lastmod = profile.updatedAt. */
function buildSitemap(profile) {
	return [
		"<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
		"<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">",
		`  <url><loc>${SITE_URL}</loc><lastmod>${profile.updatedAt}</lastmod></url>`,
		"</urlset>",
		""
	].join("\n");
}
/** llms.txt (llmstxt.org): the profile as Markdown for language models. */
function buildLlmsTxt(profile) {
	const lines = [
		`# ${profile.name}`,
		"",
		`> ${profile.title} · ${profile.location}`,
		"",
		profile.summary,
		"",
		"## Skills",
		""
	];
	for (const group of profile.skills) lines.push(`- **${group.category}:** ${group.items.join(", ")}`);
	lines.push("", "## Experiencia", "");
	for (const job of profile.experience) lines.push(`- **${job.company}** · ${job.role} (${job.period})`);
	lines.push("", "## Proyectos", "");
	for (const project of profile.projects) lines.push(`- ${project.url ? `[${project.name}](${project.url})` : project.name}: ${project.description}`);
	lines.push("", "## Certificaciones", "");
	for (const cert of profile.certifications) lines.push(`- ${cert.name} · ${cert.issuer}${cert.year ? ` (${cert.year})` : ""}`);
	lines.push("", "## Contacto", "");
	lines.push(`- [Portafolio](${SITE_URL})`, `- [LinkedIn](${profile.contact.linkedin})`, `- [GitHub](${profile.contact.github})`, `- Correo: ${profile.contact.email}`, "");
	return lines.join("\n");
}
/** robots.txt for /UserCard/ (informative: crawlers only read the domain root's, see docs/raiz-dominio/). */
function buildRobots() {
	return [
		"User-agent: *",
		"Allow: /",
		"",
		`Sitemap: ${SITE_URL}sitemap.xml`,
		""
	].join("\n");
}
// src/components/ProfileSections.jsx
function Hero({ profile }) {
	const { name, title, location, summary, contact } = profile;
	return /* @__PURE__ */ jsxs("header", {
		className: "hero",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "eyebrow",
				children: location
			}),
			/* @__PURE__ */ jsx("h1", { children: name }),
			/* @__PURE__ */ jsx("p", {
				className: "title",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "summary",
				children: summary
			}),
			/* @__PURE__ */ jsxs("nav", {
				className: "contact",
				"aria-label": "Contacto",
				children: [
					/* @__PURE__ */ jsx("a", {
						className: "button primary",
						href: `mailto:${contact.email}`,
						onClick: () => track("contacto", { destino: "correo" }),
						children: "Escríbeme"
					}),
					/* @__PURE__ */ jsx(ExternalLink, {
						className: "button",
						href: contact.linkedin,
						onClick: () => track("contacto", { destino: "linkedin" }),
						children: "LinkedIn"
					}),
					/* @__PURE__ */ jsx(ExternalLink, {
						className: "button",
						href: contact.github,
						onClick: () => track("contacto", { destino: "github" }),
						children: "GitHub"
					})
				]
			})
		]
	});
}
function Skills({ profile }) {
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "skills-title",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "section-head",
			children: [/* @__PURE__ */ jsx("h2", {
				id: "skills-title",
				children: "Skills"
			}), /* @__PURE__ */ jsx(CopySkills, { profile })]
		}), /* @__PURE__ */ jsx("div", {
			className: "skill-grid",
			children: profile.skills.map((group) => /* @__PURE__ */ jsxs("article", {
				className: "card",
				"data-testid": "skill-group",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "card-head",
					children: [/* @__PURE__ */ jsx("h3", { children: group.category }), /* @__PURE__ */ jsx(CopySkills, {
						profile,
						category: group.category,
						className: "copy-mini",
						label: "Copiar"
					})]
				}), /* @__PURE__ */ jsx("ul", {
					className: "chips",
					children: group.items.map((item) => /* @__PURE__ */ jsx("li", { children: item }, item))
				})]
			}, group.category))
		})]
	});
}
function Projects({ projects }) {
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "projects-title",
		children: [/* @__PURE__ */ jsx("h2", {
			id: "projects-title",
			children: "Proyectos"
		}), /* @__PURE__ */ jsx("div", {
			className: "stack",
			children: projects.map((project) => /* @__PURE__ */ jsxs("article", {
				className: "card",
				"data-testid": "project",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "card-head",
						children: [/* @__PURE__ */ jsx("h3", { children: project.url ? /* @__PURE__ */ jsxs(ExternalLink, {
							href: project.url,
							children: [project.name, " ↗"]
						}) : project.name }), /* @__PURE__ */ jsx("span", {
							className: "muted",
							children: project.period
						})]
					}),
					/* @__PURE__ */ jsx("p", { children: project.description }),
					/* @__PURE__ */ jsx("ul", {
						className: "chips small",
						"aria-label": "Tecnologías",
						children: project.tech.map((tech) => /* @__PURE__ */ jsx("li", { children: tech }, tech))
					})
				]
			}, project.name))
		})]
	});
}
function Experience({ experience }) {
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "experience-title",
		children: [/* @__PURE__ */ jsx("h2", {
			id: "experience-title",
			children: "Experiencia"
		}), /* @__PURE__ */ jsx("ol", {
			className: "timeline",
			children: experience.map((job) => /* @__PURE__ */ jsxs("li", {
				"data-testid": "job",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "card-head",
					children: [/* @__PURE__ */ jsxs("h3", { children: [
						job.company,
						" ",
						/* @__PURE__ */ jsxs("span", {
							className: "muted",
							children: ["· ", job.role]
						})
					] }), /* @__PURE__ */ jsx("span", {
						className: "muted",
						children: job.period
					})]
				}), /* @__PURE__ */ jsx("ul", { children: job.highlights.map((text) => /* @__PURE__ */ jsx("li", { children: text }, text)) })]
			}, `${job.company}-${job.period}`))
		})]
	});
}
function Certifications({ certifications }) {
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "certs-title",
		children: [/* @__PURE__ */ jsx("h2", {
			id: "certs-title",
			children: "Certificaciones"
		}), /* @__PURE__ */ jsx("ul", {
			className: "cert-list",
			children: certifications.map((cert) => /* @__PURE__ */ jsxs("li", { children: [cert.url ? /* @__PURE__ */ jsxs(ExternalLink, {
				href: cert.url,
				children: [cert.name, " ↗"]
			}) : cert.name, /* @__PURE__ */ jsxs("span", {
				className: "muted",
				children: [
					" ",
					"· ",
					cert.issuer,
					cert.year ? `, ${cert.year}` : ""
				]
			})] }, cert.name))
		})]
	});
}
/** Frequently asked questions (spec 02, AEO): the same answers the FAQPage JSON-LD carries. */
function Faq({ profile }) {
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "faq-title",
		children: [/* @__PURE__ */ jsx("h2", {
			id: "faq-title",
			children: "Preguntas frecuentes"
		}), /* @__PURE__ */ jsx("dl", {
			className: "faq",
			children: buildFaq(profile).map(({ question, answer }) => /* @__PURE__ */ jsxs("div", {
				"data-testid": "faq-item",
				children: [/* @__PURE__ */ jsx("dt", { children: question }), /* @__PURE__ */ jsx("dd", { children: answer })]
			}, question))
		})]
	});
}
// src/App.jsx
var BadgeScene = lazy(() => import("./assets/BadgeScene-C9ShwOvB.js"));
var profile = profile_default;
function BadgeFallback({ message }) {
	return /* @__PURE__ */ jsx("div", {
		className: "badge-fallback",
		role: "status",
		"data-testid": "badge-fallback",
		children: /* @__PURE__ */ jsx("p", { children: message })
	});
}
function App() {
	const browser = useSyncExternalStore(subscribe, readBrowser, () => null);
	const [flipped, setFlipped] = useState(false);
	const canRender3D = browser?.canRender3D ?? false;
	const formattedDate = (/* @__PURE__ */ new Date(`${profile.updatedAt}T12:00:00`)).toLocaleDateString("es-CL", {
		day: "numeric",
		month: "long",
		year: "numeric"
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "layout",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "badge-area",
			children: [
				!browser ? /* @__PURE__ */ jsx(BadgeFallback, { message: "Cargando tarjeta 3D…" }) : canRender3D ? /* @__PURE__ */ jsx(ErrorBoundary, {
					fallback: /* @__PURE__ */ jsx(BadgeFallback, { message: "La tarjeta 3D no está disponible en este dispositivo." }),
					children: /* @__PURE__ */ jsx(Suspense, {
						fallback: /* @__PURE__ */ jsx(BadgeFallback, { message: "Cargando tarjeta 3D…" }),
						children: /* @__PURE__ */ jsx(BadgeScene, {
							strapVariant: browser.strapVariant,
							flipped,
							strapStats: browser.strapStats
						})
					})
				}) : /* @__PURE__ */ jsx(BadgeFallback, { message: "Tu navegador no tiene WebGL, así que la tarjeta 3D no se muestra. El perfil completo está a continuación." }),
				canRender3D && /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "flip-button",
					"aria-pressed": flipped,
					onClick: () => {
						track("dar_vuelta_tarjeta", { lado: flipped ? "frente" : "qr" });
						setFlipped(!flipped);
					},
					"data-testid": "flip-button",
					children: flipped ? "Ver frente" : "Dar vuelta y ver QR"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "hint",
					"aria-hidden": "true",
					children: flipped ? "Escanea el QR para abrir mi LinkedIn" : "Arrastra la tarjeta ↕"
				})
			]
		}), /* @__PURE__ */ jsxs("main", {
			className: "content",
			children: [
				/* @__PURE__ */ jsx(Hero, { profile }),
				/* @__PURE__ */ jsx(Skills, { profile }),
				/* @__PURE__ */ jsx(Projects, { projects: profile.projects }),
				/* @__PURE__ */ jsx(Experience, { experience: profile.experience }),
				/* @__PURE__ */ jsx(Certifications, { certifications: profile.certifications }),
				/* @__PURE__ */ jsx(Faq, { profile }),
				/* @__PURE__ */ jsxs("footer", {
					className: "muted",
					children: [
						"Actualizado el ",
						/* @__PURE__ */ jsx("time", {
							dateTime: profile.updatedAt,
							children: formattedDate
						}),
						" ·",
						" ",
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "link-button",
							onClick: () => showCookiePreferences(),
							"data-testid": "cookie-preferences",
							children: "Preferencias de cookies"
						})
					]
				})
			]
		})]
	});
}
// src/entry-server.jsx
/** Used by scripts/prerender.js after `vite build`: the page's HTML and the SEO files (spec 02). */
function render() {
	return {
		html: renderToString(/* @__PURE__ */ jsx(StrictMode, { children: /* @__PURE__ */ jsx(App, {}) })),
		head: buildHeadTags(profile_default),
		files: {
			"sitemap.xml": buildSitemap(profile_default),
			"llms.txt": buildLlmsTxt(profile_default),
			"robots.txt": buildRobots()
		}
	};
}
export { render };
