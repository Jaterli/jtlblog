---
title: "Índice de corrupción en España: la corrupción que publica la prensa, medida con datos e IA"
description: "Presento el Índice de corrupción en España, una web gratuita que mide mes a mes cuánta corrupción publica la prensa española desde 2019: casos y su gravedad según la fase judicial, partidos implicados, quién acusa a quién, el enfoque de cada medio, lo que dicen los tribunales y la comparación con los datos oficiales."
pubDate: "2026-12-14"
heroImage: "/images/proyectos/projects.spaincorruption.webp"
tags: [Python, FastAPI, PostgreSQL, React, TypeScript, TailwindCSS, Docker, Análisis de Datos, Inteligencia Artificial, Claude Code]
jsonLd:
  "@context": "https://schema.org"
  "@type": "SoftwareApplication"
  "name": "Índice de corrupción en España"
  "applicationCategory": "ReferenceApplication"
  "operatingSystem": "Web"
  "description": "Web gratuita que mide mes a mes cuánta corrupción publica la prensa española desde 2019: casos y su gravedad según la fase judicial, partidos implicados, quién acusa a quién, el enfoque de cada medio, lo que dicen los tribunales y la comparación con los datos oficiales."
  "image": "https://jaterli.com/images/proyectos/projects.spaincorruption.webp"
  "url": "https://jaterli.com/proyectos/entry/2026/indice-de-corrupcion-en-espana-la-corrupcion-que-publica-la-prensa-medida-con-datos-e-ia/"
  "sameAs": "https://spaincorruption.jaterli.com/"
  "author": {
    "@type": "Person",
    "name": "Jaime TL"
  }
  "datePublished": "2026-12-14"
  "programmingLanguage": [
    "Python",
    "TypeScript",
    "SQL"
  ]
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "EUR"
  }
---

## Introducción

Cada semana aparecen en la prensa nuevos casos de corrupción, y cada partido acusa al de enfrente de tener más. Pero cuesta responder a preguntas tan sencillas como estas: **¿hay ahora más corrupción en las noticias que hace unos años? ¿Qué partidos aparecen implicados en casos de verdad y cuáles solo reciben acusaciones? ¿Cuentan todos los medios lo mismo?**

Con esa idea nació el **[Índice de corrupción en España](https://spaincorruption.jaterli.com/)**: una web gratuita y sin publicidad que lee cada día los titulares de cientos de medios españoles, detecta los que tratan de corrupción, los agrupa en casos, valora su gravedad según la fase judicial y lo resume todo en **un índice mensual desde septiembre de 2019**.

> **Importante:** el índice mide la corrupción que **aparece en las noticias**, no la corrupción real. En él influyen la agenda de los medios, los ciclos electorales, la duración de los juicios o quién gobierna. Y aparecer en un titular no implica culpabilidad: rige la presunción de inocencia.

---

## Qué mide

El punto de partida son los **titulares de prensa**:

* **GDELT:** el proyecto GDELT recoge cada 15 minutos los titulares de cientos de medios españoles. El histórico desde septiembre de 2019 lo saqué de su copia en Google BigQuery con una sola consulta.
* **RSS de diez medios españoles**, leídos cada hora.
* **Datos oficiales de contraste:** los procesos por corrupción del Consejo General del Poder Judicial, el Índice de Percepción de la Corrupción de Transparency International y el indicador de control de la corrupción del Banco Mundial.
* **Las noticias judiciales del CGPJ:** las sentencias, imputaciones y juicios que comunican los propios tribunales.

Con ellos, cada titular pasa por varios pasos:

1. **Filtro:** unas reglas por palabras clave descartan lo que no habla de corrupción, lo que trata de otros países y el ruido habitual («corrupción de menores», series como «Corrupción en Miami»…). Es un filtro amplio a propósito: deja pasar los dudosos para que los juzgue la IA.
2. **Casos:** las noticias sobre el mismo hecho se agrupan. Tanto la nota de agencia que publican decenas de medios como el mismo hecho contado con otras palabras en la misma semana. Para eso se comparan las palabras poco frecuentes, como nombres de personas y lugares, que pesan más que «juez» o «condena».
3. **Clasificación con IA:** un modelo de lenguaje lee una sola vez los titulares de cada caso y dice si es corrupción en España, qué tipo de noticia es (un **hecho** judicial o policial, una **acusación política**, una **opinión** u otra cosa), en qué **fase judicial** está, qué **partidos** aparecen implicados y, en las acusaciones, **quién acusa**.
4. **Gravedad de 1 a 10:** no la decide la IA, sino un programa a partir de la fase: 2 una sospecha, 3 una denuncia, 4 una investigación, 5 una imputación, 6 un procesamiento, 7 un juicio, 8 una condena y 9 una sentencia firme, con un punto más si hay un alto cargo o millones de euros. Las acusaciones entre políticos cuentan 1; las absoluciones y los archivos, 2; las opiniones no cuentan.
5. **Índice:** la gravedad de los casos de cada mes se divide entre el total de titulares publicados ese mes y se compara con la media del periodo (100 = nivel medio). Dividir es imprescindible: GDELT no recoge siempre la misma cantidad de prensa (en 2022 recogió la mitad de titulares que en 2024), y contar casos en bruto confundiría «menos prensa recogida» con «menos corrupción».

---

## Qué ofrece la web

La **portada** arranca con lo más reciente, en una tarjeta con dos pestañas: las **últimas noticias** de corrupción y **lo que dicen los tribunales**. Debajo están los **datos históricos**, con filtros de periodo (mensual o anual) y fuente:

* **El índice mes a mes**, con bandas que marcan cada Gobierno y el índice medio de cada uno. Al pulsar un punto aparecen las noticias de ese mes.
* **Casos distintos y gravedad media** por periodo.
* Un resumen de los **partidos implicados** y del **enfoque de cada medio**.
* **Las noticias más graves**, con buscador, filtros y orden por gravedad, fecha o difusión.

Además, la web tiene **páginas propias** para profundizar:

* **Últimas noticias:** los casos de la última semana con un **titular propio** redactado por la IA a partir de los de los medios (así no se copian los suyos), con enlace a la noticia de cada medio que lo publicó y canal RSS.
* **Tribunales:** las noticias judiciales de corrupción que comunica el Poder Judicial (Supremo, Audiencia Nacional, tribunales superiores), cada una junto a cómo la contó la prensa.
* **Partidos:** los casos de cada partido mes a mes, **en qué fase están** (no es lo mismo acumular investigaciones que condenas), cuántos casos tiene con cada Gobierno y cuántas **acusaciones políticas recibe por cada caso judicial**, para separar los casos del ruido político. Solo cuentan los hechos, no las acusaciones ni las opiniones.
* **Quién acusa a quién:** una matriz con las acusaciones de corrupción entre partidos, su evolución y los políticos que más acusan. El partido de quien acusa lo deduce la IA por su cargo en esa fecha, pero una casilla permite quedarse solo con lo que dice el propio titular.
* **Medios:** si cada medio carga más sus noticias de corrupción sobre el PP o sobre el PSOE, comparado con lo que habría publicado si contara lo mismo que el resto de la prensa en las mismas fechas, con su margen de error. También qué parte de sus noticias son hechos, acusaciones u opinión, qué parte de los grandes casos cubre y una ficha de cada medio.
* **Metodología:** cómo se calcula todo, la precisión de la IA, la comparación con los datos oficiales, las limitaciones y los **datos abiertos** en JSON, para que cualquiera pueda reutilizarlos.

La web está adaptada a móvil y no usa cookies ni analítica.

---

## Cómo está construida

* **Backend en Python con FastAPI y PostgreSQL**, en un único proceso que también programa las actualizaciones: los ficheros de GDELT cada 15 minutos, los RSS cada hora y el resto de fuentes cada día o cada semana.
* **IA:** GLM-5.3 Flash a través de la inferencia de DigitalOcean, con respuestas ajustadas a un esquema JSON estricto. Cada caso se lee **una sola vez** y en la misma respuesta salen el tipo, la fase, los partidos y quién acusa. Clasificar todo el histórico (unos 29.000 casos) costó entre 3 y 4 $, y el día a día cuesta **unos céntimos al mes**.
* **Frontend en React + TypeScript + Tailwind CSS (Vite)**, con varias páginas **prerenderizadas** al compilar para que los buscadores las lean sin ejecutar JavaScript. Las gráficas son SVG hechos a mano, sin librerías. La sección de últimas noticias la genera el servidor con plantillas Jinja.
* **Caché en memoria** de las respuestas de la API: se invalida cada vez que cambian los datos, así que una respuesta guardada tarda unos 2 ms frente a los 300-400 ms de calcularla.
* **Despliegue:** contenedores Docker en un droplet de DigitalOcean, detrás del mismo reverse proxy que uso para mis otros proyectos.

> **Nota:** la web se ha desarrollado con la ayuda de **[Claude Code](https://www.anthropic.com/claude-code)**, el asistente de programación con IA de Anthropic.

---

## Lo que aprendí por el camino

* **Las palabras clave no bastan.** «Caja b» aparecía dentro de «Unicaja b…», «condena» puede ser «X condena los hechos» y «Corrupción en Miami» es una serie. Las reglas sirven como primer filtro, pero no entienden el contexto.
* **La IA juzga mejor, pero la nota la pone un programa.** Comparada con una muestra de 240 casos clasificada aparte, la IA acertó la fase exacta en un 71-76 % de los casos frente al 43 % de las reglas, y redujo el error medio de gravedad de 1,8 a menos de 0,7 puntos. La gravedad, en cambio, la calcula un programa a partir de esa fase: así es estable y explicable.
* **Separar hechos de acusaciones cambia el panorama.** Una parte importante de lo que los titulares atribuyen a un partido son acusaciones de sus rivales, no casos judiciales. Contando solo los hechos, las diferencias entre partidos se reducen mucho.
* **Un titular redactado por IA hay que revisarlo, y con mano dura.** En una muestra de 200 casos, un 5 % de los titulares cambiaba algún dato: «exculpa» convertido en «absolución», sobornos «exigidos» convertidos en «cobrados», o nombres que no estaban en los originales. Una segunda revisión más estricta, con más razonamiento, lo bajó a un 1-2 %. Por eso los titulares propios se quedan en la sección de últimas noticias y no se aplicaron a todo el histórico.
* **Los derechos de autor también marcan el diseño.** La ley española protege los artículos de prensa, así que la web muestra titulares y enlaza siempre al original. Para las noticias de los tribunales solo usa lo que el CGPJ distribuye en su canal público.
* **No todo lo que se puede calcular se debe publicar.** Quise medir las «exclusivas» de cada medio, pero salían cifras irreales: el mismo hecho contado con otro titular parecía un caso distinto. Lo descarté.
* **Medir antes de gastar.** Cada cambio con IA lo probé primero con una muestra de unas decenas o cientos de casos, que cuesta céntimos, antes de aplicarlo a decenas de miles.

---

## Tu opinión cuenta

La web sigue creciendo y **me encantaría conocer tu opinión**. Si echas en falta algún dato, algo no se entiende bien o encuentras un caso mal clasificado, escríbeme o déjamelo en los comentarios de mis redes.

👉 **[Visita el Índice de corrupción en España](https://spaincorruption.jaterli.com/)**
