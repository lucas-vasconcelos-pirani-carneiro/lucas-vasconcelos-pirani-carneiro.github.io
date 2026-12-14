# Site pessoal

Site de currículo, projetos e anotações de Lucas Vasconcelos Pirani Carneiro, feito com Astro e publicado pelo GitHub Pages.

## Desenvolvimento

```bash
npm install
npm run dev
```

Para gerar e visualizar a versão de produção localmente:

```bash
npm run build
npm run preview
```

## Anotações

As notas de C vêm do repositório público [linguagens-de-programacao](https://github.com/lucas-vasconcelos-pirani-carneiro/linguagens-de-programacao), na branch `main`, pasta `C/anotacoes`. As imagens usadas pelas notas ficam em `C/img`.

O Astro consulta a API do GitHub durante o build. O workflow do site sincroniza e publica as alterações aproximadamente de hora em hora; também pode ser iniciado manualmente na aba **Actions** do GitHub.

As anotações aceitam fórmulas LaTeX com KaTeX e diagramas Mermaid em blocos Markdown identificados com `mermaid`.

## Publicação

Envie as alterações para a branch `main`. O workflow **Deploy to GitHub Pages** compila e publica o site.
