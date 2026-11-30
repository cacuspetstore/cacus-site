// Gera privacidade/index.html e termos/index.html a partir dos textos oficiais do ecossistema Cacus
// (cacus-pet-hub/src/lib/legal.ts), para o site nunca divergir do Care.
// Uso (Node 22.6+ com suporte a .ts): node scripts/gerar-legal.mjs ../cacus-pet-hub/src/lib/legal.ts
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const origem = process.argv[2];
if (!origem) { console.error("Informe o caminho do legal.ts do cacus-pet-hub."); process.exit(1); }
const L = await import(pathToFileURL(path.resolve(origem)).href);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const linkar = (s) => esc(s)
  .replace(/(contato@cacuspet\.com\.br)/g, '<a href="mailto:$1">$1</a>')
  .replace(/(https:\/\/www\.maxmind\.com)/g, '<a href="$1">$1</a>')
  .replace(/cacuspet\.com\.br\/lista-de-espera/g, '<a href="/lista-de-espera/">cacuspet.com.br/lista-de-espera</a>');
const secoes = (lista) => lista.map((s) => [
  `<h2>${esc(s.title)}</h2>`,
  ...s.paragraphs.map((p) => `<p>${linkar(p)}</p>`),
  ...(s.items?.length ? [`<ul>${s.items.map((i) => `<li>${linkar(i)}</li>`).join("")}</ul>`] : []),
].join("\n")).join("\n\n");

const estilo = `<style>.legal{max-width:72ch;padding:28px 0 56px}.legal h1{font:800 clamp(1.9rem,4.5vw,2.6rem)/1.15 var(--f-display);margin:8px 0 6px}.legal .atualizado{color:var(--muted);margin:0 0 18px}.legal .produtos{background:var(--teal-soft);border-radius:18px;padding:14px 18px;margin:0 0 8px}.legal h2{font:700 1.25rem/1.3 var(--f-display);margin:28px 0 8px}.legal p,.legal li{line-height:1.7}.legal ul{padding-left:20px}.legal a{color:var(--teal);text-decoration:underline}</style>`;

function pagina({ titulo, descricao, lista, outro, produtos }) {
  return `---
layout: default
title: ${titulo}
description: ${descricao}
---
<!-- Gerado por scripts/gerar-legal.mjs a partir de cacus-pet-hub/src/lib/legal.ts (versão ${L.LEGAL_VERSION}). Não edite à mão: mude lá e gere de novo. -->
${estilo}
<article class="legal">
<h1>${titulo}</h1>
<p class="atualizado">Cacus Pet · atualizada em ${L.LEGAL_UPDATED}</p>
<p class="produtos">${produtos}</p>

${secoes(lista)}

<p><a href="${outro.href}">${outro.label}</a></p>
</article>
`;
}

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const escrever = (pasta, html) => { mkdirSync(path.join(raiz, pasta), { recursive: true }); writeFileSync(path.join(raiz, pasta, "index.html"), html); };

escrever("privacidade", pagina({
  titulo: "Política de privacidade",
  descricao: "Como a Cacus trata os seus dados e os do seu pet no site, no Cacus Pet Care, no Cacus Professional e na Cacus Pet Store (LGPD).",
  lista: L.PRIVACY,
  outro: { href: "/termos/", label: "Termos de uso" },
  produtos: 'Esta política vale para o site cacuspet.com.br e para todo o ecossistema Cacus. A <a href="https://cacuspetstore.com.br/privacidade">Cacus Pet Store</a> (cookies e medição de anúncios) e o <a href="https://pro.cacuspet.com.br/privacidade">Cacus Professional</a> (dados de clínicas e pacientes) têm páginas com os pontos próprios de cada um.',
}));
escrever("termos", pagina({
  titulo: "Termos de uso",
  descricao: "Regras de uso do ecossistema Cacus: Cacus Pet Care, Cacus Professional e Cacus Pet Store.",
  lista: L.TERMS,
  outro: { href: "/privacidade/", label: "Política de privacidade" },
  produtos: 'Estes termos valem para todo o ecossistema Cacus. A <a href="https://cacuspetstore.com.br/termos">Cacus Pet Store</a> (compra, pagamento e entrega) e o <a href="https://pro.cacuspet.com.br/termos">Cacus Professional</a> (uso profissional) têm termos com as regras próprias de cada um.',
}));
console.log(`Gerado a partir da versão ${L.LEGAL_VERSION} (${L.LEGAL_UPDATED}).`);
