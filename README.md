<h1 align="center">URBAN.STORE</h1>

<p align="center">
  Loja de streetwear com <strong>backend em Spring Boot + SQLite</strong> e <strong>frontend em Next.js</strong>:<br>
  catálogo, aba de vendas, sacola, cupom, estoque por tamanho e pedido gravado no banco.
</p>

<p align="center">
  <img alt="Java 17" src="https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white">
  <img alt="Spring Boot 3.5" src="https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot&logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
</p>

> **Projeto demonstrativo de portfólio.** A loja, as marcas e o checkout são fictícios: nenhum pagamento real é feito
> e nenhum dado de cartão é pedido. Os dados do formulário de entrega são gravados no SQLite local, então **não use
> dados pessoais reais**. A API não tem login nem limite de requisições (veja [Limitações conhecidas](#limitações-conhecidas)).

<p align="center"><strong><a href="https://urbanstore-frontend.vercel.app">🔗 Ver demo online</a></strong></p>

> A demo online roda em **modo demonstração**: catálogo de exemplo, cupom e checkout simulados no navegador, sem gravar nada. Para a experiência completa (API Spring Boot e banco SQLite), rode o projeto localmente.

<p align="center">
  <img src="docs/img/01-hero.png" alt="Topo da loja com parallax e título com efeito spray" width="900">
</p>

## Capturas de tela

| | |
|---|---|
| ![Categorias e carrossel de marcas](docs/img/02-categorias.png) | ![Catálogo com filtros no tema claro](docs/img/03-catalogo-claro.png) |
| Categorias e carrossel infinito de marcas | Catálogo com busca e filtros (tema claro) |
| ![Lookbook](docs/img/04-lookbook.png) | ![Aba de vendas da peça](docs/img/05-produto.png) |
| Lookbook com "Comprar o look" | Aba de vendas com estoque por tamanho |
| ![Sacola com cupom](docs/img/06-sacola.png) | ![Checkout](docs/img/07-checkout.png) |
| Sacola com cupom, frete grátis e economia | Checkout com validação e máscaras |

<p align="center">
  <img src="docs/img/08-mobile-hero.png" alt="Topo no celular" width="260">
  &nbsp;&nbsp;
  <img src="docs/img/09-mobile-catalogo.png" alt="Catálogo no celular" width="260">
</p>

▶️ [Vídeo do topo em movimento](docs/home.mkv) (download)



## Funcionalidades

**No site**

- **Parallax em camadas** no topo: foto de fundo, grade, palavra gigante, texto e cartão se movem em velocidades diferentes conforme a rolagem.
- **Letter Fade-in com efeito de spray** nos títulos: cada letra é "pintada" em sequência, com névoa e respingos que somem no final.
- **Carrossel infinito de logos** (marcas fictícias desenhadas em SVG), que pausa quando o mouse passa por cima.
- **Lookbook em carrossel com autoplay**: 4 looks montados com peças do catálogo. "Comprar o look" coloca todas as peças na Urban Bag de uma vez.
- **Catálogo** com busca sem distinção de acento, filtros (categoria, faixa de preço, lançamentos), ordenação e chips dos filtros ativos.
- **Aba de vendas** ao clicar em qualquer peça: tamanho com estoque por tamanho, quantidade, "Adicionar à sacola", "Comprar agora" e "Complete o look". O link `/#produto-6` abre a peça direto.
- **Sacola (Urban Bag)** que guarda os itens no navegador, com barra de frete grátis, cupom validado pela API e preço "de/por" (original riscado ao lado do preço com desconto), além do quanto o cliente economiza.
- **Checkout** com validação, máscaras de telefone e CEP e erros do servidor mostrados ao lado de cada campo.
- **Tema claro, escuro e automático** (segue o sistema), com a escolha salva no navegador.
- **Acessibilidade:** janelas com foco preso e fechamento com `Esc`, texto completo para leitores de tela nos títulos com spray e respeito a "reduzir movimento" (parallax, spray, carrossel e autoplay ficam estáticos).

**Na API**

- **Estoque por tamanho**: não é possível vender o que acabou.
- **Pedido em uma única transação**: confere o estoque de cada item, baixa as unidades e grava tudo. Se um item falhar, nada é gravado.
- **Preços, cupom e frete recalculados no servidor**: o que o navegador mostra é só uma prévia.
- **Erros padronizados em JSON**, com a mensagem geral e as mensagens por campo.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Java 17, Spring Boot 3.5 (Web, Data JPA, Validation), Maven |
| Banco | SQLite (driver `sqlite-jdbc` + dialeto do Hibernate Community) |
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Estilo | CSS puro (sem framework), com variáveis para tema e animações |
| Fontes | Archivo Black e Inter (Google Fonts) |

## Como rodar

Você vai precisar de **JDK 17+**, **Node.js 20+** e do IntelliJ IDEA (a versão Community gratuita serve).

### 1. Backend

1. No IntelliJ, vá em **File → Open** e escolha a pasta **`backend`** (ele importa o `pom.xml` sozinho).
2. Na primeira vez, aceite **Trust Project** e espere o Maven baixar as dependências.
3. Rode a classe `UrbanStoreApplication` (botão ▶ ao lado do `main`).

A API sobe em `http://localhost:8080`. O banco `backend/data/urbanstore.db` é criado e populado sozinho na primeira execução (10 produtos, 97 unidades em estoque). Para recomeçar do zero, pare a API e apague esse arquivo.

Pelo terminal, o equivalente é `cd backend && mvn spring-boot:run`.

### 2. Frontend

```bash
cd frontend
cp .env.local.example .env.local   # no Windows: copy .env.local.example .env.local
npm install
npm run dev
```

Abra `http://localhost:3000`. Se a API estiver desligada, o site mostra um catálogo de exemplo e avisa no topo, mas a compra só funciona com o backend rodando.

### Modo demonstração (sem backend)

Com `NEXT_PUBLIC_DEMO_MODE=true` no `.env.local`, o front funciona sozinho: usa o catálogo de exemplo (`lib/fallback.ts`) e simula o cupom e o pedido no navegador, com as mesmas regras da API (`lib/demo.ts`). Nada é gravado. É o modo usado na demo online.

### Deploy da demo na Vercel

1. Em [vercel.com/new](https://vercel.com/new), importe este repositório.
2. Em **Root Directory**, escolha `frontend` (o framework Next.js é detectado sozinho).
3. Em **Environment Variables**, adicione `NEXT_PUBLIC_DEMO_MODE` = `true`.
4. Clique em **Deploy**. A demo atual está em https://urbanstore-frontend.vercel.app.

### 3. Testar a compra

1. Clique numa peça, escolha um tamanho e use **Comprar agora**.
2. Na sacola, aplique o cupom **`URBAN10`** (10%, no máximo R$ 50,00). O frete é grátis acima de R$ 299,00.
3. Conclua o pedido e confira o estoque da peça diminuindo no catálogo.

### Testes e build

```bash
cd backend && mvn test        # regras de frete e cupom (RegrasLojaTest)
cd frontend && npm run build  # compila e checa os tipos do TypeScript
```

### Configuração

| Onde | Propriedade | Padrão |
|---|---|---|
| `backend/.../application.properties` | `urban.loja.frete-gratis-acima` | `299.00` |
| | `urban.loja.frete-fixo` | `19.90` |
| | `urban.loja.cupom.codigo` / `.percentual` / `.desconto-maximo` | `URBAN10` / `10` / `50.00` |
| | `urban.cors.origens` (variável `CORS_ORIGINS`) | `http://localhost:3000` |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | `http://localhost:8080` |
| | `NEXT_PUBLIC_DEMO_MODE` (`true` = sem backend, cupom e pedido simulados) | `false` |

## API

| Método | Rota | Função |
|---|---|---|
| GET | `/api/loja` | Regras da loja (frete grátis, frete fixo, cupom promocional, limite por item) |
| GET | `/api/produtos` | Catálogo com estoque por tamanho |
| GET | `/api/produtos/{id}` | Uma peça |
| POST | `/api/cupons/validar` | Valida um cupom: `{ "codigo": "URBAN10" }` |
| POST | `/api/pedidos` | Fecha o pedido: valida, baixa o estoque e grava (retorna `201`) |

<details>
<summary>Exemplo de pedido e de erro</summary>

`POST /api/pedidos`

```json
{
  "nomeCliente": "Lucas Andrade",
  "email": "lucas@exemplo.com",
  "telefone": "(19) 99999-8888",
  "cep": "13000-000",
  "endereco": "Rua Exemplo, 120",
  "bairro": "Centro",
  "cidade": "Campinas / SP",
  "pagamento": "PIX",
  "cupom": "URBAN10",
  "itens": [{ "produtoId": 1, "tamanho": "M", "quantidade": 2 }]
}
```

Resposta (`201`): 2 × R$ 89,90 = R$ 179,80, menos R$ 17,98 do cupom, mais R$ 19,90 de frete.

```json
{
  "codigo": "URB-2026-04817",
  "subtotal": 179.80,
  "desconto": 17.98,
  "frete": 19.90,
  "total": 181.72,
  "status": "RECEBIDO"
}
```

(A resposta real também traz `nomeCliente`, `pagamento`, `cupom`, `criadoEm` e a lista `itens`.)

Erros seguem sempre o formato `{ "mensagem": "...", "campos": { ... } }`:

| Status | Quando | Exemplo |
|---|---|---|
| `400` | Dados inválidos | `{ "mensagem": "Revise os campos destacados.", "campos": { "email": "Informe um e-mail válido." } }` |
| `404` | Produto inexistente | `{ "mensagem": "Produto 99 não encontrado.", "campos": {} }` |
| `409` | Regra da loja (estoque, tamanho, cupom) | `{ "mensagem": "Só restam 1 un. de Oversized Core (M).", "campos": {} }` |

</details>

## Decisões técnicas

- **Tabelas criadas pelo `schema.sql`**, com `ddl-auto=none`. O Hibernate tem limitações para alterar tabelas no SQLite, então o script com `CREATE TABLE IF NOT EXISTS` deixa o banco previsível.
- **Datas salvas como texto ISO** (`2026-11-24T10:30:00`), com um `AttributeConverter`. O SQLite não tem tipo de data, e texto no formato ISO pode ser ordenado e comparado diretamente.
- **Uma conexão no pool** (`maximum-pool-size=1`). O SQLite aceita um escritor por vez, e isso evita o erro `database is locked`.
- **Estoque por tamanho e pedido transacional.** `PedidoService` junta linhas repetidas (mesmo produto e tamanho), confere o estoque de cada uma, baixa as unidades e grava o pedido numa transação só. Qualquer falha desfaz tudo.
- **O servidor é a fonte da verdade.** O navegador envia apenas ids, tamanhos e quantidades; preço, cupom e frete são recalculados na API. As regras ficam em `RegrasLoja` e no `application.properties`, e o site as lê de `GET /api/loja` em vez de repeti-las.
- **Pedido guarda uma "foto" da compra:** `item_pedido` salva nome e preço no momento do pedido, então mudar o produto depois não altera pedidos antigos.
- **Renderização no servidor sem cache** (`force-dynamic`): preço e estoque aparecem atualizados a cada acesso. Depois de uma compra, o checkout chama `router.refresh()` para o catálogo mostrar o novo estoque, e a sacola se ajusta sozinha se algum item deixou de estar disponível.
- **Animações dirigidas por variáveis CSS:** no parallax, o JavaScript só grava a rolagem em `--y` e cada camada multiplica esse valor por um fator no CSS. No carrossel de logos, o trilho tem 4 cópias da lista e anda exatamente uma cópia (`-25%`) por ciclo, então a volta ao início é invisível.
- **Spray sem aleatoriedade na renderização:** as posições "aleatórias" de cada letra vêm de uma função determinística. Com `Math.random`, o servidor e o navegador sorteariam valores diferentes e o React acusaria erro de hidratação.
- **Tema por variáveis CSS:** o `<html>` recebe `data-tema="light|dark"`. Um script no `layout.tsx` roda antes da página aparecer (sem "piscar"), e no modo automático o site acompanha o sistema em tempo real.
- **Sem painel de administrador.** Os produtos vêm do `DadosIniciais` e os pedidos ficam na tabela `pedido`. Um painel não era necessário para o que o projeto demonstra.

## Estrutura de pastas

```text
urban-store/
├── docs/img/                          capturas de tela do README
├── backend/                           API Spring Boot
│   ├── pom.xml
│   ├── data/                          banco SQLite (criado ao rodar, fora do Git)
│   └── src/
│       ├── main/
│       │   ├── java/br/com/urbanstore/loja/
│       │   │   ├── config/            regras da loja, CORS e dados iniciais
│       │   │   ├── controller/        rotas da loja
│       │   │   ├── dto/               records de entrada e saída
│       │   │   ├── exception/         erros e respostas padronizadas
│       │   │   ├── model/             entidades JPA e conversor de data
│       │   │   ├── repository/        Spring Data JPA
│       │   │   └── service/           produtos e fechamento do pedido
│       │   └── resources/
│       │       ├── application.properties
│       │       └── schema.sql         criação das tabelas
│       └── test/java/.../config/      testes das regras de frete e cupom
└── frontend/                          Next.js
    ├── app/
    │   ├── page.tsx                   página única (busca os dados no servidor)
    │   ├── layout.tsx                 fontes e script do tema
    │   └── globals.css                tema, layout e animações
    ├── components/
    │   ├── HeroParallax.tsx           topo com parallax em camadas
    │   ├── LetterSpray.tsx            letras "pintadas" com efeito de spray
    │   ├── Categorias.tsx             "Navegue por estilo"
    │   ├── CarrosselMarcas.tsx        carrossel infinito de logos
    │   ├── Catalogo.tsx               busca, filtros e grade de produtos
    │   ├── CardProduto.tsx            card do catálogo
    │   ├── AbaVendas.tsx              aba de vendas da peça
    │   ├── Lookbook.tsx               carrossel de looks com autoplay
    │   ├── Sacola.tsx                 sacola lateral e cupom
    │   ├── Checkout.tsx               fechamento do pedido
    │   ├── Preco.tsx                  preço "de/por"
    │   ├── ResumoTotais.tsx           subtotal, cupom, frete e economia
    │   ├── SeletorTema.tsx            claro, escuro e automático
    │   ├── LojaProvider.tsx           estado da sacola, filtros e janelas
    │   ├── Painel.tsx                 base das janelas (foco, Esc, fundo)
    │   ├── Cabecalho.tsx              barra promocional e menu
    │   ├── Secoes.tsx                 newsletter e rodapé
    │   └── Aviso.tsx                  mensagem rápida na tela
    ├── lib/                           cliente da API, tipos, cálculo da sacola, looks, catálogo de exemplo e modo demo
    └── public/                        ícone do site
```

## Limitações conhecidas

- **API aberta:** não há login, limite de requisições nem consulta de pedidos. É uma demonstração, não um serviço para dados reais.
- **Pagamento simulado:** o método escolhido é só registrado no pedido.
- **Valores em `NUMERIC` no SQLite:** o SQLite guarda esse tipo como número de ponto flutuante quando necessário. Para a demonstração basta, pois os preços têm 2 casas e o servidor arredonda cada conta; num sistema real, o ideal é guardar centavos como inteiros.
- **Looks definidos no frontend** (`lib/looks.ts`), por id de produto. Um look só aparece se todas as suas peças existirem no catálogo.
- **Sacola no navegador:** cada navegador tem a sua. A newsletter também é demonstrativa e não grava o e-mail.
- **Imagens externas:** as fotos dos produtos são links do Unsplash. Sem internet, elas não carregam.

## Próximos passos

- [ ] Painel de administrador (produtos, estoque e pedidos) com Spring Security, senha criptografada (BCrypt) e JWT.
- [ ] Mover os looks para o banco de dados.
- [ ] Pagamento real (Pix e cartão) e e-mail de confirmação do pedido.
- [ ] Testes automatizados do fechamento do pedido e do estoque com JUnit e MockMvc, e testes de interface com Playwright.
- [ ] Página própria por produto (`/produto/[id]`) para melhorar SEO e o compartilhamento.
- [ ] Valores em centavos e migrações de banco com Flyway.
- [ ] Upload das imagens dos produtos.
- [ ] Deploy da API (Render ou Railway). O front já tem modo demonstração para a Vercel.

## Problemas comuns

- **"API desligada" no topo do site:** o backend não está rodando ou o `NEXT_PUBLIC_API_URL` no `.env.local` está errado. Depois de mudar o `.env.local`, reinicie o `npm run dev`.
- **Porta 8080 ocupada:** troque `server.port` no `application.properties` e atualize o `NEXT_PUBLIC_API_URL`.
- **Erro de CORS no navegador:** se o front não roda em `http://localhost:3000`, defina a variável `CORS_ORIGINS` com o endereço correto.
- **Catálogo desatualizado ou com dados antigos:** pare a API e apague `backend/data/urbanstore.db` para recriar o banco.

## Créditos

- Fotos dos produtos e do Lookbook: [Unsplash](https://unsplash.com).
- Fontes: [Google Fonts](https://fonts.google.com) (Archivo Black e Inter).
- Ícones: SVG desenhados no próprio projeto.
- Marcas do carrossel de logos: fictícias, criadas para a demonstração.

## Autor

**Aquiles Miranda Bonifácio**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Aquiles%20Miranda%20Bonifácio-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/aquilesmb)
