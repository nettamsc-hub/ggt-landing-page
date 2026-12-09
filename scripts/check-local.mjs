import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://127.0.0.1:8080";
const expectedSiteUrl = process.argv[3]?.replace(/\/+$/, "");
const paths = ["/", "/quem-somos", "/solucoes", "/perspectivas", "/contato"];
const solutionSlugs = [
  "business-partner",
  "comunicacao-e-marketing",
  "governanca-e-gestao-de-projetos",
  "inteligencia-estrategica-de-negocios",
  "nr1",
  "reestruturacao-empresarial",
];
const assets = new Set(["/favicon.svg"]);

for (const path of [...paths, ...solutionSlugs.map((slug) => `/solucoes/${slug}`)]) {
  const response = await fetch(new URL(path, base), { headers: { accept: "text/html" } });
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("content-type") ?? "", /text\/html/);
  const html = await response.text();
  assert.match(html, /<html[^>]+lang="pt-BR"/);
  assert.match(html, /<h1[\s>]/);
  assert.match(html, /<title>[^<]+GGT/);
  assert.match(html, /name="description" content="[^"]+"/);
  assert.match(html, /property="og:title"/);
  for (const route of paths) assert.ok(html.includes(`href="${route}"`), `${path}: link ${route}`);

  if (path === "/" || path === "/solucoes") {
    for (const slug of solutionSlugs) {
      assert.ok(html.includes(`href="/solucoes/${slug}"`), `${path}: solution ${slug}`);
    }
  }
  if (path.startsWith("/solucoes/")) {
    if (path === "/solucoes/business-partner") {
      assert.ok(html.includes("Business Partner Estratégica"));
      assert.ok(html.includes("Como posso contribuir com o seu negócio"));
      assert.ok(html.includes("Gestão de Pessoas e Desenvolvimento Organizacional"));
      assert.ok(html.includes("Estratégia com capacidade de execução."));
      assert.ok(!html.includes("Minha recomendação para a apresentação visual"));
    } else {
      assert.ok(html.includes("Como apoiamos sua empresa"));
    }
    assert.ok(!html.includes('class="page-heading"'));
    assert.equal((html.match(/class="site-header"/g) ?? []).length, 1);
  }
  if (path === "/") assert.ok(html.includes("Sua indústria está em conformidade"));
  if (expectedSiteUrl) {
    assert.ok(html.includes(`rel="canonical" href="${expectedSiteUrl}${path}"`));
    assert.ok(html.includes(`property="og:url" content="${expectedSiteUrl}${path}"`));
    const jsonLd = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/s);
    assert.ok(jsonLd, `${path}: JSON-LD`);
    const graph = JSON.parse(jsonLd[1])["@graph"];
    assert.ok(graph.some((entity) => entity.url === `${expectedSiteUrl}${path}`));
    if (path.startsWith("/solucoes/")) {
      const services = graph.filter((entity) => entity["@type"] === "Service");
      assert.equal(services.length, 1);
      assert.equal(services[0].url, `${expectedSiteUrl}${path}`);
    }
    if (path === "/solucoes") {
      assert.equal(graph.filter((entity) => entity["@type"] === "Service").length, 6);
    }
  }
  for (const match of html.matchAll(/(?:src|href)="(\/[^"<>]+)"/g)) {
    if (/\.(?:css|js|jpg|png|svg)(?:\?|$)/.test(match[1])) assets.add(match[1]);
  }
  console.log(`PASS SSR, metadata and navigation links: ${path}`);
}

for (const path of assets) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, path);
  const size = (await response.arrayBuffer()).byteLength;
  // Start's development stylesheet can be empty when routes have no scoped CSS.
  assert.ok(size > 0 || path.startsWith("/@tanstack-start/styles.css?"), path);
  assert.doesNotMatch(response.headers.get("content-type") ?? "", /text\/html/, path);
}
console.log(`PASS assets: ${assets.size}`);

const endpoint = new URL("/api/public/contact", base);
const get = await fetch(endpoint);
assert.equal(get.status, 405);
for (const body of ["{", "{}"]) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).error);
}
console.log("PASS contact API: GET 405, malformed JSON 400, invalid fields 400 (no writes)");

const oversized = new Uint8Array(32 * 1024 + 1).fill(32);
for (const streaming of [false, true]) {
  const body = streaming
    ? new ReadableStream({
        start(controller) {
          controller.enqueue(oversized.subarray(0, 16 * 1024));
          controller.enqueue(oversized.subarray(16 * 1024));
          controller.close();
        },
      })
    : oversized;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    ...(streaming ? { duplex: "half" } : {}),
  });
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { error: "Pedido excede o tamanho permitido." });
}
console.log("PASS contact API: oversized bodies 413 with and without Content-Length (no writes)");

const notFound = await fetch(new URL("/pagina-inexistente", base), {
  headers: { accept: "text/html" },
});
assert.equal(notFound.status, 404);
console.log("PASS unknown route: 404");

const unknownSolution = await fetch(new URL("/solucoes/solucao-inexistente", base), {
  headers: { accept: "text/html" },
});
assert.equal(unknownSolution.status, 404);
console.log("PASS unknown solution: 404");
