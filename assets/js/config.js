/* ==========================================================================
   FEBRA — configuración del sitio.
   Este es el único archivo que necesitas tocar para cambiar teléfonos,
   correos, a dónde llegan los formularios o el enlace de "Ingresar".
   ========================================================================== */
window.FEBRA_CONFIG = {
  // WhatsApp general (contacto, soporte, asistente). Formato internacional sin "+".
  whatsapp: '526867142463',

  // WhatsApp para cotizar productos (botones "Cotizar por WhatsApp").
  whatsappCotizar: '526867598767',

  // Correo que recibe las solicitudes (lo usa enviar.php y el plan B por correo).
  correo: 'clientes@grupofebra.com',

  // A dónde se envían los formularios (Distribuidores y Garantías).
  //  - 'enviar.php'  → script PHP incluido (requiere hosting con PHP y mail()).
  //  - una URL de Formspree, Getform, etc. → también funciona.
  //  - ''            → sin servidor: abre WhatsApp con los datos del formulario.
  formEndpoint: 'enviar.php',

  // Botón "Ingresar", "Iniciar sesión", "Mis órdenes".
  // Hoy apunta al acceso de Base44; cámbialo cuando tengan su propio portal.
  loginUrl: 'https://febra-wholesale-retail-copy-95635921.base44.app/login',

  // Asistente FEBRA: '' = respuestas predefinidas + WhatsApp.
  // Si algún día conectan una IA propia, poner aquí la URL de su API
  // (recibe POST {mensaje, historial} y responde {respuesta}).
  assistantEndpoint: '',

  // Idiomas disponibles en el selector (mismo orden que el original).
  idiomas: ['es', 'en', 'zh', 'it', 'pt', 'fr'],

  // Duración de cada diapositiva del slider principal (ms).
  sliderMs: 5500,
};
