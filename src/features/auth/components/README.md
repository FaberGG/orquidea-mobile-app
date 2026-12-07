# src/features/auth/components/

**Responsabilidad:** pantallas y componentes visuales propios del acceso.

| Componente | Descripción | HU |
|---|---|---|
| `LoginScreen` | Logo de la app (variante clara u oscura según el tema), formulario de correo y contraseña, botón **INGRESAR**, enlace "¿Olvidaste tu contraseña?" y enlace a registro | HU-1 |
| `ForgotPasswordScreen` | Campo de correo y botón **ENVIAR**; al éxito navega a `ResetPasswordScreen` | HU-1.1 |
| `ResetPasswordScreen` | Código de 6 dígitos y nueva contraseña; al éxito vuelve a `LoginScreen` | HU-1.1 |
| `RegisterScreen` | Nombre, apellido, correo, contraseña y botón **REGISTRARME** | HU-2 |
| `AccountScreen` | Visitante: invitación a ingresar o registrarse. Con sesión: datos del usuario, botón **CERRAR SESIÓN** y, con `<Can permission="admins:read">`, acceso a gestión de administradores. Al final, separado, **ELIMINAR CUENTA** (rojo) | HU-3, SCRUM-88 |
| `DeleteAccountDialog` | Confirmación de eliminar la cuenta: aviso de lo que se borra, reportes sin enviar que se perderán, contraseña (con mostrar/ocultar) y **ELIMINAR CUENTA** deshabilitado con el campo vacío o mientras se envía | SCRUM-88 |
| `AuthHeader` / `AuthFooter` | Título + subtítulo centrados y pie "pregunta + enlace" comunes a las pantallas de acceso | HU-1, HU-1.1, HU-2 |
| `SessionProvider` | Contexto de sesión (estado, usuario, rol y acciones); consulta el rol después de un `403`, aplica roles confirmados por la API y limpia cachés al perder permisos | HU-1, HU-3, HU-5 |

Las pantallas obtienen datos y acciones de `../hooks`; los campos de formulario usan los componentes de
`@/components/ui`.
