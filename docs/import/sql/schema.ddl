-- Harbor orders schema, PostgreSQL DDL (fictional). Use it to test "Collapse junction tables".
CREATE TABLE customers (
    id          uuid PRIMARY KEY,
    email       varchar(255) NOT NULL UNIQUE,
    risk_score  integer NOT NULL DEFAULT 0,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE products (
    id           uuid PRIMARY KEY,
    sku          varchar(64) NOT NULL UNIQUE,
    name         varchar(255) NOT NULL,
    price_cents  integer NOT NULL
);

CREATE TABLE categories (
    id    uuid PRIMARY KEY,
    name  varchar(120) NOT NULL UNIQUE
);

-- Pure junction table: two foreign keys that form the primary key, nothing else.
CREATE TABLE product_categories (
    product_id   uuid NOT NULL REFERENCES products (id),
    category_id  uuid NOT NULL REFERENCES categories (id),
    PRIMARY KEY (product_id, category_id)
);

CREATE TABLE stock (
    id          uuid PRIMARY KEY,
    product_id  uuid NOT NULL UNIQUE REFERENCES products (id),
    available   integer NOT NULL,
    reserved    integer NOT NULL DEFAULT 0
);

CREATE TABLE orders (
    id           uuid PRIMARY KEY,
    customer_id  uuid NOT NULL,
    status       varchar(20) NOT NULL DEFAULT 'PENDING',
    created_at   timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers (id)
);

CREATE TABLE order_lines (
    id          uuid PRIMARY KEY,
    order_id    uuid NOT NULL REFERENCES orders (id),
    product_id  uuid NOT NULL REFERENCES products (id),
    quantity    integer NOT NULL,
    unit_cents  integer NOT NULL
);

CREATE TABLE payments (
    id            uuid PRIMARY KEY,
    order_id      uuid NOT NULL REFERENCES orders (id),
    amount_cents  integer NOT NULL,
    approved      boolean NOT NULL DEFAULT false,
    created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_customer ON orders (customer_id);
