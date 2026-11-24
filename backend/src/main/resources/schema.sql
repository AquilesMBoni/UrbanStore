-- Estrutura do banco SQLite da Urban Store.
-- "IF NOT EXISTS" faz com que os dados sejam mantidos entre reinicializações.

CREATE TABLE IF NOT EXISTS produto (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nome            TEXT    NOT NULL,
    categoria       TEXT    NOT NULL,
    descricao       TEXT,
    material        TEXT,
    preco           NUMERIC NOT NULL,
    preco_original  NUMERIC,
    imagem_url      TEXT    NOT NULL,
    novo            INTEGER NOT NULL DEFAULT 0,
    mais_vendido    INTEGER NOT NULL DEFAULT 0,
    palavras_chave  TEXT,
    ativo           INTEGER NOT NULL DEFAULT 1,
    ordem           INTEGER NOT NULL DEFAULT 0
);

-- Estoque por tamanho: é ele que impede vender uma peça que acabou.
CREATE TABLE IF NOT EXISTS produto_tamanho (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    produto_id  INTEGER NOT NULL REFERENCES produto(id) ON DELETE CASCADE,
    rotulo      TEXT    NOT NULL,
    estoque     INTEGER NOT NULL DEFAULT 0,
    ordem       INTEGER NOT NULL DEFAULT 0,
    UNIQUE (produto_id, rotulo)
);

CREATE TABLE IF NOT EXISTS pedido (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo        TEXT    NOT NULL UNIQUE,
    nome_cliente  TEXT    NOT NULL,
    email         TEXT    NOT NULL,
    telefone      TEXT    NOT NULL,
    cep           TEXT    NOT NULL,
    endereco      TEXT    NOT NULL,
    bairro        TEXT    NOT NULL,
    cidade        TEXT    NOT NULL,
    pagamento     TEXT    NOT NULL,
    cupom         TEXT,
    subtotal      NUMERIC NOT NULL,
    desconto      NUMERIC NOT NULL,
    frete         NUMERIC NOT NULL,
    total         NUMERIC NOT NULL,
    status        TEXT    NOT NULL,
    criado_em     TEXT    NOT NULL
);

-- Guarda nome e preço no momento da compra: mudar o produto depois não altera pedidos antigos.
CREATE TABLE IF NOT EXISTS item_pedido (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id       INTEGER NOT NULL REFERENCES pedido(id) ON DELETE CASCADE,
    produto_id      INTEGER,
    nome_produto    TEXT    NOT NULL,
    tamanho         TEXT    NOT NULL,
    quantidade      INTEGER NOT NULL,
    preco_unitario  NUMERIC NOT NULL
);
