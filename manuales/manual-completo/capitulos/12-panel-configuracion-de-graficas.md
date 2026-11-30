# 12 · Panel lateral: CONFIGURACIÓN DE GRÁFICAS

En esta sección se decide **qué se dibuja y cómo**: cuántas gráficas, qué variable va en cada eje, los títulos, la unidad del tiempo y el formato de los números. No cambia los datos: solo la forma de mostrarlos.

![](../img/g03-config-graficas-a.png){w=7} ![](../img/g03-config-graficas-b.png){w=7}
*La sección «CONFIGURACIÓN DE GRÁFICAS» completa (izquierda, la parte de arriba; derecha, la de abajo).*

## Cuántas gráficas

«Número de Gráficas» permite 1, 2 o 3. Al elegir más de una aparecen los bloques «GRÁFICA 2» y «GRÁFICA 3», cada uno con los mismos controles. Las gráficas se muestran una debajo de la otra.

## Los controles de cada gráfica

| Control | Qué hace |
|---|---|
| «Título:» | El título que se ve arriba de la gráfica. Al escribir uno, se desmarca el título automático. |
| «Título automático (Y vs X)» | Arma el título solo con los nombres de las variables: «Posición (cm) vs Tiempo». |
| «Eje X» | Qué va en el eje horizontal: «Tiempo» o cualquiera de las variables. |
| «Variables en Eje Y» | Una casilla por variable. Se pueden marcar varias. |
| «Etiqueta Eje X» / «Etiqueta Eje Y» | El rótulo de cada eje. Si lo escribís a mano, deja de actualizarse solo. |
| ↻ (junto a cada etiqueta) | Vuelve a la etiqueta automática. |

Para que los cambios de ejes y variables se vean, tocá «APLICAR CONFIGURACIÓN» al final de la sección. Los títulos y las etiquetas se aplican mientras se escriben.

### Gráficas de una variable en función de otra

Si en «Eje X» elegís una **variable** en lugar del tiempo, la gráfica pasa a mostrar una magnitud en función de otra. Es lo que hace falta para una ley de Hooke (estiramiento en función de la masa), una ley de Ohm (voltaje en función de la corriente) o una gráfica de posición en función de posición.

![](../img/c06-tabla-valores-grafica.png)
*Gráfica de una variable en función de otra: estiramiento (eje Y) y masa (eje X).*

## Opciones generales

Debajo de los bloques de cada gráfica hay opciones que valen para todas.

### «Unidad tiempo»

Milisegundos, **Segundos** (por defecto) o Minutos. Cambia en el momento el eje, la tabla y las estadísticas. Los datos no se modifican: es solo la forma de mostrar el tiempo.

> **Ejemplo.** Para un enfriamiento de 30 minutos conviene «Minutos»: el eje va de 0 a 30 en lugar de 0 a 1800. Para un choque que dura un instante, «Milisegundos».

### «Unir los puntos con una línea»

Dibuja o quita la línea entre puntos en **todas** las gráficas. El botón de línea de cada gráfica (capítulo 10) hace lo mismo en una sola.

### «Mostrar sub-rótulo "Eje X/Y"»

Muestra u oculta las palabras chicas «EJE X» y «EJE Y» que acompañan a los rótulos. Ayudan a quienes recién empiezan; se pueden sacar para una gráfica más limpia.

### «Líneas punteadas a los ejes»

Traza desde cada punto una línea punteada hasta cada eje. Sirve para leer coordenadas en gráficas de pocos puntos. Con muchos puntos la gráfica se llena de líneas: conviene apagarla.

## Formato numérico

Controla cómo se escriben **todos** los números de la página: los ejes, las etiquetas de los puntos, la tabla y los resultados (diferencias, áreas, ajustes).

- **«Cifras significativas»:** de 1 a 10; 4 por defecto.
- **«Notación científica (1,234×10³)»:** escribe los números como potencias de diez.

> **Ejemplo.** El valor 0,000123456 se muestra como 0,0001235 con 4 cifras significativas, y como 1,235×10⁻⁴ con notación científica.

> [!TIP]
> Elegí las cifras según la precisión del sensor. Si el sensor mide de a 1 cm, mostrar 8 cifras da una falsa sensación de exactitud. Tres o cuatro suele ser lo razonable.

## Paleta de caracteres especiales

Al final de la sección hay una paleta con letras griegas, símbolos matemáticos y subíndices o superíndices, para escribir bien las unidades y las magnitudes.

![](../img/g04-simbolos.png){w=7}
*La paleta de símbolos. La línea «Activo:» indica en qué campo se va a insertar.*

Cómo se usa:

1. Hacé clic en el campo donde querés escribir: el nombre de una variable, un título, una etiqueta de eje.
2. La línea «Activo:» muestra cuál es ese campo, por ejemplo «Etiqueta Eje Y · Gráfica 1».
3. Hacé clic en el símbolo. Se inserta donde estaba el cursor.

Mientras no haya un campo elegido, los símbolos están deshabilitados.

| Grupo | Símbolos | Para escribir… |
|---|---|---|
| Griegas | α β γ δ Δ ε θ λ μ π ρ σ τ φ ω Ω… | Δt, ω, θ, μ, Ω |
| Matemáticas | ° ± × ÷ · √ ∑ ∫ ∞ ≈ ≠ ≤ ≥ → | °C, ±, m·s |
| Sub y superíndices | ⁰ ¹ ² ³ ⁻¹ ⁻² ₀ ₁ ₂ ½ ¼ | m/s², cm³, v₀, s⁻¹ |

> **Ejemplo.** Para rotular un eje como «Aceleración (m/s²)»: clic en «Etiqueta Eje Y», escribir «Aceleración (m/s», clic en ² y cerrar el paréntesis.

## Los dos botones del final

### «APLICAR CONFIGURACIÓN»

Guarda los ejes y las variables de cada gráfica y las vuelve a dibujar. Aparece el aviso «Configuración de gráficas aplicada».

> [!WARNING]
> Aplicar la configuración **borra el ajuste de curva** que hubiera y reinicia el zoom. Por eso el orden recomendado es: primero configurar las gráficas, después ajustar.

### «ESTABLECER T=0»

Se habilita cuando hay **exactamente un punto seleccionado**. Pone el cero del tiempo en ese punto. Es un atajo de la opción equivalente de «DEPURACIÓN DE DATOS», donde hay más formas de hacerlo (capítulo 15).

## Recetas rápidas

| Quiero… | Pasos |
|---|---|
| Ver dos variables en la misma gráfica | En «Variables en Eje Y» de la gráfica 1, marcar las dos → «APLICAR CONFIGURACIÓN». |
| Ver cada variable en su gráfica | «Número de Gráficas»: 2 → en la gráfica 1 marcar solo la primera, en la gráfica 2 solo la segunda → «APLICAR CONFIGURACIÓN». |
| Graficar una variable en función de otra | En «Eje X» elegir la variable → en «Variables en Eje Y» marcar la otra → «APLICAR CONFIGURACIÓN». |
| El eje en minutos | «Unidad tiempo» → «Minutos». |
| Volver a los rótulos automáticos | ↻ junto a cada etiqueta. |
| Números más cortos | Bajar «Cifras significativas». |
