# Compatibilidad de Navegadores

## Versiones Mínimas Requeridas

Esta aplicación utiliza tecnologías web modernas (Tailwind CSS v4, colores oklch, selectores CSS avanzados) que requieren navegadores actualizados.

### Navegadores Soportados

| Navegador | Versión Mínima | Razón |
|-----------|----------------|-------|
| **Chrome** | 111+ | Soporte para colores oklch() |
| **Edge** | 111+ | Soporte para colores oklch() |
| **Safari** | 16.4+ | Soporte para colores oklch() |
| **Firefox** | 113+ | Soporte para colores oklch() |
| **Samsung Internet** | 22+ | Basado en Chromium 111 |
| **Opera** | 97+ | Basado en Chromium 111 |

### Características Modernas Utilizadas

1. **Colores oklch()** (Chrome 111+, Safari 16.4+, Firefox 113+)
   - Espacio de color perceptualmente uniforme
   - Mejor control sobre luminosidad y saturación

2. **Selector :has()** (Chrome 105+, Safari 15.4+, Firefox 121+)
   - Selección de padres basada en hijos
   - Usado en botones y cards

3. **Container Queries** (Chrome 105+, Safari 16+, Firefox 110+)
   - Layouts responsivos basados en contenedores
   - Usado en componentes de cards

4. **Tailwind CSS v4**
   - Sintaxis CSS moderna
   - Nuevas características de diseño

5. **Unidades dvh** (Chrome 108+, Safari 15.4+, Firefox 110+)
   - Viewport dinámico
   - Mejor soporte para móviles

## Detección Automática

La aplicación detecta automáticamente navegadores incompatibles y muestra un mensaje de advertencia con:

- Versión actual del navegador
- Versión mínima requerida
- Lista de problemas que puede experimentar
- Botón para actualizar el navegador
- Opción para continuar de todos modos

### Comportamiento

1. **Navegador Compatible**: La aplicación funciona normalmente
2. **Navegador Incompatible**: Se muestra un modal de advertencia
3. **Advertencia Descartada**: Se guarda en localStorage y no se vuelve a mostrar

## Problemas Conocidos en Navegadores Antiguos

### Chrome 99 y anteriores

- ❌ Colores no se muestran correctamente
- ❌ Botones sin estilos
- ❌ Layouts rotos
- ❌ Barra de anuncios no visible
- ❌ Funcionalidad de pago puede fallar

### Safari 15 y anteriores

- ❌ Colores oklch no soportados
- ❌ Container queries no funcionan
- ❌ Algunos selectores CSS no funcionan

### Firefox 112 y anteriores

- ❌ Colores oklch no soportados
- ❌ Algunas características CSS modernas no funcionan

## Recomendaciones

1. **Para Usuarios**: Mantener el navegador actualizado a la última versión
2. **Para Desarrollo**: Probar en las versiones mínimas soportadas
3. **Para Producción**: Monitorear analytics para detectar usuarios con navegadores antiguos

## Actualización de Navegadores

### Chrome/Edge
- Actualización automática habilitada por defecto
- Manual: Configuración → Acerca de Chrome/Edge

### Safari
- Actualización a través de macOS/iOS System Updates
- Requiere actualización del sistema operativo

### Firefox
- Actualización automática habilitada por defecto
- Manual: Menú → Ayuda → Acerca de Firefox

### Samsung Internet
- Actualización a través de Google Play Store
- Buscar "Samsung Internet" en la tienda

## Estadísticas de Uso

Según Can I Use (enero 2025):

- Chrome 111+: ~95% de usuarios de Chrome
- Safari 16.4+: ~90% de usuarios de Safari
- Firefox 113+: ~92% de usuarios de Firefox

**Cobertura total estimada**: ~93% de todos los usuarios de navegadores

## Soporte Técnico

Si un usuario reporta problemas visuales o de funcionalidad:

1. Verificar la versión del navegador
2. Comparar con las versiones mínimas
3. Recomendar actualización si es necesario
4. Si el navegador está actualizado, investigar otros problemas
