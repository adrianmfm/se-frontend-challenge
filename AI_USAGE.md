# Reporte de uso de IA

## Herramientas utilizadas

| Herramienta | Propósito |
|-------------|-----------|
| **Claude Code (Sonnet 4.6)** | Desarrollo completo: scaffolding, templates de componentes, lógica de servicios, SCSS, tests, documentación |

---

## Contribución estimada de la IA por área

| Área | Contribución IA | Notas |
|------|----------------|-------|
| Arquitectura / estructura de carpetas | ~30% | Diseñé la arquitectura en capas (core/features/shared); la IA generó los archivos |
| Modelos y mapeo DummyJSON | ~60% | La IA escribió el mapeo inicial; yo ajusté la normalización de roles y el `created_at` derivado del ID |
| `UserApiService` | ~80% | La IA escribió las llamadas HTTP; yo revisé y corregí los nombres de parámetros |
| `UserStoreService` (signals) | ~50% | La IA escribió el borrador inicial; yo rediseñé el patrón de overlay en memoria |
| Templates de componentes (HTML) | ~70% | La IA produjo los templates; yo refiné atributos de accesibilidad y el layout |
| SCSS | ~60% | La IA escribió los estilos base; yo ajusté los breakpoints responsivos y el tema oscuro |
| Tests unitarios | ~75% | La IA generó los specs; yo corregí el aislamiento de tests y los patrones de Jasmine spies |
| Documentación (README, este archivo) | ~50% | La IA redactó la estructura; yo escribí las decisiones arquitectónicas y la justificación |

---

## Donde la IA ayudó más

### 1. Boilerplate del mapeo DummyJSON
Antes: tenía que descubrir manualmente qué campos devuelve DummyJSON y escribir una función de mapeo.  
Después: la IA produjo `mapDummyJsonUser()` en un solo prompt, incluyendo la normalización de roles y la derivación de `created_at` a partir del `id` del usuario. Solo tuve que ajustar el mapeo `moderator → guest`, que no estaba en el output inicial.

**Archivo relevante:** [`src/app/features/users/models/user.model.ts`](src/app/features/users/models/user.model.ts)

### 2. Configuración de mat-table + paginador con Angular Material
Configurar `mat-table` con `dataSource` tipado, cabeceras sticky, `*matCellDef` y la integración con `mat-paginator` es repetitivo. La IA produjo el template completo, permitiéndome centrarme en las definiciones de columnas y los atributos de accesibilidad en lugar del boilerplate de Angular Material.

**Archivo relevante:** [`src/app/features/users/components/user-list/user-list.component.html`](src/app/features/users/components/user-list/user-list.component.html)

### 3. HttpInterceptorFn + normalización de errores
La IA produjo el patrón de interceptor funcional (`HttpInterceptorFn`) correctamente en el primer intento, incluyendo el helper `toUserMessage()` que mapea códigos de estado HTTP a mensajes legibles para el usuario — un fragmento de código habitual pero tedioso.

**Archivo relevante:** [`src/app/core/interceptors/api.interceptor.ts`](src/app/core/interceptors/api.interceptor.ts)

---

## Donde la IA se equivocó

### 1. Nombre incorrecto de la paleta de Angular Material
La IA usó `mat.$indigo-palette` en la definición del tema. Esta paleta existe en la API M2 pero **no existe en el sistema M3 de Angular Material 21**, lo que causó un error de build:
```
Undefined variable: mat.$indigo-palette
```
Identifiqué el error en la salida del compilador y lo reemplacé por `mat.$azure-palette`, que es el equivalente correcto en M3.

### 2. Bloque `@else` con múltiples nodos y proyección de contenido
La IA generó un bloque de botón submit con `<mat-icon>` y texto dentro de una rama `@else`:
```html
} @else {
  <mat-icon>save</mat-icon>
  Guardar cambios
}
```
El botón de Angular Material usa proyección de contenido con slots nombrados. Tener dos nodos raíz en el bloque `@else` rompía la proyección del slot de `<mat-icon>`, lanzando `NG8011`. Lo corregí separando el icono en su propio `@else` y renderizando el texto del label de forma incondicional.

### 3. `DatePipe` faltante en el array de imports del componente standalone
La IA escribió `{{ user.created_at | date: 'medium' }}` en el template de detalle pero olvidó añadir `DatePipe` al array `imports` del `UserDetailComponent` standalone. En el mundo NgModule esto se heredaría de `CommonModule`; en componentes standalone cada dependencia debe ser explícita. Error de build: `NG8004: No pipe found with name 'date'`.

### 4. Usuarios creados en memoria enviados a la API
La IA implementó `updateUser`, `deleteUser` y `toggleActive` en `UserStoreService` sin proteger contra IDs negativos. Al editar, eliminar o cambiar el estado de un usuario creado localmente, el store llamaba a la API de DummyJSON con un ID negativo (p.ej. `PUT /users/-1`), lo que resultaba en errores `404 Not Found` y la reversión de la actualización optimista:
```
PUT https://dummyjson.com/users/-1 404 (Not Found)
[ERROR] toggleActive failed, reverting {id: -1}
```
Lo corregí añadiendo un guard de retorno temprano `id < 0` en los tres métodos para que esas operaciones se apliquen directamente al estado local y nunca lleguen a la API.

**Archivo relevante:** [`src/app/features/users/services/user-store.service.ts`](src/app/features/users/services/user-store.service.ts)

---

## Decisiones tomadas sin IA

### 1. Overlay en memoria para simular persistencia
DummyJSON no persiste las mutaciones. Decidí implementar un **overlay de tres mapas** (`_localCreated`, `_localUpdated`, `_localDeleted`) dentro de `UserStoreService` en lugar de un enfoque más simple de "recargar desde la API". Esto da una ilusión de persistencia a nivel de sesión sin necesitar un backend real.

La IA no participó en esta decisión — yo la especifiqué en los prompts y la IA la implementó, pero el diseño fue mío.

### 2. IDs negativos para usuarios creados localmente
Al crear un usuario, DummyJSON siempre devuelve `id: 208`. Usar ese ID directamente genera colisiones con usuarios existentes en la lista. Decidí asignar **IDs enteros negativos** (contando desde -1) a los usuarios creados localmente para evitar cualquier colisión con los IDs positivos de la API.

### 3. Store basado en servicio en lugar de NgRx
Para una app CRUD de una sola entidad, NgRx añade ceremonia (actions, reducers, effects, selectors) sin un beneficio proporcional. Angular Signals (estable desde Angular 17) aporta la misma reactividad con cero dependencias adicionales y mejor tree-shaking. Esta fue mi decisión, no de la IA.

---

## Estrategia de prompting

Estructuré los prompts en tres capas:

1. **Capa de contexto**: informé a la IA sobre el tipo de proyecto (Angular 21, standalone, spec del challenge), la API elegida (DummyJSON) y el enfoque de gestión de estado (Signals store) al inicio de cada sesión.
2. **Capa de restricciones**: especifiqué restricciones explícitas — "sin NgRx", "usar `HttpInterceptorFn` no interceptores de clase", "mapear `firstName` de DummyJSON a `first_name`", "valor por defecto de `active` a `true`".
3. **Capa de output**: solicité nombres de archivo específicos y pedí el contenido completo del archivo, no fragmentos, para poder revisar la implementación completa.

Iteré enviando los errores del compilador de vuelta a la conversación y pidiendo correcciones específicas en lugar de regenerar archivos enteros. Escribí a mano el diseño del overlay en memoria y la estructura de rutas con guards — estas fueron decisiones arquitectónicas sobre las que quería control total.
