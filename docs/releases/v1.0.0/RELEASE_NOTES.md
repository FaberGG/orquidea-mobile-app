# Orquídea v1.0.0 — Primera versión

Primera versión de producción de **Orquídea**, la app móvil de educación ambiental e interactividad del **Humedal La Orquídea** (barrio La María Occidente, Popayán, Cauca). Reúne en un solo lugar las fichas de especies, el mapa del sendero, los códigos QR de las estaciones y los reportes de avistamientos de la comunidad, y funciona también sin conexión a internet.

Desarrollada por el **Grupo Bachué** (Ingeniería de Sistemas, Universidad del Cauca) para el **Comité Ambiental La Orquídea**, en el marco del curso Proyecto 1.
 
---

## Descargar e instalar

| | |
|---|---|
| **Archivo** | `orquidea-v1.0.0.apk` (sección **Assets**, al final de esta página) |
| **Plataforma** | Android |
| **Build** | Producción (EAS Build) |
| **Commit** | [`eb6fdb3`](https://github.com/FaberGG/orquidea-mobile-app/commit/{{COMMIT}}) |
| **SHA-256** | `9bcc515493d5a71f33dd69ecaf1013c0149ba3f278e9559426784f7ba31bd09a` |

**Cómo instalar**

1. Descarga `orquidea-v1.0.0.apk` desde el teléfono.
2. Ábrelo. Si Android lo solicita, permite la instalación de apps desconocidas para el navegador o gestor de archivos que estés usando.
3. Si Google Play Protect muestra una advertencia (la app no se distribuye por Play Store), elige **Instalar de todas formas**.

**Verificar la descarga (opcional)**

```powershell
# Windows (PowerShell)
Get-FileHash .\orquidea-v1.0.0.apk -Algorithm SHA256
```

```bash
# Linux / macOS
sha256sum orquidea-v1.0.0.apk
```

El resultado debe coincidir con el SHA-256 de la tabla.
 
---

## Así se ve

<table>
  <tr>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C01-inicio.png" width="220" alt="Inicio"><br><sub>Inicio</sub></td>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C03-ficha-barranquero.png" width="220" alt="Ficha de especie"><br><sub>Ficha de especie</sub></td>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C06-mapa.png" width="220" alt="Mapa del sendero"><br><sub>Mapa del sendero</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C07-mapa-estacion.png" width="220" alt="Estación del sendero"><br><sub>Estación del sendero</sub></td>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C10-componente-agua.png" width="220" alt="Componentes del humedal"><br><sub>Componentes del humedal</sub></td>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C11-anuncios.png" width="220" alt="Anuncios"><br><sub>Anuncios</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C12-comunidad.png" width="220" alt="Comunidad"><br><sub>Comunidad</sub></td>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C13-nuevo-reporte.png" width="220" alt="Nuevo reporte"><br><sub>Nuevo reporte</sub></td>
    <td align="center"><img src="https://github.com/FaberGG/orquidea-mobile-app/raw/main/docs/releases/v1.0.0/screenshots/C15-ficha-sin-conexion.png" width="220" alt="Ficha sin conexión"><br><sub>Ficha sin conexión</sub></td>
  </tr>
</table>

**Videos cortos**

- [Explorar fichas](https://github.com/FaberGG/orquidea-mobile-app/blob/main/docs/releases/v1.0.0/videos/V01-explorar-fichas-web.mp4)
- [Recorrer el mapa](https://github.com/FaberGG/orquidea-mobile-app/blob/main/docs/releases/v1.0.0/videos/V03-mapa.mp4)
- [Crear un reporte de avistamiento](https://github.com/FaberGG/orquidea-mobile-app/blob/main/docs/releases/v1.0.0/videos/V04-reportar-web.mp4)

---

## Novedades

### Para cualquier visitante (sin cuenta)

- **Fichas de especies** por categoría: aves, plantas, insectos, mamíferos, reptiles, anfibios y hongos. Cada ficha incluye nombre común y científico, orden, familia, género, alimentación, rol en el humedal, estado de conservación y fotografías (HU-10).
- **Escaneo de códigos QR** en las estaciones del sendero para abrir directamente la ficha de la especie asociada (HU-11).
- **Mapa interactivo** con las estaciones, el trazado del recorrido y capa satelital. Si autorizas la ubicación, resalta la estación más cercana (HU-12).
- **Componentes del humedal**: contenido educativo sobre el componente hídrico, de aves, de flora y otros (HU-14).
- **Anuncios** y contenido educativo, ordenados por fecha y con etiqueta de importancia; los anuncios vencidos o desactivados dejan de mostrarse (HU-17, HU-23, HU-24).
- **Comunidad**: foro con los avistamientos aprobados por el comité (HU-20).
- **Modo sin conexión**: consulta de fichas y mapa descargados previamente, con aviso en pantalla cuando no hay internet (HU-21).

### Para usuarios registrados

- **Registro, inicio y cierre de sesión**, y recuperación de contraseña por correo (HU-1, HU-1.1, HU-2, HU-3).
- **Reportes de avistamiento** con descripción, foto opcional, reino, clasificación y lugar. Cada reporte pasa por revisión de un administrador antes de publicarse (HU-18).
- **Reportes sin conexión**: se guardan en el dispositivo y se sincronizan solos cuando vuelve la señal (HU-22).
- **Mi cuenta**, con la opción de eliminar la cuenta.

### Para el comité (administradores)

- **Gestión de fichas**: crear, editar y eliminar, con una o varias fotos (HU-7, HU-8, HU-9).
- **Gestión de estaciones del mapa**: nombre, descripción, foto, coordenadas y especie asociada (HU-13).
- **Gestión de contenido**: componentes del humedal y anuncios, con fecha de vigencia y opción de ocultar o volver a mostrar (HU-15, HU-16, HU-23, HU-24, HU-25).
- **Moderación de reportes ciudadanos**: aprobar o rechazar antes de publicar (HU-19).
- **Roles**: Visitante, Usuario registrado, Administrador y Superadministrador. El superadministrador crea, edita y revoca administradores dentro del límite configurado por el comité (HU-4, HU-5, HU-6).

---

## Limitaciones de esta versión

- **Solo Android.** La versión para iOS no está incluida en esta release.
- Para usar la app sin conexión, el contenido debe haberse descargado antes con internet.
- Los reportes ciudadanos son independientes del censo oficial: no se incorporan automáticamente a él ni pasan por validación taxonómica.
- No incluye notificaciones push, navegación GPS guiada giro a giro, identificación automática de especies con inteligencia artificial, ni sincronización en tiempo real entre varios dispositivos que estén sin conexión al mismo tiempo.
- La impresión e instalación de los códigos QR en el sendero está a cargo del comité.

---

## Garantía y soporte

Desde la firma del acta de entrega y aceptación hay **30 días calendario** de garantía y mantenimiento correctivo para errores atribuibles al desarrollo. Los errores los reporta el representante designado por el comité, por el canal acordado con el equipo, indicando qué ocurrió, la funcionalidad afectada, los pasos realizados y capturas si es posible.

## Documentación

Manuales, especificación de requisitos e historias de usuario: [carpeta `docs/`](https://github.com/FaberGG/orquidea-mobile-app/tree/main/docs).

## Equipo

**Grupo Bachué** — John Faber Navia Narvaez, Santiago Enrique Bastidas Estrada, Maria Alejandra Solarte Astaiza, Juan Alejandro Cardenas, Juan Sebastian Latorre Pantoja y Andres Daniel Medina Erazo.
Docente del curso: Miguel Ángel Niño. Cliente: Comité Ambiental La Orquídea.
 
