---
draft: false
title: "EasyCryptoBuy: auditoría de seguridad y verificación real de los pagos"
description: "Revisé a fondo la seguridad de EasyCryptoBuy y aparecieron dos fallos críticos: un pedido podía quedar pagado sin pagar su importe. Así los corregí, junto con los permisos, el registro de wallets, el rate limiting y el stock, y con 54 tests que lo comprueban."
pubDate: "2026-12-14"
heroImage: "/images/blog/blog.easycryptobuy_v3.webp"
category: "Desarrollo Web"
tags: [Seguridad, Blockchain, Web3, Django, Smart Contracts, Testing, React]
jsonLd:
  "@context": "https://schema.org"
  "@graph": [
    {
      "@type": "BlogPosting",
      "headline": "EasyCryptoBuy: auditoría de seguridad y verificación real de los pagos",
      "description": "Dos fallos críticos permitían marcar un pedido como pagado sin pagar su importe. Cómo se corrigieron, junto con los permisos, el registro de wallets, el rate limiting y el stock.",
      "author": {
        "@type": "Person",
        "name": "Jaime TL"
      },
      "datePublished": "2026-12-14T00:00:00+01:00",
      "image": "https://jaterli.com/images/blog/blog.easycryptobuy_v3.webp",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://jaterli.com/blog/posts/2026/12/easycryptobuy-auditoria-de-seguridad-y-verificacion-real-de-los-pagos/"
      }
    }
  ]
---

## Introducción

**[EasyCryptoBuy](https://easycryptobuy.jaterli.com)** es una tienda online en la que se paga con criptomonedas (ETH, USDT, USDC y LINK) directamente desde la wallet. Conviene aclarar qué es y qué no es: la tienda es una **demo, minimalista a propósito**. Lo importante del proyecto no es construir un e-commerce, sino **la integración de los pagos con cripto y la seguridad que los rodea**, de forma que ese sistema pueda integrarse en otras tiendas o servir de base para escalar esta.

Si la seguridad es lo importante, tiene que aguantar una revisión seria. Así que hice una auditoría completa del backend, y el resultado no fue cómodo: **dos fallos críticos permitían que un pedido quedara pagado sin haber pagado su importe**. Este artículo cuenta qué falló, cómo lo corregí y qué más cambió por el camino.

---

## Los dos fallos críticos: pagos que no se comprobaban

El flujo de pago funciona así: el cliente registra el pedido en el backend, paga al smart contract indicando el número de pedido, y el contrato emite un evento `PaymentReceived`. Hasta aquí, bien. El problema estaba en **cómo se daba un pedido por pagado**.

### Fallo 1: no se comprobaba el importe

El listener confirmaba el pedido en cuanto llegaba un evento `PaymentReceived` con su número. **No comparaba el importe ni el token** con lo que costaba el pedido, y el contrato acepta cualquier cantidad mayor que cero. Pagar **1 wei** con tu número de pedido lo dejaba confirmado.

Y no lo comprobaba ninguna otra parte del backend. Al registrar el pedido, el total en dólares sí se calculaba en el servidor, pero **el importe en tokens lo enviaba el navegador y se guardaba tal cual**, sin consultar ningún precio. Al asociar el hash de la transacción, el endpoint incluso **sobrescribía el importe y el token del pedido** con lo que mandara el navegador.

### Fallo 2: valía cualquier transacción

El endpoint que asocia el hash de la transacción al pedido solo comprobaba que la transacción había salido bien y que la enviaba la wallet indicada. **No miraba si iba al contrato de pagos.** Y el listener, al arrancar, confirmaba cualquier pedido pendiente cuya transacción hubiera salido bien. Resultado: **enviarte 0 ETH a ti mismo y registrar ese hash dejaba el pedido pagado**.

### ¿Por qué no se notaba?

Porque en el uso normal todo cuadraba. El frontend calcula el importe correcto con el precio de CoinGecko, lo registra y paga exactamente esa cantidad, así que **todas las compras legítimas coincidían**. Y como el total en dólares lo calculaba el servidor, el panel de empresa mostraba unos ingresos que parecían correctos aunque lo cobrado en la blockchain fuera otra cosa.

El problema es dónde vivía esa comprobación: **en el navegador, que controla quien compra**. Nada impedía llamar al contrato directamente con 1 wei y tu número de pedido, o modificar la petición que se envía al backend. Es la lección de siempre, y en un sistema de pagos más que en ningún otro: **lo que valida el cliente no cuenta como validado**.

### La solución: una sola verificación, en el servidor

Creé un módulo, `payments/verification.py`, con una única comprobación. Un pedido solo se confirma si su transacción:

1. se ejecutó con éxito y **se envió al contrato de pagos**,
2. emitió un evento `PaymentReceived` **del contrato** con **el número de ese pedido**,
3. la envió **la wallet del pedido**,
4. pagó con **el token del pedido**,
5. pagó **al menos el importe registrado**.

```python
order_events = [
    e for e in events
    if _lower(e.get("address")) == contract and int(e["args"]["transactionId"]) == tx.id
]
if not order_events:
    return PaymentCheck(False, "La transacción no contiene un pago para este pedido")

minimum = required_units(tx.amount, tx.token)
for event in order_events:
    args = event["args"]
    if _lower(args["sender"]) != _lower(tx.wallet_address):
        continue
    if _lower(args["token"]) != token_address:
        continue
    if int(args["amount"]) < minimum:
        continue
    return PaymentCheck(True)
```

La clave no es solo la comprobación, sino que **es la única**: las tres vías que confirman pedidos (el endpoint, el listener de eventos y la revisión de pendientes) pasan por ella. Si existe un camino que confirma sin comprobar, la seguridad del resto no sirve de nada.

Y el importe ya no lo decide el navegador: al registrar el pedido, el backend calcula **con su propio precio** cuántos tokens cubren el total y rechaza importes inferiores (con un margen del 2 % por la caché de precios). Si no puede obtener el precio, **no crea el pedido**: ante la duda, falla cerrado.

---

## Permisos: cada cliente, solo lo suyo

El segundo bloque de problemas eran los permisos. Los endpoints de pagos comprobaban que hubiera sesión, pero **no que el pedido fuera de quien lo pedía**: cualquier cliente con sesión podía ver, borrar o modificar pedidos de otros cambiando un número en la URL (lo que se conoce como IDOR).

El caso más curioso era el de las facturas. La vista tenía `@permission_classes([IsAuthenticated])`, pero **le faltaba `@api_view`**. Sin él, Django REST Framework no interviene y el decorador de permisos no hace nada: **las facturas eran públicas**, accesibles por número sin iniciar sesión. Un error de una línea que no da ningún aviso.

Ahora la wallet sale siempre **de la sesión**, nunca de lo que envía el navegador, y cada consulta se filtra por ella:

```python
def _get_own_transaction(request, **lookup):
    """Transacción del usuario autenticado; DoesNotExist si no existe o es de otro."""
    wallet = _session_wallet(request)
    if not wallet:
        raise Transaction.DoesNotExist
    return Transaction.objects.get(wallet_address__iexact=wallet, **lookup)
```

Un detalle: si el pedido no existe o es de otro, la respuesta es la misma (404). Así no se revela qué pedidos existen.

---

## Registro de wallets, caducidad de firmas y rate limiting

- **Registro con firma.** Para iniciar sesión ya había que firmar un mensaje con la wallet, pero **registrarse no lo exigía**: cualquiera podía registrar la wallet de otra persona. Ahora el registro también requiere firma, con un nonce de un solo uso y un contexto (`register` o `login`), de modo que una firma de un tipo no sirve para el otro.
- **Firmas que nunca caducaban.** El frontend enviaba la hora con `Date.now()` (milisegundos) y el backend la comparaba con `time.time()` (segundos). La diferencia salía negativa y el mensaje **nunca caducaba**. Ahora caduca a los 2 minutos.
- **Rate limiting que era global.** El límite usaba `key='user'`, y todos los visitantes sin sesión compartían el mismo contador: con más de 5 inicios de sesión por minuto en total, el login se bloqueaba **para todos**. Ahora es por IP, y teniendo en cuenta el proxy inverso: se toma la IP de `X-Forwarded-For` según el número de proxies de confianza, para que un cliente no pueda saltarse el límite inventándose una IP.

---

## Stock: sin vender de más

La compra leía el stock, lo comprobaba y lo guardaba. Con dos compras simultáneas, ambas podían ver stock suficiente y **vender más unidades de las que había**. Ahora el descuento es una única actualización condicional en la base de datos:

```python
reserved = Product.objects.filter(
    id=product.id, stock_quantity__gte=quantity
).update(stock_quantity=F('stock_quantity') - quantity)
if not reserved:
    raise _InsufficientStock(product)
```

O se descuenta entero, o no se descuenta nada. Las devoluciones de stock (pedidos cancelados o fallidos) también son incrementos atómicos.

---

## Tests: que lo comprueben los tests, no yo

Cada corrección viene con sus tests: **54 en total**. Cubren el pago correcto y, sobre todo, cada intento de fraude (pagar 1 wei, pagar otro pedido, desde otra wallet, con otro token, a otro contrato…), los permisos entre dos clientes, las firmas (incluidas firmas reales con claves de prueba), el rate limiting detrás de un proxy y la venta simultánea del último producto. Uno de ellos decodifica un evento codificado con el ABI real del contrato, para que la verificación no dependa de simulaciones.

---

## Y además

- **Rediseño de la interfaz** con un sistema visual propio, modo claro y oscuro, y el logo nuevo.
- **Landing page** que deja claro que la tienda es una demo y que lo importante son los pagos y su seguridad.
- **Páginas legales** (aviso legal, privacidad y cookies) adaptadas a lo que hace la aplicación, incluido que los pagos quedan registrados de forma pública en la blockchain.
- **Backend en Python 3.12**, dependencias depuradas y un **script de despliegue** que solo reconstruye lo que ha cambiado.

---

## Conclusión

Esta revisión resume bien una idea que defendía en mi [artículo sobre las habilidades que más se van a valorar](/blog/posts/2026/11/las-habilidades-tech-que-mas-se-van-a-valorar-lo-que-la-ia-abarata-y-lo-que-encarece/): **escribir código vale cada vez menos; saber si ese código es correcto y seguro vale cada vez más**. La aplicación funcionaba, los pagos llegaban y las pantallas eran correctas. Y aun así, un pedido podía quedar pagado sin pagar.

En un sistema de pagos, la pregunta no es si funciona cuando todo va bien, sino **qué pasa cuando alguien intenta que vaya mal**. Ahora cada pago se verifica en la blockchain contra el contrato, el pedido, la wallet, el token y el importe, y hay tests que lo demuestran.

Puedes ver el proyecto completo en la **[ficha de EasyCryptoBuy](/proyectos/entry/2025/comercio-electronico-con-pagos-blockchain/)** o probar la **[demo](https://easycryptobuy.jaterli.com)**.
