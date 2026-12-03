---
title: "Is BTC Cheap?: un índice para saber si Bitcoin está barato o caro"
description: "Presento Is BTC Cheap?, una plataforma gratuita que resume en un índice de 1 a 100 si Bitcoin está barato o caro, combinando valoración on-chain, ciclo, liquidez, sentimiento y análisis técnico, con un análisis diario del precio hecho con IA y avisos respaldados por backtests."
pubDate: "2026-10-23"
updatedDate: "2026-12-03"
heroImage: "/images/proyectos/projects.isbtccheap.png"
tags: [Bitcoin, React, TypeScript, Python, Pandas, GitHub Actions, Docker, Análisis de Datos, Inteligencia Artificial, Claude Code]
jsonLd:
  "@context": "https://schema.org"
  "@type": "SoftwareApplication"
  "name": "Is BTC Cheap?"
  "applicationCategory": "FinanceApplication"
  "operatingSystem": "Web"
  "description": "Plataforma gratuita que resume en un índice de 1 a 100 si Bitcoin está barato o caro, combinando valoración on-chain, ciclo, liquidez, sentimiento y análisis técnico."
  "image": "https://jaterli.com/images/proyectos/projects.isbtccheap.png"
  "url": "https://jaterli.com/proyectos/entry/2026/is-btc-cheap-un-indice-para-saber-si-bitcoin-esta-barato-o-caro/"
  "sameAs": "https://isbtccheap.com/"
  "author": {
    "@type": "Person",
    "name": "Jaime TL"
  }
  "datePublished": "2026-10-23"
  "programmingLanguage": [
    "TypeScript",
    "Python"
  ]
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "EUR"
  }
---

## Introducción

Quien sigue Bitcoin acaba haciéndose siempre la misma pregunta: **¿está caro o barato ahora mismo?** Para responderla hay decenas de indicadores (MVRV, Puell Multiple, Fear & Greed, medias móviles…), cada uno en una web distinta y con su propia escala. Consultarlos todos lleva tiempo, y al final cuesta sacar una conclusión.

Con esa idea nació **[Is BTC Cheap?](https://isbtccheap.com/)**: una plataforma gratuita y sin publicidad que combina esos indicadores en **un único índice de 1 (muy barato) a 100 (muy caro)**.

> **Actualización (3 de diciembre de 2026):** desde la publicación de este artículo la plataforma ha crecido bastante. En noviembre llegó la página de **[Análisis](#análisis-diario-con-ia)**, con un análisis del precio hecho con IA y dibujado sobre el gráfico. Desde entonces se han sumado una **[tarjeta de avisos](#avisos-respaldados-por-backtests)** en la portada (riesgo de cascada de liquidaciones, capitulación, momentum, divergencias del RSI y continuación de la caída), una página de **Sentimiento** con la capitulación de los compradores recientes y las liquidaciones de los futuros, un análisis semanal de la tendencia de fondo, medias móviles y zoom en las gráficas, y un cambio en la categoría de liquidez. Casi todo lo nuevo nace de un backtest, y muchas ideas se quedaron fuera por no superarlo: lo cuento [más abajo](#lo-que-aprendí-por-el-camino).

---

## Qué mide

El índice reúne cinco categorías de datos:

* **Valoración on-chain:** compara el precio con lo que "vale" la red según la blockchain (MVRV, Puell Multiple y Mayer Multiple).
* **Ciclo:** sitúa el momento actual dentro del ciclo de unos 4 años que marcan los halvings y respecto a la tendencia de largo plazo de Bitcoin.
* **Liquidez:** mide si entra o sale dinero del sistema financiero: la liquidez global de los grandes bancos centrales (Reserva Federal, BCE y Banco de Japón, en dólares) y el cambio en el rendimiento del bono a 2 años de EE. UU., que recoge lo que el mercado espera de los tipos. La fuerza del dólar, la curva de tipos y las condiciones financieras se muestran como contexto, sin contar en el índice.
* **Sentimiento:** el miedo o la euforia de los inversores (Fear & Greed Index), si quienes compraron hace poco venden con ganancia o con pérdida (SOPR de corto plazo) y el dinero que entra o sale de los ETF de bitcoin al contado. Como contexto, sin contar en el índice, se muestran los derivados (open interest, cuentas en largo y compras a mercado), las compras al contado y las pérdidas de los compradores recientes.
* **Análisis técnico:** RSI, bandas de Bollinger y distancia a la media de 200 velas (48 en la temporalidad mensual), calculados en vivo.

Cada métrica se convierte en una puntuación de 0 a 100 según su **percentil en los últimos 4 años**, un ciclo completo de halving. Así cada dato se compara solo con su pasado reciente, y no con las burbujas de 2013 o 2017, cuando el mercado era mucho más pequeño y volátil.

La media de cinco señales poco relacionadas entre sí tiende a quedarse cerca de 50, así que el resultado final se "estira" para que los extremos sean alcanzables: los suelos de 2015, 2018, 2020 y 2022 quedan en torno a 8, y los techos de cada ciclo entre 78 y 97.

El índice se puede consultar en **cinco temporalidades**: 1 hora, 4 horas, 1 día, 1 semana y 1 mes. Los pesos cambian según la temporalidad: en las cortas pesan más el técnico y el sentimiento; en las largas, la valoración y el ciclo.

---

## Más allá del número

La portada reúne en una primera tarjeta lo esencial: la temporalidad elegida, el score con su etiqueta (de "muy barato" a "muy caro") sobre una **barra con las cinco zonas de color**, y el precio de Bitcoin con su variación. Junto a ella hay un **gráfico del precio** con temporalidades de 5 minutos a 1 día, en línea o en velas, que se puede desplazar y ampliar, con las medias móviles más usadas en cada temporalidad y la apertura de Wall Street marcada.

Pero un número solo no cuenta toda la historia, así que la plataforma añade contexto:

* **Histórico del score frente al precio** desde 2011, con zoom y desplazamiento, para ver dónde marcó el índice los suelos y techos de cada ciclo. En el rango de 6 meses se puede ver también **con velas de 4 horas**: el score de esa temporalidad recalculado vela a vela solo con lo que se sabía en cada momento.
* **"Qué hizo el precio después":** toma los días del histórico con un score parecido al actual y muestra qué hizo Bitcoin al cabo de 1, 3, 6 y 12 meses (mediana, porcentaje de veces que subió y mejor y peor caso). También indica cuántos episodios independientes hay detrás de cada cifra, porque Bitcoin solo tiene unos pocos ciclos completos y conviene saber cuánto pesa cada dato.
* **Volatilidad:** cuánto se ha movido el precio en el último mes comparado con los últimos 4 años.
* **Noticias y agenda económica**, en una misma tarjeta con un selector para pasar de una a otra: las 10 noticias de más impacto de las últimas 48 horas, seleccionadas y traducidas con IA a partir de seis medios (Cointelegraph, CoinDesk, Investing.com, CNBC, BBC y la Reserva Federal), y los datos económicos y decisiones de tipos de la semana que más pueden mover el precio, con el dato real en cuanto se publica.
* **Explicaciones en cada métrica:** qué mide y cómo interpretarla, para que el índice no sea una caja negra. También hay una sección de preguntas frecuentes.

Además del índice, la web tiene **páginas temáticas** para profundizar en cada aspecto del mercado:

* **Análisis:** el análisis diario con IA, del que hablo [más abajo](#análisis-diario-con-ia), una revisión semanal de la tendencia de fondo y los escenarios posibles para el cierre del año con su probabilidad.
* **Sentimiento:** cada métrica de sentimiento frente al precio, con el histórico de los derivados desde 2020, las **liquidaciones** de largos y cortos de los futuros y una tarjeta que responde a si los compradores recientes están **capitulando**: cuántos pierden, si venden con pérdidas, si esas ventas llegan al mercado y si hay pánico, también en la bolsa (VIX).
* **Liquidez:** la liquidez global de los bancos centrales, adelantada 13 semanas, frente al precio, para ver si se anticipa a él.
* **ETF:** el dinero que entra o sale cada día de los ETF de bitcoin al contado de EE. UU.
* **Volatilidad:** cuánto se mueve el precio según el tamaño de vela.
* **Valoración:** el precio frente a sus niveles de largo plazo (precio realizado, media de 200 semanas, tendencia de la power law y el coste medio de los compradores recientes con su banda inferior, que en el pasado solo se perforó cerca de los suelos).
* **Caídas:** cuánto está Bitcoin por debajo de su máximo histórico, cómo se compara con las grandes caídas anteriores y cuánto tiempo lleva sin caer o subir un 5 %, un 10 % o más.
* **Categorías:** la evolución de las cinco categorías del índice desde 2011 y qué marcaban en cada techo y suelo.
* **Ciclos:** el ciclo actual frente a los de 2012, 2016 y 2020, contados desde cada halving.

Las gráficas de las métricas se pueden **desplazar y ampliar**, y en las largas se marcan los días de capitulación o de riesgo de cascada.

La plataforma está disponible en **español e inglés**.

> **Importante:** Is BTC Cheap? describe datos, no da recomendaciones. No es asesoramiento financiero.

---

## Avisos respaldados por backtests

Encima del score, una tarjeta reúne los **avisos** activos en cada momento. Ninguno cuenta en el índice: son contexto. Y ninguno está ahí porque "suele funcionar": cada uno ha pasado un backtest frente a lo que habría ocurrido por azar, y su texto dice qué pasó otras veces.

* **Riesgo de cascada de liquidaciones:** cuando el 70 % o más de las cuentas de Binance apuestan al alza y el precio está cerca de su mínimo reciente, las caídas bruscas con liquidaciones masivas fueron unas 3 veces más frecuentes de lo normal. Hay un nivel alto, más preciso.
* **Capitulación de los compradores recientes:** venden con fuertes pérdidas, y la venta se nota en el mercado al contado. Se comprueba cada hora con las últimas 24 horas.
* **Momentum:** con el RSI en 80 o más, la subida siguió la mayoría de las veces; lo fuerte suele seguir fuerte.
* **Divergencia alcista del RSI en diario y semanal:** el precio marca un mínimo más bajo y el RSI uno más alto, a la vez en las dos temporalidades. Sola en diario no aportaba nada; con la semanal, el precio estaba más arriba 3 meses después en 7 de cada 10 casos, aunque son pocos.
* **Continuación de la caída en 4 horas:** tras una caída fuerte y sostenida, los dos primeros rebotes suelen fallar.

Cada aviso dice también sus límites: cuántos casos hay detrás, cuándo falló y que no es una predicción.

---

## Análisis diario con IA

En la página de **[Análisis](https://isbtccheap.com/analisis/)**, de lunes a sábado a las 12:00 y los domingos a las 18:00 (hora de Madrid), un modelo de lenguaje analiza la situación de Bitcoin y publica:

* Un **resumen** de la situación y las claves que están moviendo el precio.
* **Hasta 2 zonas de soporte y 2 de resistencia**.
* El **sesgo** del mercado (alcista, bajista o neutral) y la confianza en él.
* **Lo más probable en las próximas horas y en 1-2 días**, con su precio objetivo y el precio que invalidaría el escenario, y un **escenario alternativo**.

Todo se dibuja sobre el gráfico de velas de 4 horas: las zonas como bandas de color y los escenarios como flechas. Cada lunes, con la vela semanal ya cerrada, se revisa además la **tendencia de fondo** de semanas y meses, que el análisis diario usa como contexto.

El modelo recibe **datos en bruto**, nunca conclusiones mías: velas de 1 hora, 4 horas y diarias, datos de derivados, el Fear & Greed Index, los flujos de los ETF, los titulares de impacto medio y alto de las últimas 48 horas y la agenda económica de la semana. Antes de publicar, el sistema **valida la respuesta** (que el precio cuadre con el real, que los soportes estén por debajo y las resistencias por encima, que los objetivos sean realistas…) y, si no se sostiene, pasa a otro modelo.

Lo cuento con detalle en **[Cómo uso la inteligencia artificial en Is BTC Cheap?](/blog/posts/2026/10/como-uso-la-inteligencia-artificial-en-is-btc-cheap/)**.

---

## Cómo está construida

Uno de los objetivos era que funcionara **con un coste mínimo** y sin consumir cuotas de APIs con cada visita:

* **Pipeline diario en Python (pandas):** una GitHub Action descarga cada noche los datos de Coin Metrics, Alternative.me, FRED, Bitview (SOPR, precio realizado y pérdidas de los compradores recientes), Cboe (VIX), Binance y The Commoner Bitcoin ETF Tracker (flujos de ETF), calcula las métricas y los percentiles, y guarda el resultado en ficheros JSON en el repositorio. Una segunda ejecución a media mañana recoge los flujos de los ETF de la última sesión, que se publican después del cierre de la bolsa de EE. UU.
* **Frontend en React + TypeScript (Vite):** la web lee esos JSON directamente del repositorio, así que los datos del día llegan sin redesplegar nada. Lo que cambia más rápido (el técnico, los derivados, los avisos y la capitulación de las últimas 24 horas) lo calcula el propio navegador con las APIs públicas de Binance y Bitview, guardando las respuestas en caché para no repetir peticiones.
* **Noticias, agenda y liquidaciones:** scripts en Python, programados con cron en el servidor, leen los titulares de los feeds RSS, el calendario de Forex Factory y las liquidaciones de los futuros (Coinalyze). Un modelo de lenguaje clasifica las noticias por impacto, descarta las repetidas y las traduce. Cuesta menos de 1 $ al mes.
* **Análisis con IA:** otro script reúne los datos de mercado, las noticias y la agenda, pide el análisis a GLM-5.3 Flash (con Gemini de respaldo) y lo valida antes de escribirlo. Unos 0,50 $ al mes.
* **Backtests:** cada aviso y cada cambio en el índice tiene su script de backtest en el repositorio, para poder repetirlo con datos nuevos.
* **Despliegue:** contenedor Docker con nginx en un droplet de DigitalOcean, detrás del mismo reverse proxy que uso para mis otros proyectos. Cada página tiene su propio contenido para buscadores e imágenes para compartir en redes, y la portada incluye cada hora el dato del día en el HTML para que los buscadores lo lean sin ejecutar JavaScript.
* **Privacidad:** la web no usa cookies ni analítica; solo guarda en el navegador las preferencias del usuario (idioma, temporalidad, rangos de las gráficas). Cuenta con aviso legal, política de privacidad y política de cookies, y los registros del servidor se borran a los 14 días.

> **Nota:** la plataforma se ha desarrollado con la ayuda de **[Claude Code](https://www.anthropic.com/claude-code)**, el asistente de programación con IA de Anthropic.

---

## Lo que aprendí por el camino

Construir un indicador fiable tiene más trampas de las que parece. Algunos ejemplos que encontré y corregí:

* **Fuentes desfasadas un día:** Coin Metrics publica algunas series (como el MVRV) un día más tarde que el precio. Sin tenerlo en cuenta, el último día se calculaba solo con una parte de la valoración.
* **Saltos al cambiar de temporalidad:** el score pasaba brevemente por valores intermedios mientras llegaban los datos de la nueva temporalidad. Ahora se mantiene el último valor hasta tener los datos correctos.
* **Estadística honesta:** un primer diseño de la sección "Qué hizo el precio después" daba cifras que parecían más sólidas de lo que eran. Rehacerla para mostrar el tamaño real de la muestra fue una lección sobre cómo presentar datos sin engañar.
* **No toda métrica suma:** antes de añadir una métrica compruebo si mejora la capacidad del índice para anticipar el precio a un año vista. El precio realizado de corto plazo, por ejemplo, la empeoraba (se comporta como una señal de momentum), así que solo aparece en la página de valoración y no cuenta en el score. Con los flujos de ETF pasó algo parecido: medidos en 5 o 10 sesiones también eran momentum, y por eso se usan 20.
* **Mejor la liquidez global que la de la Fed:** la suma de la Reserva Federal, el BCE y el Banco de Japón anticipaba el año siguiente el doble de bien que la liquidez de la Fed sola, así que la sustituyó.
* **Una IA hay que validarla:** al comparar modelos para el análisis, algunos interpretaban mal los datos de derivados o proponían un escenario "alternativo" en la misma dirección que el principal. Por eso ninguna respuesta se publica sin pasar controles automáticos, y siempre hay un modelo de respaldo.
* **La mayoría de los patrones del precio no superan al azar:** probé divergencias del RSI, velas envolventes y martillos, banderas, dobles techos, rupturas fallidas, velas de mucho volumen, la apertura de Wall Street, la prima de Coinbase o los movimientos de las "ballenas" entre exchanges. Casi todo, comparado con lo que habría pasado por pura distancia al objetivo, se quedaba en el azar o era tan débil que no merecía un aviso. Lo que sí resistía era el **posicionamiento** (demasiada gente apostando en la misma dirección) y el **momentum**, y alguna combinación concreta, como la divergencia en diario confirmada en semanal.
* **A veces lo intuitivo es al revés:** que la media del RSI se curve al alza tras una caída fuerte parece una señal de giro, pero lo más frecuente era que la caída continuara. De ahí salió el aviso de continuación.
* **Los cortes arbitrarios también cuentan:** la capitulación se medía por días naturales, y una que cruzaba la medianoche podía no contar en ninguno de los dos días. Con ventanas de 24 horas comprobadas cada hora, la capitulación intensa avisa una mediana de 10 horas antes y detecta casos que antes se perdían; para los niveles más suaves hace falta que la condición dure 6 horas, porque los picos breves salían peor.
* **Los datos también fallan:** una vela diaria de Coinbase con un cierre un 6 % por debajo del real desvirtuaba una métrica entera. Ahora los valores aislados que no encajan con los días de alrededor se descartan.

---

## Tu opinión cuenta

La plataforma sigue creciendo y **me encantaría conocer tu opinión**. Si echas en falta alguna métrica, algo no se entiende bien o tienes una idea para mejorarla, escríbeme o déjamela en los comentarios de mis redes.

Y si te resulta útil, puedes **apoyar el proyecto** desde el enlace **"Apoya el proyecto"** que hay al pie de todas las páginas, con PayPal o con Bitcoin. Ayuda a mantenerlo gratuito y en marcha.

👉 **[Visita Is BTC Cheap?](https://isbtccheap.com/)**
