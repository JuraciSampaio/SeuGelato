# Seu Gelato — calculadora e caderno de receitas

Aplicativo web (PWA) em português para formular, equilibrar e guardar receitas de **gelato** e **sorbet**. Funciona no computador e no celular, salva as receitas no próprio aparelho e pode ser instalado na tela inicial.

## Identidade

**Seu Gelato** — calculadora de gelato & sorbet. A página principal usa a assinatura editorial **Calculadora de gelatos e sorbetos artesanais**. O ícone usa uma ilustração em traço de uma taça de gelato com cereja vermelha sobre fundo creme quente em degradê suave. A taça ocupa a maior parte do quadrado, sem texto miúdo, para continuar legível nos tamanhos pequenos: aparece com **52 px** no cabeçalho do computador e **46 px** no celular. Os arquivos em `icons/` trazem a arte nas versões 192, 512, maskable, Apple e SVG. A versão maskable tem o fundo preenchido de ponta a ponta e a arte concentrada na zona segura, pronta para os recortes do Android.

## Qual linguagem foi usada — e por quê

**HTML + CSS + JavaScript puro (PWA)**, sem frameworks, sem etapa de build e sem servidor próprio.

É a escolha mais adequada para este caso porque roda em qualquer navegador, instala no celular, funciona offline depois da primeira visita e não precisa de mensalidade. As receitas ficam no armazenamento local do aparelho.

Se no futuro o projeto precisar de **conta em vários aparelhos, sincronização em nuvem e colaboração**, vale acrescentar um backend — por exemplo Supabase/PostgreSQL, Firebase ou uma API em Ruby on Rails. O front-end atual poderia continuar igual, apenas trocando o armazenamento local por essas chamadas.

## Funcionalidades

- **Aba Início**: a porta de entrada do app é uma leitura editorial curta — “Uma breve história do sorvete (gelato, sorbet…)” — com o que é o gelato, a diferença entre gelato e sorbet/sherbet, uma linha do tempo da Antiguidade ao gelato artesanal atual, um quadro que separa mitos das evidências e as fontes citadas. A abertura normal do app é sempre esta página; as receitas ficam na aba **Receitas**, acessível pelo menu ou pelo botão **Ir para Receitas**.
- **Aba Gelato**: fórmulas em gramas com cálculo imediato de açúcares, carboidratos sem açúcar, gordura, proteína, outros sólidos, sólidos totais, água, **energia (kcal/100 g)**, PAC e POD. Cada linha pode ser editada digitando outro valor em gramas ou pelo botão **⇄ Trocar**: escolha outro ingrediente da biblioteca e os gramas daquela linha são mantidos, com recálculo imediato. A troca abre a biblioteca filtrada na mesma categoria do ingrediente atual (ex.: Lácteos), com opção **Todos** e busca; o ingrediente atual fica marcado como “Ingrediente atual” e outro que já esteja na receita fica indisponível. **Trocar** altera a receita; **Editar** na biblioteca altera os valores nutricionais do ingrediente em si.
- **Aba Sorbet**: calculadora separada, com biblioteca de frutas, metas e receitas próprias de sorbet.
- **Aba Receitas**: **16 modelos equilibrados** — 11 de gelato e 5 de sorbet —, todos dentro das faixas de açúcares, gordura, sólidos e PAC/POD aplicáveis. A coleção foi depurada: há uma única versão por sabor, com nomes diretos como **Morango**, **Gelato de coco** e **Gelato de pistache**. Os modelos de sorbet já usam as formulações ajustadas. Você pode abrir, duplicar, excluir ou restaurar modelos e salvar suas próprias versões.
- **Aba Explicação**: guia didático em linguagem direta e no presente sobre açúcares, gordura, sólidos, proteína, água, energia e PAC/POD, com as faixas de referência, a origem dos números e as limitações do cálculo.
- **Imprimir / PDF**: na calculadora, o botão **Imprimir / PDF** abre uma prévia em formato A4 com a identidade do Seu Gelato: nome, tipo, data, massa total, tabela de ingredientes com gramas e porcentagem, PAC/POD e todos os indicadores principais com suas faixas. Inclui também um quadro elegante de **Anotações de produção** com campos para data e temperatura de serviço e linhas em branco para registrar textura, sabor e ajustes. O botão **Imprimir / salvar em PDF** aciona a janela nativa do navegador — escolha a impressora ou **Salvar como PDF** — sem serviço externo, com layout limpo e sem cabeçalhos ou rodapés do navegador. Se a receita tiver notas salvas, elas aparecem na ficha; as linhas continuam livres para preencher à mão.
- **Aba Dicas**: manual de bolso com nove orientações práticas: a prova é o ponto de partida; tabela de sintomas (mole, duro, arenoso, enjoativo, gorduroso, aguado etc.) e o que testar; aquecimento do açúcar a **84 °C** para dissolver e distribuir melhor, evitando a textura arenosa de grãos não dissolvidos; maturação em 2–4 °C; ativação de **neutro/liga neutra (com goma guar) e goma de alfarroba a 84 °C**, com modo de dispersão sem grumos; receita-base de **açúcar invertido** a 75%; prós, contras e doses de inulina, polidextrose e maltodextrina; batimento, congelamento e serviço; caderno de provas. Todos os textos são impessoais, no presente, sem referências a documentos de origem.
- **Biblioteca de 70 ingredientes**: açúcares, lácteos, frutas, gorduras, cacau, estabilizantes e outros, com energia estimada por 100 g. Inclui **Açúcar invertido (calda 75%)**. **Todos os ingredientes têm botão Editar**: os personalizados podem ser alterados livremente; ao editar um original, o app guarda um ajuste com o mesmo id (selo “ajustado”), recalcula as receitas e permite **Restaurar original**. Também é possível criar novos ingredientes com prévia de água, energia e PAC/POD.
- **Metas coloridas e sugestões contextuais**: o painel mostra o que está dentro, abaixo ou acima da faixa e explica o que ajustar.
- **Escala de rendimento**: multiplica todos os ingredientes para a massa desejada, preservando proporções. A partir de **500 g** (ex.: 1.000, 1.250, 1.500 ou 2.000 g) as massas são arredondadas para **gramas inteiras**; em lotes menores, para uma casa decimal. O método do maior resto ajusta unidades entre os ingredientes para a soma fechar exatamente no rendimento escolhido.
- **Salvar edições**: guarda nome, ingredientes, gramas, notas e uma fotografia dos indicadores (energia, PAC, POD etc.) naquele momento. Receitas salvas exibem esses valores.
- **Rascunho automático** por tipo de receita, com armazenamento local.
- **Backup**: exporta e importa um JSON com receitas, ingredientes personalizados e modelos removidos.
- **Mobile-first / PWA**: layout responsivo, barra inferior no celular, manifest, ícones e service worker para uso offline.
- **Acessibilidade**: navegação por teclado, foco visível, rótulos ARIA, textos alternativos e respeito a `prefers-reduced-motion`.

## Como usar

1. Abra `index.html` no navegador. A calculadora e o salvamento local funcionam diretamente via `file://`, sem erros no console: nesse modo o manifest e o service worker não são carregados.
2. Para **instalar como aplicativo no celular** e ter o service worker, o site precisa estar em `http://localhost` ou em `https://`.
3. **No Windows**, se o duplo clique em `index.html` abrir um navegador antigo (Internet Explorer) ou uma tela sem formatação, use `ABRIR_SEU_GELATO.cmd`: ele localiza o Chrome ou o Edge instalado e abre o arquivo diretamente, sem mudar a associação padrão do sistema. Também é possível clicar com o botão direito em `index.html` → **Abrir com** → **Google Chrome** ou **Microsoft Edge**.

Teclas e atalhos: `/` foca a busca na aba Receitas; `Esc` fecha janelas. O nome da receita é editável no topo da calculadora.

## Publicar (site / celular)

A pasta `gelato-studio` é o site. Envie o conteúdo dela — com `index.html` na raiz — para um serviço de arquivos estáticos:

- **Netlify Drop** (`https://app.netlify.com/drop`): arraste a pasta `gelato-studio`.
- **Cloudflare Pages / Vercel**: projeto estático apontando para a pasta; não há comando de build.
- **GitHub Pages**: repositório **público**, arquivos na raiz da branch `main`; em Settings → Pages, escolha Deploy from a branch → `main` / `(root)`.

No celular: Chrome (Android), menu ⋮ → **Instalar aplicativo**; Safari (iPhone), Compartilhar → **Adicionar à Tela de Início**. Depois da primeira visita, o app funciona offline. O manifest usa caminhos relativos, portanto funciona também em subdiretórios como `/seu-gelato/`.

### Atualizações e modo offline

- O service worker usa **rede primeiro**: ao abrir ou recarregar normalmente o site com internet, os arquivos publicados são buscados direto da rede e o cache é atualizado com eles. Não é necessário `Ctrl+F5`.
- Sem internet, o app usa a última cópia guardada no cache e continua funcionando. O cache tem o nome `seu-gelato-v12`.
- Ao voltar para o app, ao recuperar a conexão e a cada 30 minutos, a página procura uma atualização do service worker. Quando há uma nova versão, ela assume o controle e a tela recarrega sozinha uma vez. A primeira instalação não recarrega.
- A transição da estratégia antiga (`cache primeiro`) para esta pode causar **uma última recarga automática** na primeira abertura após a publicação.
- Ao publicar uma alteração, aumente o número em `const CACHE = 'seu-gelato-v12'` (por exemplo, `v13`, `v14`) para que o navegador detecte um service worker novo. O código só apaga caches que começam com `seu-gelato-`.

## Dados e backup

- O estado fica na chave `gelatoLab.state.v1` em `localStorage` — apenas neste navegador/aparelho.
- O nome do aplicativo já foi **Gelato Lab** e hoje é **Seu Gelato**. A chave interna foi mantida de propósito para que as receitas salvas continuem aparecendo. Backups antigos com `"app": "Gelato Lab"` continuam importáveis; os novos usam `"app": "Seu Gelato"` e arquivo `seu-gelato-backup-AAAA-MM-DD.json`.
- Limpar dados do navegador ou trocar de aparelho não leva as receitas. Use **Receitas → Exportar backup** e depois **Importar**.
- O backup inclui receitas salvas, ingredientes personalizados, fórmulas, snapshots dos indicadores e a lista de modelos removidos. Rascunhos em andamento ficam locais, mas não entram no JSON exportado.

## Metodologia e decisões de modelagem

- Cada ingrediente informa, por 100 g, `açúcares`, `carboidratos sem açúcar`, `gordura`, `proteína` e `outros sólidos`; a **água é o restante** para completar 100 g.
- As porcentagens são `massa do nutriente / massa total da mistura × 100`.
- `sólidos totais = açúcares + carboidratos sem açúcar + gordura + proteína + outros sólidos`; `água = 100% − sólidos totais`.
- `energia (kcal/100 g) = ((açúcares + carboidratos sem açúcar) × 4 + proteína × 4 + gordura × 9) ÷ massa total × 100` — fórmula de Atwater (4–4–9). O app mostra também a contribuição em kcal de cada ingrediente e a energia estimada por 100 g na biblioteca.
- `PAC = Σ (gramas do ingrediente × coeficiente PAC do ingrediente) ÷ massa total × 10`; o POD segue a mesma fórmula. A escala usa sacarose = 100. O coeficiente efetivo do ingrediente considera o teor de açúcar/lactose e o perfil do tipo de açúcar.

Perfis de açúcar adotados (valores por grama de açúcar, exceto lactose e maltodextrina, que usam carboidratos):

| Perfil | PAC | POD |
|---|---:|---:|
| Sacarose | 100 | 100 |
| Dextrose | 190 | 70 |
| Açúcar invertido | 190 | 130 |
| Frutose | 190 | 160 |
| Glicose em pó (DE 38–42) | 90 | 45 |
| Lactose | 100 | 16 |
| Açúcares de fruta (mistura tipo invertido) | 190 | 130 |
| Maltodextrina | 30 | 15 |

Observações:

- Os fatores são valores práticos consolidados a partir de literatura técnica e tabelas de referência do setor. Quando há intervalo, usa-se um valor central documentado.
- A lactose usa PAC 100 / POD 16: baixa doçura, mas contribui para o ponto de congelamento.
- O perfil de açúcar das frutas é uma estimativa de trabalho (mistura de glicose/frutose), pois a composição varia com variedade, maturação e processo.
- Fibras como inulina e polidextrose não contribuem de forma relevante para PAC/POD neste modelo.
- Ingredientes industrializados doces (leite condensado, doce de leite) usam uma mistura genérica de sacarose + lactose. Rótulos variam entre marcas.
- **Açúcar invertido (calda 75%)**: composição típica de referência — 75 g de açúcares e 25 g de água por 100 g. Com PAC 190 / POD 130 por grama de açúcar, resulta em PAC 142,5 / POD 97,5 por 100 g de calda e 300 kcal/100 g. Como é uma referência, confira o rótulo da sua marca e use **Editar** se necessário.

### Faixas de referência

| Parâmetro | Gelato | Sorbet |
|---|---:|---:|
| Açúcares | 16–22% | 20–22% |
| Gordura | 6–12% | informativo |
| Sólidos totais | 32–42% | 28–34% |
| Água | 58–68% | 66–72% (complemento dos sólidos) |
| Proteína | informativo | informativo |
| Energia | informativo (kcal/100 g) | informativo (kcal/100 g) |
| PAC | 220–300 | 280–340 |
| POD | 140–200 | 200–270 |

As faixas são referências práticas para iniciar os testes; equipamento, temperatura de serviço e paladar pedem ajustes finos. O selo “Equilibrada” indica aderência às metas principais, não garantia de resultado. A primeira dica da aba **Dicas** reforça isso: prova, registro e ajuste são parte do método.

### O que o modelo não calcula

Ponto de congelamento em °C, curva de congelamento, água livre, atividade de água, cristalização ao longo do tempo, overrun, custo, validade e rotulagem nutricional legal. A energia é uma estimativa 4–4–9; fibras e polióis podem ter outro valor calórico e a estimativa não substitui um rótulo regulamentar.

## Estrutura dos arquivos

```
gelato-studio/
├── index.html              interface, Explicação, Dicas e modais
├── style.css               design responsivo e acessível
├── data.js                 70 ingredientes, 16 modelos, perfis e metas
├── logic.js                cálculos puros: composição, energia, PAC/POD, arredondamento
├── app.js                  interface, estado, localStorage, backup, eventos
├── manifest.webmanifest    identidade e instalação do PWA
├── sw.js                   cache offline do app shell
├── icons/                  ícones 192/512, maskable, Apple e SVG — taça com cereja e assinatura
├── ABRIR_SEU_GELATO.cmd    atalho para Windows que abre o app no Chrome ou no Edge
└── README.md               este arquivo
```

## Qualidade e testes

- `data.js`/`logic.js` não dependem do DOM e são testáveis em Node.
- Todos os **16 modelos** estão dentro das metas do seu tipo e os cálculos de composição e energia estão conferidos numericamente. A validação reúne **110 verificações unitárias** (equilíbrio, nomes únicos, Pistache ajustado, ausência de referências antigas, açúcar invertido e arredondamento), **66 verificações E2E de conteúdo no Chrome**, **45 verificações E2E dos ícones**, **30 verificações E2E de abertura direta via file:// e do PWA em HTTP** e **67 verificações E2E da ficha de receita/PDF** (conteúdo, gelato, sorbet, notas, mídia A4 e celular) e **82 verificações E2E da página inicial histórica** (abertura em Início, título pedido, definição, linha do tempo, quatro fontes, citações, receitas somente na aba Receitas, seis abas, logo do cabeçalho em 52/46 px, ilustração de abertura menor e sem inclinação, e responsividade de 901 a 1440 px e no celular de 360 a 390 px). Os **16 modelos** foram impressos em PDF como teste e todos cabem em uma única página A4. A página inicial tem cerca de 700 palavras incluindo as referências — o texto narrativo propriamente dito é mais curto.
- Testes E2E em Chrome cobrem: navegação das seis abas, página inicial histórica, calculadora ao vivo, troca de ingredientes (creme 15% → 20% → fresco 35%), exclusão e restauração de receitas/modelos, ingredientes personalizados, energia, escala arredondada, backup/importação, PWA, layout móvel, conteúdo da aba Dicas, migração de estados antigos, assinatura editorial atual, dica do açúcar e maturação, dica de gomas/neutro, tabela detalhada com cabeçalhos completos e rolagem horizontal no celular e ficha de impressão/PDF com anotações.
- O modo `file://` renderiza, recalcula e restaura rascunhos sem erros. Ao servir por HTTP(S), o app injeta o link do manifest automaticamente, registra o service worker e ativa instalação/offline; em `file://` ambos ficam desligados porque o navegador bloqueia o manifest por CORS.
- A base de ingredientes é própria do projeto e incorpora referências técnicas públicas citadas na seção seguinte.

## Referências técnicas

- [Modernist Food — Sugar Reference](https://frozen.modernist.food/docs/sugar-reference/): POD/PAC e método de cálculo do PAC.
- [Free Gelato Balancing — faixas de equilíbrio](https://freegelatobalancing.app/ingredients/data/balancing-ranges) e [artigo sobre PAC](https://freegelatobalancing.app/blog/pac).
- [Les Vergers Boiron — Help & Glossary](https://les-vergers-boiron.com/en_gb/balancing-sorbets-and-ice-creams/help-glossary/).

### Obras citadas no histórico

- LIDDELL, Caroline; WEIR, Robin. *Frozen Desserts: The Definitive Guide to Making Ice Creams, Ices, Sorbets, Gelati, and Other Frozen Delights*. Nova York: St. Martin’s Griffin, 1996 (texto original de 1995). Capítulo 1, pp. 10–23.
- WEIR, Caroline; WEIR, Robin. *Ice Creams, Sorbets and Gelati: The Definitive Guide*. Londres: Grub Street, 2010; reimpressão de 2012. Capítulos 1–2 e 4.
- LEBOVITZ, David. *The Perfect Scoop: 200 Recipes for Ice Creams, Sorbets, Gelatos, Granitas, and Sweet Accompaniments*. Edição revista e atualizada. Berkeley: Ten Speed Press, 2018.
- LEBOVITZ, David. *Recipes from The Perfect Scoop*. Extrato em PDF fornecido, 10 pp., receitas das pp. 116 e 179.

Seu Gelato é uma calculadora e um caderno de receitas: use as faixas como bússola, prove sempre e guarde as suas melhores versões.
