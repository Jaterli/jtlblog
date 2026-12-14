---
title: "Comercio Electrónico con Pagos Blockchain"
description: "EasyCryptoBuy: una tienda demo que integra pagos con criptomonedas (ETH, USDT, USDC y LINK) verificados on-chain. Lo importante no es la tienda, sino la integración de los pagos y la seguridad que los rodea."
pubDate: "2025-07-04"
updatedDate: "2026-12-14"
heroImage: "/images/proyectos/projects.easycryptobuy_v3.webp"
badge: "DESTACADO"
tags: [Web3, Wagmi, SmartContracts, Blockchain, Metamask, Tokens ERC20, Seguridad, React, Django, PostgreSQL, Chakra UI, Python, Typescript]
jsonLd:
    "@context": "https://schema.org"
    "@graph": [
      {
        "@type": "WebApplication",
        "name": "EasyCryptoBuy",
        "description": "Tienda demo con pagos en criptomonedas verificados on-chain",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web",
        "browserRequirements": "Requires JavaScript",
        "permissions": "Ethereum wallet access",
        "url": "https://easycryptobuy.jaterli.com",
        "author": {
          "@type": "Person",
          "name": "Jaime TL"
        },
        "datePublished": "2025-07-04",
        "dateModified": "2026-12-14",
        "programmingLanguage": ["TypeScript", "Python", "Solidity"],
        "featureList": [
          "Pagos con ETH, USDT, USDC y LINK",
          "Verificación on-chain de cada pago",
          "Registro e inicio de sesión con firma de wallet",
          "Dashboard de gestión de la tienda",
          "Facturas en PDF"
        ]
      },
      {
        "@type": "BlogPosting",
        "headline": "Comercio Electrónico con Pagos Blockchain",
        "description": "EasyCryptoBuy: tienda demo con pagos en criptomonedas verificados on-chain",
        "datePublished": "2025-07-04T00:00:00+01:00",
        "dateModified": "2026-12-14T00:00:00+01:00",
        "author": {
          "@type": "Person",
          "name": "Jaime TL"
        },
        "image": "https://jaterli.com/images/proyectos/projects.easycryptobuy_v3.webp"
      }
    ]
---

## Visión general

***EasyCryptoBuy*** es una tienda online en la que se paga con criptomonedas directamente desde la wallet. La desarrollé como proyecto de mi Máster en Desarrollo Full Stack y Blockchain, y la he seguido mejorando desde entonces.

Conviene aclarar qué es: **la tienda es una demo, minimalista a propósito**. Lo importante del proyecto no es construir un e-commerce como tal, sino **la integración de los pagos con cripto y la seguridad implementada en torno a ellos**. Ese sistema de pagos puede:
- **integrarse en otras tiendas online** que ya existan, o
- servir de base para **escalar esta tienda** y adaptarla a las necesidades de cada negocio.

🔗 **[Probar la demo](https://easycryptobuy.jaterli.com)** (red de pruebas Sepolia)

> En diciembre de 2026 hice una auditoría de seguridad completa y rediseñé la interfaz. Lo cuento en detalle en **[EasyCryptoBuy: auditoría de seguridad y verificación real de los pagos](/blog/posts/2026/12/easycryptobuy-auditoria-de-seguridad-y-verificacion-real-de-los-pagos/)**. Las capturas de esta página corresponden a la interfaz anterior al rediseño.


## Tecnologías Principales

- **Frontend**: React 19, TypeScript, Vite, Chakra UI v3, Wagmi y Viem
- **Backend**: Django 5.2 y Django REST Framework, Web3.py, PostgreSQL y Redis en producción
- **Blockchain**: smart contract en Solidity (Ethereum Mainnet y Sepolia) y listener de eventos
- **Seguridad**: firma con la wallet, verificación on-chain de los pagos, JWT, rate limiting
- **Calidad y despliegue**: 54 tests en el backend, Docker y un script de despliegue que solo reconstruye lo que ha cambiado


## Cómo funciona un pago

1. El cliente registra el pedido. El backend valida y **reserva el stock**, y comprueba con **su propio precio** que el importe en tokens cubre el total.
2. La wallet paga al smart contract indicando el número de pedido.
3. El contrato emite un evento `PaymentReceived`.
4. El backend **solo confirma el pedido después de verificar ese evento en la blockchain**.

El contrato acepta hoy **ETH, USDT, USDC y LINK**, y puede ampliarse fácilmente a otros tokens ERC-20:

```solidity
function payETH(uint256 transactionId) external payable {
    require(msg.value > 0, "Amount must be > 0");
    emit PaymentReceived(msg.sender, msg.value, address(0), "ETH", transactionId);
}

function _processPayment(address token, uint256 amount, string memory currency, uint256 transactionId) private {
    require(amount > 0, "Amount must be > 0");
    IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
    emit PaymentReceived(msg.sender, amount, token, currency, transactionId);
}
```

En el frontend, Wagmi permite operar tanto en la red principal como en Sepolia:

```typescript
export const config = createConfig({
  chains: [mainnet, sepolia],
  connectors: [metaMask()],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http('https://ethereum-sepolia-rpc.publicnode.com')
  }
});
```


## Seguridad Integral

### Verificación on-chain de cada pago

Un pedido solo se confirma si su transacción se envió **al contrato de pagos**, emitió un evento **de ese pedido**, la envió **la wallet del cliente**, usa **el token del pedido** y cubre **su importe**. Es una única comprobación (`payments/verification.py`) por la que pasan todas las vías que confirman pedidos: el endpoint, el listener de eventos y la revisión de pendientes.

```python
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

### Autenticación con la wallet

Registrarse e iniciar sesión se hace **firmando un mensaje** con la wallet, sin contraseñas:
- **nonce de un solo uso**, válido 5 minutos;
- el mensaje **caduca a los 2 minutos**;
- cada firma lleva su contexto (`register` o `login`), así que una no sirve para la otra;
- **rate limiting por IP**, teniendo en cuenta el proxy inverso;
- sesiones **JWT** de 15 minutos con token de refresco.

📸 [Captura de la petición de firma](/projects/easycryptobuy/easycryptobuy_clientes-firma_requerida.png)

### Permisos y stock

- **Cada cliente solo accede a lo suyo**: la wallet sale de la sesión, nunca de lo que envía el navegador, y pedidos, detalles y facturas se filtran por ella. El panel de empresa exige ser administrador.
- **Reserva atómica del stock**: el descuento es una actualización condicional en la base de datos, así que dos compras simultáneas no pueden vender más unidades de las que hay.

```python
reserved = Product.objects.filter(
    id=product.id, stock_quantity__gte=quantity
).update(stock_quantity=F('stock_quantity') - quantity)
```

### Listener y pedidos pendientes

El **listener** escucha los eventos `PaymentReceived` del contrato y confirma el pedido tras verificarlo. Al arrancar, revisa los pedidos pendientes que pudieran haberse pagado mientras estaba detenido. Los pedidos cuyo pago no se puede verificar se marcan como fallidos y su stock se devuelve, para que ninguna transacción quede huérfana.


## Parte Cliente

### Dashboard
Estado de la wallet, acceso al catálogo y al pago, y las últimas compras.

📸 [Captura del Dashboard del cliente](/projects/easycryptobuy/easycryptobuy_clientes-dashboard.png)

### Catálogo de productos
Productos con imagen, **categorías** y **búsqueda** por nombre o descripción.

📸 [Captura del catálogo de productos](/projects/easycryptobuy/easycryptobuy_clientes-productos.png)

### Carrito
El carrito vive en el navegador (`localStorage`): se mantiene entre visitas sin necesidad de iniciar sesión y solo se envía al backend al pagar, donde se convierte en el pedido.

📸 [Captura del carrito](/projects/easycryptobuy/easycryptobuy_clientes-carrito.png)

### Pago y factura
Selección del token, firma de la transacción en la wallet y confirmación on-chain. Cada compra confirmada genera su **factura en PDF**, que solo puede descargar su dueño.

📸 [Captura del formulario de pago](/projects/easycryptobuy/easycryptobuy_clientes-pagar.png)  
📸 [Captura del proceso de pago](/projects/easycryptobuy/easycryptobuy_clientes-pago_proceso.png)  
📸 [Captura de la factura](/projects/easycryptobuy/easycryptobuy_clientes_factura.png)


## Parte Administrativa

### Dashboard analítico
Ingresos totales, usuarios activos de los últimos 30 días, transacciones, valor del inventario, productos más vendidos y evolución diaria.

📸 [Captura del Dashboard de la parte de administración](/projects/easycryptobuy/easycryptobuy_empresa-dashboard.png)

### Productos, ventas, pedidos y clientes
Gestión del catálogo y del stock, seguimiento de las ventas y del estado de envío de cada pedido, y el historial de compras de cada cliente.

```python
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def update_order_item_status(request, order_item_id):
    order_item = get_object_or_404(OrderItem, id=order_item_id)
    new_status = request.data.get('status')

    if new_status not in dict(OrderItem.STATUS_CHOICES):
        return Response({'error': 'Estado inválido'}, status=status.HTTP_400_BAD_REQUEST)

    order_item.status = new_status
    order_item.save()
    return Response({'message': 'Estado actualizado'})
```

📸 [Captura del listado de productos](/projects/easycryptobuy/easycryptobuy_empresa-productos.png)  
📸 [Captura de la edición de un producto](/projects/easycryptobuy/easycryptobuy_empresa-productos_edit.png)  
📸 [Captura del listado de ventas](/projects/easycryptobuy/easycryptobuy_empresa-ventas.png)  
📸 [Captura del detalle de venta](/projects/easycryptobuy/easycryptobuy_empresa-venta_detalle.png)  
📸 [Captura de los pedidos](/projects/easycryptobuy/easycryptobuy_empresa-ordenes.png)  
📸 [Captura de la administración de clientes](/projects/easycryptobuy/easycryptobuy_empresa-clientes.png)  
📸 [Captura del detalle de cliente](/projects/easycryptobuy/easycryptobuy_empresa_cliente_detalle.png)


## Conclusión

EasyCryptoBuy no pretende ser un e-commerce completo, sino demostrar de principio a fin **cómo integrar pagos con criptomonedas de forma segura**:

1. **Pagos verificados**: ningún pedido se confirma sin comprobar en la blockchain el contrato, el pedido, la wallet, el token y el importe.
2. **Seguridad en todas las capas**: firma con la wallet, permisos por cliente, rate limiting y stock sin ventas de más.
3. **Probado**: 54 tests que cubren, sobre todo, los intentos de fraude.
4. **Reutilizable**: el sistema de pagos puede integrarse en otras tiendas o servir de base para escalar esta.

El proyecto demuestra mi capacidad para:
- Integrar tecnologías blockchain en aplicaciones reales
- Auditar y reforzar la seguridad de un sistema de pagos
- Diseñar interfaces claras y responsivas
- Desarrollar backends robustos y bien probados


---

**¿Quieres aceptar pagos en cripto en tu tienda?**   
Puedo integrar este sistema de pagos en tu tienda online o adaptar este proyecto a lo que necesites.
