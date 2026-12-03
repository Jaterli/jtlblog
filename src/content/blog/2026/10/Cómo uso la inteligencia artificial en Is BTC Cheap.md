---
draft: false
title: "Cómo uso la inteligencia artificial en Is BTC Cheap?"
description: "La IA en Is BTC Cheap? no decide si Bitcoin está barato o caro: selecciona y traduce noticias, traduce la agenda económica y redacta un análisis diario del precio que valido antes de publicarlo. Así lo he diseñado, qué modelos uso y cuánto cuesta."
pubDate: "2026-10-31"
updatedDate: "2026-12-03"
heroImage: "/images/proyectos/projects.isbtccheap.png"
category: "Desarrollo Web"
tags: [Inteligencia Artificial, LLM, Bitcoin, Python, Claude Code, Gemini, DigitalOcean]
jsonLd: 
  "@context": "https://schema.org"
  "@graph": [
    {
      "@type": "BlogPosting",
      "headline": "Cómo uso la inteligencia artificial en Is BTC Cheap?",
      "description": "La IA en Is BTC Cheap? no decide si Bitcoin está barato o caro: selecciona y traduce noticias, traduce la agenda económica y redacta un análisis diario del precio que valido antes de publicarlo.",
      "author": {
        "@type": "Person",
        "name": "Jaime TL"
      },
      "datePublished": "2026-10-31T00:00:00+01:00",
      "dateModified": "2026-12-03T00:00:00+01:00",
      "image": "https://jaterli.com/images/proyectos/projects.isbtccheap.png",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://jaterli.com/blog/posts/2026/10/como-uso-la-inteligencia-artificial-en-is-btc-cheap/"
      }
    }
  ]
---

## Introducción

**[Is BTC Cheap?](https://isbtccheap.com/)** es una plataforma que ideé para responder a una pregunta muy concreta: **¿está Bitcoin barato o caro ahora mismo?** La respuesta es un índice de 1 a 100 que combina valoración on-chain, ciclo, liquidez, sentimiento y análisis técnico. Si quieres conocer el proyecto completo, lo presenté en **[este artículo](/proyectos/entry/2026/is-btc-cheap-un-indice-para-saber-si-bitcoin-esta-barato-o-caro/)**.

Hoy quiero contar algo distinto: **cómo uso la inteligencia artificial** dentro de él. Es fácil caer en la tentación de "ponerle IA" a todo, así que desde el principio me marqué una regla: **la IA solo entra donde aporta algo que un algoritmo clásico no puede hacer bien**, y siempre con controles para que un error del modelo no llegue a la web.

---

## Donde NO hay IA: el índice

Lo primero es lo que la IA **no hace**: **no calcula el índice**.

El score de 1 a 100 sale de un pipeline en Python que se ejecuta cada noche: descarga los datos, calcula cada métrica y la convierte en un percentil frente a los últimos 4 años. Es **determinista y reproducible**: con los mismos datos da siempre el mismo resultado, y puedo comprobar cómo se habría comportado en cada techo y suelo desde 2011.

Un modelo de lenguaje no ofrece esas garantías. Por eso la parte central del proyecto, la que responde a la pregunta del nombre, se basa solo en datos y estadística.

---

## 1. Noticias: clasificar, eliminar duplicados y traducir

La web muestra las **10 noticias que más pueden mover el precio de Bitcoin** en las últimas 48 horas. Cada 15 minutos mientras las bolsas están abiertas (y cada hora el resto del tiempo), un script lee los feeds RSS de seis medios (Cointelegraph, CoinDesk, Investing.com, MarketWatch, BBC y la Reserva Federal) y la IA hace tres tareas, **cada una en su propia llamada**:

1. **Clasificar:** asigna a cada titular una categoría (macro, geopolítica, flujos, cripto…) y un **impacto de 0 a 10** según cuánto puede mover el precio en horas o días.
2. **Eliminar duplicados:** cuando varios medios cuentan el mismo hecho, los agrupa y se queda con uno. Solo se hace cuando entra un titular que puede llegar a publicarse.
3. **Traducir:** pasa al español solo las noticias que se van a publicar.

Algunas decisiones de diseño:

* **Una tarea por llamada.** Con modelos abiertos, pedirlo todo a la vez daba resultados menos fiables. Separado, cada respuesta es más sencilla y más fácil de validar. Además, cada tarea puede usar el modelo que mejor la hace: para los duplicados, **Gemini 3.5 Flash** fue el más fiable en mis pruebas (agrupa los casos claros sin juntar hechos distintos), y además es gratuito.
* **Menos fuentes, mejor elegidas.** Medí entre qué medios se repetían las noticias y retiré dos feeds (Decrypt y la sección de bolsa de Investing.com): la mayoría de lo que publicaban ya lo contaba otro medio, y nada de lo que solo traían ellos tenía un impacto alto. Y cuando CNBC empezó a bloquear las peticiones del servidor, lo sustituí por MarketWatch, que cubre lo mismo: cómo cierra la bolsa de EE. UU. y por qué.
* **No pagar dos veces por lo mismo.** Cada titular clasificado se recuerda durante 7 días, así que solo se envían al modelo los nuevos. Y la traducción solo se paga para las 10 que se publican.
* **Salidas estructuradas.** Cada llamada exige una respuesta JSON con un esquema estricto, así que el script recibe siempre datos con el formato esperado, no texto libre que interpretar.
* **El impacto se diluye.** La prioridad de cada noticia es su impacto menos su antigüedad: una noticia de hace dos días, por importante que fuera, deja sitio a las nuevas.

La **agenda económica** de la semana (datos de empleo, inflación, decisiones de tipos…) usa la misma idea: la IA traduce el nombre de cada evento la primera vez que aparece y la traducción se guarda. Como los eventos se repiten cada mes, casi nunca hace falta volver a llamar al modelo.

---

## 2. El análisis diario del precio

La página de **[Análisis](https://isbtccheap.com/analisis/)** publica un análisis breve de la situación de Bitcoin de lunes a sábado a las 12:00 y los domingos a las 18:00 (hora de Madrid). Incluye:

* Un **resumen** de la situación y las claves que están moviendo el precio.
* **Hasta 2 zonas de soporte y 2 de resistencia**.
* El **sesgo** del mercado y la confianza en él.
* **Lo más probable en las próximas horas y en 1-2 días**, con su precio objetivo y el precio que invalidaría ese escenario, más un **escenario alternativo**.

La web dibuja todo esto sobre el gráfico de velas: las zonas como bandas de color y los escenarios como flechas.

Además, cada lunes, con la vela semanal ya cerrada, el modelo revisa la **tendencia de fondo** de semanas y meses, con la liquidez de los bancos centrales y los tipos como contexto. El análisis diario la recibe y no la reescribe: un movimiento de pocas horas no cambia la tendencia de fondo. Solo se revisa antes si un cierre diario supera uno de los niveles que la invalidan.

### Dos llamadas: analizar y redactar

El análisis se hace en **dos pasos**. Primero, el modelo produce los datos: zonas, sesgo, escenarios y precios. Ese resultado pasa los controles de los que hablo más abajo, que pueden recortar una zona o descartar un escenario. Después, en una segunda llamada, otro modelo redacta los textos en español e inglés **a partir del análisis ya validado**. Así el texto nunca contradice lo que se dibuja en el gráfico, y cada llamada se concentra en una sola tarea.

### Qué recibe el modelo

Aquí tomé una decisión importante: **el modelo recibe datos en bruto, nunca mis conclusiones**. No le paso niveles calculados ni le digo si el mercado está alcista; recibe:

* Velas semanales, diarias, de 4 horas y de 1 hora.
* **Indicadores técnicos calculados con esas velas**: RSI, bandas de Bollinger, distancia a las medias de 50 y 200, máximos y mínimos recientes y ATR (cuánto se mueve el precio en cada vela). No son conclusiones, sino la misma información ya procesada: midiendo sus análisis vi que el modelo calculaba mal esa aritmética de cabeza y ponía objetivos del doble de lejos de lo que se movía el precio.
* Datos de derivados: funding rate, open interest, porcentaje de cuentas en largo y ratio de compras y ventas a mercado.
* El Fear & Greed Index y los flujos de los ETF de las últimas 20 sesiones.
* **Las pérdidas de los holders de corto plazo** (quienes compraron en los últimos meses), de [Bitview](https://bitview.space/): cuánto pierden sobre el papel y cuánto han vendido con pérdidas en las últimas 24 horas, comparado con su media de 90 días y con los últimos 4 años, y el SOPR (si quienes venden lo hacen con ganancias o con pérdidas). Cuando estos compradores recientes venden en masa con pérdidas suele haber una capitulación, y con estos datos el modelo puede detectarla.
* **Lo que espera el mercado de la Reserva Federal**: las probabilidades de cada decisión de tipos en las dos próximas reuniones, según los mercados de predicción de [Kalshi](https://kalshi.com/), y cuánto han cambiado en 24 horas y en 7 días. Lo que mueve el precio no es tanto la decisión como el cambio en lo que se espera de ella.
* **El pánico en la bolsa**: el VIX, el índice de volatilidad de Wall Street.
* Los **titulares de impacto medio y alto** de las últimas 48 horas, que ya clasifica el sistema de noticias.
* La **agenda económica de la semana**, con la previsión y el dato real cuando ya se ha publicado.
* La fecha y la hora, y si la bolsa de EE. UU. está abierta.

Con eso, **el análisis es suyo**: el modelo decide qué factores pesan más.

Hay una excepción, y es a propósito: **la capitulación ya le llega clasificada**. En un análisis de noviembre, el modelo habló de "plena capitulación" porque las pérdidas eran altas, aunque los compradores recientes apenas vendían por debajo de su precio de compra. Ahora el sistema aplica la misma regla que la web (con su backtest) y le dice si hay capitulación y de qué nivel, para que no la exagere ni la invente. No es una conclusión sobre el mercado, sino una clasificación de un dato que el modelo interpretaba mal.

### Que justifique cada nivel

En los primeros análisis, el modelo mencionaba precios a los que podía llegar Bitcoin sin explicar por qué esos niveles importaban. Ahora tiene que decirlo: cada precio que cita debe indicar qué es (una zona donde el precio reaccionó antes, una acumulación de stops, un hueco que el precio dejó sin rellenar, un máximo o mínimo relevante, un nivel de Fibonacci o simplemente lo que suele moverse el precio) y en qué temporalidad lo ve.

Además, el script comprueba en las velas que de verdad haya un nivel así cerca del precio que cita. Por ahora solo lo anota: quiero ver con qué frecuencia falla antes de decidir si un análisis debe rechazarse por eso.

### ¿Por qué darle los datos en vez de dejar que busque en internet?

Lo valoré, e incluso lo probé con la búsqueda integrada de Gemini. Me quedé con pasarle los datos por varias razones:

* **Control:** sé exactamente con qué información trabaja y de qué momento es.
* **Reproducibilidad:** cada análisis se guarda en un registro, y puedo revisar después qué datos tenía y cuánto acertó. Y lo comparo con el azar: si el objetivo está cerca y la invalidación lejos, se acierta a menudo sin saber nada, así que un análisis solo aporta si acierta más de lo que acertaría un precio moviéndose al azar.
* **Coste:** la búsqueda con Gemini requiere un plan de pago; con los datos, cada análisis cuesta una fracción de céntimo.

### Lo que decidí NO darle

También es importante lo que se queda fuera:

* **Datos de liquidaciones.** Llegué a integrar las liquidaciones de varios exchanges a través de APIs externas, pero las retiré: cuando hay liquidaciones fuertes ya aparecen en los titulares, y quitarlas hacía el código más simple y la consulta más barata.
* **Mis propias ideas sobre el mercado.** Por ejemplo, el precio de Bitcoin suele moverse poco los fines de semana. En vez de decírselo al modelo, lo que sesgaría su análisis, le paso un dato neutral: la hora y si la bolsa está abierta. Si lo considera relevante, lo tendrá en cuenta.

### Validar antes de publicar

Un modelo de lenguaje puede equivocarse con total seguridad, así que **ninguna respuesta se publica sin pasar controles**:

* El precio que cita el modelo debe estar a menos de un 3 % del precio real en Binance.
* Los soportes deben estar por debajo del precio y las resistencias por encima, a una distancia y con una anchura razonables, y como mucho 3 de cada lado.
* La dirección de cada escenario se deduce del objetivo: un escenario "alcista" con un objetivo por debajo del precio no se sostiene.
* Los objetivos no pueden estar fuera de un rango realista, y el escenario alternativo debe ir en una dirección distinta del principal.

Si una respuesta no supera los controles, **se pasa al siguiente modelo**. Y si ninguno sirve, la web mantiene el último análisis válido.

### Elegir el modelo

Probé varios modelos con exactamente los mismos datos y comparé sus respuestas:

* **GLM-5.3 Flash** (inferencia serverless de DigitalOcean) dio el análisis más completo y preciso. Es el principal.
* **Gemini 3.5 Flash** acertó también, aunque con menos detalle, y queda como respaldo usando su nivel gratuito.
* Otros, como **DeepSeek V4 Flash**, interpretaban mal la tendencia de los datos de derivados, así que los descarté. Y **gpt-oss-120b**, que probé como respaldo, llegó a confundir máximos antiguos con el último máximo, así que también salió de la lista: prefiero mantener el análisis anterior a publicar uno equivocado.

La comparación me enseñó que no basta con elegir "el mejor modelo" en abstracto: hay que **probarlos con tus datos y tu tarea**. Fue así como detecté, por ejemplo, que algunos proponían un escenario alternativo en la misma dirección que el principal, y añadí la validación correspondiente.

### Medir cuánto acierta, frente al azar

Cada análisis queda registrado, y un script mide después qué pasó: si el precio llegó al objetivo antes que a la invalidación y si las zonas aguantaron. Siempre **frente al azar**, porque con un objetivo cerca y una invalidación lejos se acierta a menudo sin saber nada. Con los primeros 74 análisis, el resultado fue humilde y útil:

* **El escenario de las próximas horas acertaba casi como el azar** (55 % frente a 53 %). En muchos casos el precio no llegaba ni al objetivo ni a la invalidación, y el modelo nunca elegía "lateral", aunque a menudo lo era. Además, entre dos análisis seguidos con el precio casi igual, a veces cambiaba de dirección.
* **Las terceras zonas de soporte y resistencia casi nunca se alcanzaban** (63 de 79), y cuando se alcanzaban aguantaban menos. Por eso ahora el análisis da como mucho dos por lado.

Para corregir lo primero sin arriesgar lo publicado, uso un **análisis "en sombra"**: tras cada análisis, el mismo modelo hace otro con dos reglas nuevas (puede elegir "lateral" con su rango, y recibe su análisis anterior para no cambiar de opinión sin motivo). Ese segundo análisis no se publica; solo se registra para comparar su acierto con el publicado. Solo si demuestra ser mejor, pasará a ser el oficial.

---

## Cuánto cuesta

Uno de mis objetivos era que el proyecto fuera **sostenible con un coste mínimo**:

* **Noticias y agenda:** menos de 1 $ al mes, porque la tarea que más texto procesa, la de los duplicados, va con el nivel gratuito de Gemini.
* **Análisis diario y revisión semanal:** unos 0,50 $ al mes.
* **Gemini**, para los duplicados y como respaldo del análisis, dentro de su nivel gratuito.

Menos de lo que cuesta un café al mes por toda la IA de la plataforma.

---

## La IA como herramienta de desarrollo

Además de usar IA *dentro* del proyecto, la he usado *para construirlo*. He desarrollado Is BTC Cheap? con la ayuda de **[Claude Code](https://www.anthropic.com/claude-code)**, el asistente de programación de Anthropic.

La idea, el enfoque del índice y cada decisión de producto son míos: qué métricas entran y cuáles no, cómo se presenta la información, qué datos recibe el análisis o qué se queda fuera. Claude Code me ha permitido avanzar mucho más rápido en la implementación, investigar alternativas (APIs, modelos, costes) y comparar opciones antes de decidir. Pero **la dirección la marco yo**, y reviso cada cambio antes de publicarlo.

Creo que esa es la forma sensata de trabajar con IA hoy: como un compañero muy capaz, no como un sustituto del criterio propio.

---

## Transparencia y responsabilidad

Publicar contenido generado por IA sobre un activo financiero exige ser claro con quien lo lee:

* La web indica qué contenido genera la IA y con qué modelo se ha hecho cada análisis.
* Los textos hablan de **probabilidades y escenarios, nunca de certezas**, y el modelo tiene instrucciones de no dar recomendaciones de compra o venta.
* El **[aviso legal](https://isbtccheap.com/aviso-legal/)** recuerda que nada de esto es asesoramiento financiero y que el contenido automático puede contener errores.

---

## Conclusión

La IA en Is BTC Cheap? cumple tres funciones concretas: **filtrar el ruido** de las noticias, **traducir** y **redactar un análisis** que valido antes de publicar. El índice, que es el corazón del proyecto, sigue siendo pura estadística.

**En resumen**:
* La IA se usa **solo donde aporta valor** que un algoritmo clásico no da.
* Recibe **datos en bruto y no conclusiones**, para que su análisis sea independiente.
* **Nada se publica sin validar**, y si un modelo falla hay respaldo.
* **Se mide cuánto acierta, frente al azar**, y los cambios se prueban en sombra antes de publicarlos.
* Todo funciona por **menos de 2 $ al mes**.

Si te interesa ver el resultado, pásate por **[isbtccheap.com/analisis](https://isbtccheap.com/analisis/)**. Y si tienes ideas para mejorarlo, me encantará leerlas.
