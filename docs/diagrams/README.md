# Diagrams

## Architecture

### harbor-orders architecture

![harbor-orders architecture](architecture/architecture.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.dZLBjpswEIbvfoo5JlKjqFcOPXRVtZVSLSHcLB8GezZYIOzahhWq-u6VgRgatKfBM9_MP_YPOlnrQDL0jljQoSWo0VXGnYxT5DzgFmB3Z3oLaO1BtqZXR_4EWyuYJzdoSRAjucMcjvxHWeZLToDuIpvQuT2hr_F4m2s7dsBWKwzadIl_qUk2pg-b2q5NdwN1wbgxdf18ZD5Scto3iS60bz4EyZp1GZQ1qekKBVnjdZTYtVhcFym1oncM5HIcX1pNXdjhv3vqad0Fq0qHa8ztSBnlDwoDVujpyAtS2k87rc6oagPkxoe7I78oJ-iOgd5xPOgukOsobPaEHMcVrJxpNj7Py_26CsbmVPYVTqcvUGbLT8Lz11sJ5_n0Cb5_S4dzppWAP2DRBS1b8hkE1xP8ZXM9TVp9Br58k2BrNoHJdeA-GNn8BxUTdMmiz8DRe_JePEtFb4F7HAjO8KY7lYhHu8URuKzR3SnVLlOtyCbfgNu-arWvBYvT0ujJKuBTOKHXip4AVQG_XS-CWRyT3OLL4xmHz-dZ2ws2qaXu2RfgFJ_Ai38&type=architecture&theme=light)
- [Source file](architecture/architecture.animark)

<details>
<summary>Animark source</summary>

```animark
architecture
title harbor-orders architecture

group app(cloud)[harbor-orders app]
service server(server)[HTTP server] in app
service orders(server)[OrderService] in app
service validation(server)[Checkout validation] in app
service inventory(server)[InventoryService] in app
service risk(server)[RiskService] in app
service repo(server)[CachedOrderRepository] in app
service pay(server)[TidewaterPayClient] in app
service queue(server)[RabbitQueue] in app
service cache(database)[RedisCache]
service db(database)[PostgresClient]
service gateway(internet)[Tidewater Pay]
service broker(server)[RabbitMQ]

server:B --> T:orders [POST /orders, GET /orders/:id] { particles: true }
orders:B --> T:validation [validate]
validation:B --> T:inventory [stock]
validation:R --> L:risk [assess]
orders:B --> T:repo [save / find]
orders:R --> L:pay [charge]
orders:L --> R:queue [publish]
repo:B --> T:cache [cache-aside]
repo:B --> T:db [SQL]
pay:R --> L:gateway [POST /v1/charges]
queue:B --> T:broker [events]
```

</details>

## C4

### harbor-orders containers

![harbor-orders containers](c4/c4-overview.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.lZJNb5wwEIbv_hWjnIu2aXPigFTl0kOjsIE_MNjTxSqx6XggRSv-e4X52t1KVXLCZvw-8_XqByVWGoIaufKceDbEAbR3gtYRB6Va4uAd6C6IfyWGFB7X4xkaHIhT-AyjqnznDPKwoODuCnkHZwUAOxkCcR9x38syX28b8f4TCOk6BecNpbVIC-MNYKk1hefpUBD3VtNO-LISyqGlQrNt5R8EU-unhlDXZCLmhVofrHgedtLXd5B-d9QRpPCCVWXlGG8fArQ4QAqlNfSGQpzj8NhYcvIeikHBCgOBnhqZqiBjQ-xqlz-s8hi8VZoKUsh9kBNTuM28SZcHxfEHjGpUYQhCr3BCobfr8iHH4UpPf4TYYZOCcEewaSv2v6IL5sE9Hf-vUpsNk2x30OKE81JlNNSolnCS7U5pG9QU9wwHOJHEo1rCSbb6IWBPcICf1pmL4LwhXSOf6OL3uvm2qxobahUZSbbtIn4TDNbQFovTnqa4ljxPdMqQZBfzzJ-LEg79_WHOet1iAaOakyfZPkfqycn-8NvTMYfxLw&type=c4&theme=light)
- [Source file](c4/c4-overview.animark)

<details>
<summary>Animark source</summary>

```animark
c4
title harbor-orders containers

person customer : Customer { layer: 0 }
boundary harbor "harbor-orders" {
    container server : HTTP server { layer: 1, tech: node:http }
    container orders : OrderService { layer: 2, tech: TypeScript }
    container repo : CachedOrderRepository { layer: 3, tech: TypeScript }
    container queue : RabbitQueue { layer: 3, tech: TypeScript }
    container pay : TidewaterPayClient { layer: 3, tech: TypeScript }
    database cache : RedisCache { layer: 4, tech: Redis }
    database db : PostgresClient { layer: 4, tech: PostgreSQL }
}
system gateway : Tidewater Pay { layer: 4, external: true }
system broker : RabbitMQ { layer: 4, external: true }

customer -> server : orders { tech: HTTP }
server -> orders : placeOrder / getOrder
orders -> repo : save / find
orders -> pay : charge
orders -> queue : publish
repo -> cache : cache-aside
repo -> db : SQL { tech: SQL }
pay -> gateway : POST /v1/charges { tech: HTTPS }
queue -> broker : events { tech: AMQP }
```

</details>

## Deployment

### harbor-orders deployment

![harbor-orders deployment](deployment/deployment.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.fZFNTwIxEIbv_RVz1MMmGhIlPZCswoGoCYKeTT9GaPajZdoFCeG_m-4XrCTepvN05p15R6PL7aHAMrBgQo6wESQtJZY0kgd9xqy0GkHjDjhM6zTsLWXfud3DEfxGOOSgDKkc4dR8NuWa0HvgMG-jQffmk98p4LBC2hn1Rz4RzjAm7Q9k49jlpZJIJQb0cGQAAHUD4Uw_Upz0ugfcjIDQ5UYJf3su9KgIQy1eB8M6LdmpEVe2cNZjFLEqQ4LnNnExhGqmiAP3uWgPEvA2OAMtgYOzPkRT-P3DZRu1iUKE2nj-eAbbCqsaCClNKLZ8lBSiFGusb3NiLB4mmbRmZJVEFXIQzuUH1p0hmbRmO0sBxncsvvqaIGiNYdGgCBtTej5NP9KndDX7-ly-Mlbvm0yaVQaoI90qy9l0vhqQbpf07X1Rg9ao_9GV0i8&type=deployment&theme=light)
- [Source file](deployment/deployment.animark)

<details>
<summary>Animark source</summary>

```animark
deployment
title harbor-orders deployment

node dev : Deploy workflow { shape: circle }
node ingress : Ingress harbor-orders
node svc : Service harbor-orders-api

box k8s : Kubernetes {
    node api : Deployment harbor-orders-api (3 replicas)
    node secret : Secret harbor-orders-db
}

box compose : Docker Compose {
    node capi : api
    node worker : worker
    node db : postgres:16
    node cache : redis:7
    node queue : rabbitmq:3-management
}

dev -> api : kubectl apply
ingress -> svc : port 80
svc -> api : targetPort 8080
secret -> api : DATABASE_URL

capi -> db : DATABASE_URL
capi -> cache : REDIS_URL
capi -> queue : AMQP_URL
worker -> queue : AMQP_URL
worker -> db : DATABASE_URL
```

</details>

## Sequence

### POST /orders call chain

![POST /orders call chain](sequence/call-chain.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.fVPBbtswDL3rK3i0gWTZgp18CFCkARqgWLw0aLFTwchsI0S1XInykL8vLMux4kNPJvmeH8ln2tGnp1qSYMWaoNw9HWBhbEXWgUStQZ5Q1UKgZGNhrRXVDEUMYvWJbEsWCng4HEpwIYvQrlcq-qAjKkkRe0atKmRlaiig7RNan0iejR-kt3VLNRt7gWKMb2X2yp2hCI8JQI0ZOnexU93LESzx8kE1d6MdVEX_kcmWeLnZ668nT500Ho-KQyZEtGC-GtdOTROxOl-NuzcaJYUsU3XjORcRmq--NyELmjOQ3rH5IJuLhD5f3biDLSqNR01ZY03lJW-rXIyEaSvHRp4nctFJdI6cy4amMwhT5CLAU527x8fdCyxgv3nebrrgfvPn30T3asRY3pPzmhMf0lUshRsaF5nBp8eaFV9S65JPKE9o36m3q6OzYdTrDszFlZZOEouQYdNY01KVCsfDcdhGyRQcjqLxR63cqSf8aFBVsIAhCeKvb6j0rfL1ZEIpuZXrj7X8-QvKu-09LOD3cvkF&type=sequence&theme=light)
- [Source file](sequence/call-chain.animark)

<details>
<summary>Animark source</summary>

```animark
sequence
title POST /orders call chain

actor Client : Client
actor Server : HTTP server
actor Orders : OrderService
actor Validation : validateCheckout
actor Inventory : InventoryService
actor Risk : RiskService
actor Repo : OrderRepository
actor Payments : TidewaterPayClient
actor Queue : RabbitQueue

Client -> Server : POST /orders
Server -> Orders : placeOrder(input)
Orders -> Validation : validateCheckout(order, customer)
Validation -> Inventory : available(productId)
Inventory -> Validation : stock
Validation -> Risk : assess(customer, order)
Risk -> Validation : ALLOW / REVIEW / DENY
Validation -> Orders : ValidationResult
Orders -> Inventory : reserve(productId, quantity)
Orders -> Payments : charge(orderId, totalCents)
Payments -> Orders : Payment (approved)
Orders -> Repo : save(order)
Orders -> Queue : publish(order.paid / order.payment_failed)
Orders -> Server : Order
Server -> Client : 201 PAID / 422
```

</details>

## Flowchart

### placeOrder control flow

![placeOrder control flow](flowchart/control-flow.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.jZJBb9swDIXv-hU8tkDs3n3wUNTqkLWLAztr0ZPB2syiVZE8SXFgDPvvgy0rcTAE6E2kv2fw8XEr9bHeoXHMCScJWok15aYhA7VWzmgJW6mPjCndEFiHxkEyp_6A3WFLCbRCSvjrOdq3rocE9IDEUiiyvvflzDcC91o1QWKdrj8gAVQ9DIL49wGVE66HFLBDIfFd0nW5EXZQF8J-lGQ6UVOM1pK11xX0i2pHDSSDLXewUPBv_GHDswVY7GgB7eFdCrubXAQ-qC2ZjiA5vUYDi_O_Sl688MzTw4Z_DvAa-z0p9xUdHbGPfd8z2LZGd-M8rafi0Lpuu0UxM7C-X14ZfuC8YotCft70NEnlVf4PjVbetzsY5bn_roD5S4lSHzvzBxGl863z7-vNW5UXGS_O38MZKM3881KT_9hU-WNVbvKHpxngw1eaja9LScZXb3BTLMunKuOrJc9u4Q4K_rLkr3Cz4jwrK1_dztQh3Pvn5_yVhTpKpyTZFGiUnmJjp_yiNMTSk71on3Y_TBomjNJxo2zUhGIip_If&type=flowchart&theme=light)
- [Source file](flowchart/control-flow.animark)

<details>
<summary>Animark source</summary>

```animark
flowchart
title placeOrder control flow

node start : placeOrder { shape: pill }
node empty : order.lines empty? { shape: diamond }
node stock : any line.quantity > available? { shape: diamond }
node risk : RiskService.assess { shape: diamond }
node rejected : status REJECTED, save, publish order.rejected
node reserve : reserve stock, status RESERVED
node charge : PaymentGateway.charge
node approved : payment.approved? { shape: diamond }
node paid : status PAID, save, publish order.paid
node failed : status REJECTED, save, publish order.payment_failed
node done : return order { shape: pill }

start -> empty
empty -> rejected : EMPTY_ORDER
empty -> stock : no
stock -> rejected : OUT_OF_STOCK
stock -> risk : no
risk -> rejected : DENY (RISK_DENIED) / REVIEW (NEEDS_REVIEW)
risk -> reserve : ALLOW
reserve -> charge
charge -> approved
approved -> paid : yes
approved -> failed : no
rejected -> done
paid -> done
failed -> done
```

</details>

## ER

### harbor-orders data model

![harbor-orders data model](er/data-model.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.lZJRasMwDIbffQpdoBfI2ygMxgYr9ABFscVqaluZrBRKu7uPuKnTdl3Yniz_svVJv01i1Gsg2KK0LAsWR5LBoSJEdhSMSewIln1WjiTQTOHRAABkFZ8-wDtYvV4LFNGHIvikID7v1paFiuJQSX0ksEKo5J7UfJ057wMfmnGdJ9ixkRcHzzeJrKh9_gvpzSe60Eo8Tyzu_MB1wq63OunDwJ89JvV6qEKfvC4pab40sDpfg6ZG8_C866-3CSPV4p14SzfV18p2B824zld-OADu0QdswwQRyiR7cnUAPERKZYAx-pd7BRK5T6Mtg9YyB8IE2HXCA-rXNzT1G55OiwUf68_pAlrK5ry9zo1vbTkp-pTNxfUHZ0qn5DZ4d-pUbd3iHWIyo0PvNu3hGw&type=er&theme=light)
- [Source file](er/data-model.animark)

<details>
<summary>Animark source</summary>

```animark
er
title harbor-orders data model

node Customer : Customer {
    string id PK
    string email
    int riskScore
    datetime createdAt
}
node Order : Order {
    string id PK
    string customerId FK
    string status
    datetime createdAt
}
node OrderLine : OrderLine {
    string id PK
    string orderId FK
    string productId FK
    int quantity
    int unitCents
}
node Product : Product {
    string id PK
    string sku
    string name
    int priceCents
}
node Stock : Stock {
    string id PK
    string productId FK
    int available
    int reserved
}
node Payment : Payment {
    string id PK
    string orderId FK
    int amountCents
    boolean approved
    datetime createdAt
}

Customer ||--o{ Order : places
Order ||--o{ OrderLine : contains
Product ||--o{ OrderLine : ordered_as
Product ||--o| Stock : has
Order ||--o{ Payment : paid_by
```

</details>

## Class

### harbor-orders core classes

![harbor-orders core classes](class/core-classes.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.bVPLbtswELzzK3iU28gfoEOA2i0KAwmaxr0FOazIrb0oRark0qnQ9N8LSyKjR27SDndnODtUBkIQTGxQnsHXzpfOa_RBKudRqiuMQYj-Q367Qo_YukDsfCf_Ciml_PiTrN51B12Q3lTDoQEIcMGCGJtNJS-O9FA1FHjX7WNg16Av1PhxyM1Pz-LfyPgAXYOWvwLjC2RCdQZ_wqJXetA3EhoXLe_RcthUqSfPuMcQ4ITfI0ZME9pYGwrngl1L6ka20BkHOslMnTsI-MUycWYmXcnAnuxpVOIRGPUnruRnYByKsdXrIruozsWSIbmQ5mMDZOYUnsKv43UblbSxqdHn5t6s7Em2cd4eGDiG0dlj_5PWYDHV78ji03MSymB6LzPhUPdgAzE5W1j8w8ub5DnZYu90VLzU8ztC7-h8eLTE73GutSySkdjGLMy5JrmYz4W29e6CupK1cwbBzq9xRH8h9XYTAwp7oCDbRp6H_IQ8Ym_pz-sFdUa9eDYj9oM0vgCjf4Bub-ia2AF4hLom7uMqRA5IWb7eTgIphuUvq8mVZf1dIXK7fb1dPmqx1jWcmz9FMVE54NNnNqr7UJaTXFSyj5yYWVyWawWrAwvqFb6mTuh2O47_Dw&type=class&theme=light)
- [Source file](class/core-classes.animark)

<details>
<summary>Animark source</summary>

```animark
class
title harbor-orders core classes

class OrderRepository {
    +findById(id): Order
    +save(item): void
    +listByCustomer(customerId): Order[]
}
class PaymentGateway {
    +charge(orderId, amountCents): Payment
}
class MessageQueue {
    +publish(topic, payload): void
}
class BaseEntity {
    +id: string
    +createdAt: Date
    +updatedAt: Date
    +touch(): void
}
class Customer {
    +email: string
    +riskScore: number
}
class Order {
    +customerId: string
    +status: OrderStatus
    +lines: OrderLine[]
    +totalCents: number
    +transition(next): void
}
class OrderLine {
    +productId: string
    +quantity: number
    +unitCents: number
    +totalCents: number
}
class Payment {
    +orderId: string
    +amountCents: number
    +approved: boolean
}
class OrderService {
    +placeOrder(input): Order
    +getOrder(id): Order
}
class CachedOrderRepository
class TidewaterPayClient
class RabbitQueue

Customer --|> BaseEntity
Order --|> BaseEntity
Payment --|> BaseEntity
CachedOrderRepository ..|> OrderRepository
TidewaterPayClient ..|> PaymentGateway
RabbitQueue ..|> MessageQueue
Order *-- OrderLine : lines
OrderService --> OrderRepository
OrderService --> PaymentGateway
OrderService --> MessageQueue
OrderService ..> Order
```

</details>

## Trace Waterfall

### POST /orders trace (illustrative durations, not measured)

![POST /orders trace (illustrative durations, not measured)](tracing/execution-trace.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.fVK7TgMxEOzzFVv6pEiQQASkTUUFBERjXbHxrXJWHPvkXR-KEP-ObAcI4tGddjyzszMnEY3124lYcQT3d49PcBZiR5FBIhoCZZ1LLBHFjgRdyh_B8xR8ENgTcorUNZP6-HJ-vucJD-ghhiCKKY4UG32q24I-3_O0vm3hFUyKkbwsQWIieKv0waEhdZcZjxRHa6jRZVZGLehF0ZgVjQGrQN5Z6SM626GQMj2ZXUjyXAc2-EZ_gKsj1oKeVUvf1Mq6KscSzE7d-pG8hHj4dIQjWocbR1liniWuTxU-Fh0TsbxTa8u7LzozcQ7koqxf_MOlEuUvFo5ITqREMvvrBtNj3JJ6sh29oFC8x8PKWfLS6Aq1oK-Kj_n1T43cU7RiDbpa1BQEt0u4Pf07jt0xjqRWaHrqSltrGgLb7LrRGcsHV7MXiz_MDmnjLPdqjZuNlYdEKfdfh5l-U29d_OaT5eBoCR1yTx28vQM&type=tracing&theme=light)
- [Source file](tracing/execution-trace.animark)

<details>
<summary>Animark source</summary>

```animark
tracing
title POST /orders trace (illustrative durations, not measured)
trace 420ms
span root(server)[POST /orders] [0ms, 420ms] { current: true }
span place(OrderService)[placeOrder] [5ms, 410ms] parent: root
span validate(checkoutValidation)[validateCheckout] [10ms, 40ms] parent: place
span stock(InventoryService)[available] [12ms, 8ms] parent: validate
span risk(RiskService)[assess] [30ms, 5ms] parent: validate
span reserve(InventoryService)[reserve] [55ms, 10ms] parent: place
span charge(TidewaterPayClient)[charge] [70ms, 280ms] parent: place { critical: true, tag: Illustrative }
span save(CachedOrderRepository)[save] [355ms, 35ms] parent: place
span publish(RabbitQueue)[publish] [395ms, 15ms] parent: place { style: dashed }
```

</details>

## Git Graph

### animark-demo branches

![animark-demo branches](gitgraph/git-branches.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.fZLPjtMwEIfvfYpRuJJdUidNyg3EgQsSEvsCE3ucmPofY2dXvD2qU4m6Qlzt33z-ZsaLyQtjXA_ZZEuA3jjkS6vIBZgZvVwpHQ4yOGcyGPURGiE7VKcRPikFJaYMLozuPbwFvmgb3gC9Amsk-UTNYaeU6DMq1UqUKx3kSvIStgwOja_4qKfzTAifNxdhMXnd5hZlNsFDDvDaPXVPXfO3_pF7R5KTGIlUMUUo92A8aA4-Q9CQV4LAihgUZpzxauuIFypSO-M8TeqoB_h2d-5zeHi2eejnvueELlpqMcZKjqQQZ9XDD4laB6tgRZ4Dt0UoAcbYVPmjGoZu6EszxmvGlHmTeWMCVBgzcaoLzignOWIpSMSvRlKCaLcEX19evpcj4rpk1L04dXRbbbThtyN_bSkTG7R1mEgIOYgSjhx-kswwo7zYsNTBHqnHXsOXILfCu859n8qtzWp2-wYeRreT5hMdxaxuy4ibtcD0a6OU4d2x_mnGxcC53Qmp9lFaz9MuvsduNuk_KjVvB536mdT44Z86ovkD&type=gitgraph&theme=light)
- [Source file](gitgraph/git-branches.animark)

<details>
<summary>Animark source</summary>

```animark
gitgraph
title animark-demo branches

commit id: "3c1ad67 Add demo diagram, workflow and license"
branch demo/add-cache
checkout main
commit id: "af89bea Bump github-action to v1.1.1"
checkout demo/add-cache
commit id: "c837eed Add a cache in front of the order database"
merge main id: "988d2f5 Merge main into demo/add-cache"
checkout main
branch demo/sample-app
commit id: "ec339d4 Scaffold harbor-orders app"
commit id: "2d55154 Add infrastructure adapters"
commit id: "9ac8c7a Add services plus HTTP server"
commit id: "7f4361e Add deployment material"
commit id: "ee33c53 Add project backlog"
commit id: "4ae4a4f Document the sample app"
checkout main
merge demo/sample-app id: "b6e23bd Merge pull request #2"
branch demo/import-samples
commit id: "4dffb83 Add import samples"
checkout main
merge demo/import-samples id: "64bed70 Merge pull request #3"
```

</details>

## Gantt

### harbor-orders backlog (T8 and T9 undated: order and durations illustrative)

![harbor-orders backlog (T8 and T9 undated: order and durations illustrative)](gantt/roadmap.svg)

- [Open in Studio](https://www.animark.org/studio?dsl=z.bZLLbtswEEX3_oq7TAAJEOWHbO-KZBO0QIXAP0CLY4kwRark0K5R9N8LMkKURVd8YM7FmSF7aZlXrNkQBunPzpfOa_RBKudRqiuMQYj-Q367Qo_YukDsfCf_Ciml_PiTrN51B12Q3lTDoQEIcMGCGJtNJS-O9FA1FHjX7WNg16Av1PhxyM1Pz-LfyPgAXYOWvwLjC2RCdQZ_wqJXetA3EhoXLe_RcthUqSfPuMcQ4ITfI0ZME9pYGwrngl1L6ka20BkHOslMnTsI-MUycWYmXcnAnuxpVOIRGPUnruRnYByKsdXrIruozsWSIbmQ5mMDZOYUnsKv43UblbSxqdHn5t6s7Em2cd4eGDiG0dlj_5PWYDHV78ji03MSymB6LzPhUPdgAzE5W1j8w8ub5DnZYu90VLzU8ztC7-h8eLTE73GutSySkdjGLMy5JrmYz4W29e6CupK1cwbBzq9xRH8h9XYTAwp7oCDbRp6H_IQ8Ym_pz-sFdUa9eDYj9oM0vgCjf4Bub-ia2AF4hLom7uMqRA5IWb7eTgIphuUvq8mVZf1dIXK7fb1dPmqx1jWcmz9FMVE54NNnNqr7UJaTXFSyj5yYWVyWawWrAwvqFb6mTuh2O47_Dw&type=gantt&theme=light)
- [Source file](gantt/roadmap.animark)

<details>
<summary>Animark source</summary>

```animark
gantt
title harbor-orders backlog (T8 and T9 undated: order and durations illustrative)

box done : Done {
    t1 : T1 Domain model and ports, 2026-11-02, 5d
    t2 : T2 Postgres schema and Prisma setup, 2026-11-09, 5d
    t3 : T3 Cache-aside order repository, 2026-11-16, 5d
    t4 : T4 Payment gateway client, 2026-11-23, 5d
}
box progress : In progress {
    t5 : T5 Checkout validation rules, 2026-12-01, 11d
    t6 : T6 Order events to the queue, 2026-12-07, 12d
}
box planned : Planned {
    t7 : T7 Kubernetes manifests and deploy workflow, 2026-12-14, 10d
    t8 : T8 Refund flow (undated), after t7, 5d
    t9 : T9 Rate limiting on the public API (undated), after t8, 5d
    t10 : T10 Load test and tuning, 2027-01-11, 12d
}
```

</details>
