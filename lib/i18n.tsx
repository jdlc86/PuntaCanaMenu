export type Locale = "es" | "en" | "de" | "fr" | "zh"

export const translations = {
  es: {
    // Navigation & General
    restaurantName: "Cocina Dominicana Premium",
    welcome: "Bienvenidos/as a",
    language: "Idioma",
    table: "Mesa",
    subtitle: "Auténtica cocina caribeña",
    backToHome: "Volver al Inicio",

    // Table Selection
    tableSelection: "Selección de Mesa",
    tableNumber: "Número de Mesa",
    tableNumberPlaceholder: "Ingrese el número de mesa",
    continueToMenu: "Ver Menú",
    selectTable: "Seleccione su mesa para comenzar",

    // Menu Navigation
    search: "Buscar platos...",
    categories: {
      all: "Todo",
      starters: "Entrantes",
      mains: "Platos Principales",
      desserts: "Postres",
      drinks: "Bebidas",
      carnes: "Carnes",
    },

    // Filters
    filters: "Filtros",
    glutenFree: "Sin Gluten",
    vegan: "Vegano",
    spicy: "Picante",

    // Dish Details
    addToCart: "Añadir al Carrito",
    choose: "Elegir",
    quantity: "Cantidad",
    variants: "Variantes",
    personalizations: "Personalizar",
    notes: "Notas para cocina",
    addNotes: "Añadir/Editar nota",
    hideNotes: "Ocultar nota",
    notesPlaceholder: "Instrucciones especiales...",
    allergens: "Alérgenos",
    price: "Precio",
    free: "Gratis",
    editItem: "Editar Artículo",
    updateItem: "Actualizar Artículo",
    addedToCart: "Añadido al carrito",
    maxCharacters: "Máximo de caracteres",
    readMore: "Leer más",
    moreInfo: "Más información",
    needMoreInfoAbout: "Necesito más información sobre:",
    callWaiter: "Llamar al camarero",
    requestBill: "Solicitar la cuenta",
    rateService: "Valorar servicio",
    rateServiceTitle: "Valorar el servicio",
    rateServiceDesc: "Selecciona las estrellas para valorar tu experiencia",
    rateServiceOffline: "Sin conexión a Internet. Conecta para enviar tu valoración.",
    rateServiceCancel: "Cancelar",
    rateServiceThanks: "¡Gracias por tu valoración!",
    rateServiceImportant: "Tu opinión es muy importante para nosotros",
    rateServiceRedirect: "Te redirigiremos a Google Reviews para que puedas compartir tu experiencia públicamente",
    cancel: "Cancelar",
    none: "Ninguno",
    notAvailableOnline: "No disponible para pedidos online",

    // Cart
    cart: "Carrito",
    viewCart: "Ver Carrito",
    emptyCart: "Carrito vacío",
    emptyCartMessage: "Añade algunos platos deliciosos",
    subtotal: "Subtotal",
    total: "Total",
    clearCart: "Vaciar Carrito",
    confirmOrder: "Confirmar Pedido",
    reviewOrder: "Revisar Pedido",

    // Order Flow
    orderSummary: "Resumen del Pedido",
    orderConfirmed: "¡Pedido Confirmado!",
    orderConfirmedDesc: "Su pedido ha sido enviado correctamente",
    orderId: "ID del Pedido",
    whatsappOpened: "WhatsApp se abrirá automáticamente",
    orderWillBeSent: "Su pedido será enviado al restaurante",
    whatsappWillOpen: "WhatsApp se abrirá para confirmar el pedido",
    processing: "Procesando...",
    confirmAndSend: "Confirmar y Enviar",
    sending: "Enviando...",
    orderError: "Error al enviar el pedido. Por favor, inténtalo nuevamente.",

    orderSuccessTitle: "¡Pedido Realizado con Éxito!",
    orderSuccessMessage: "Su pedido ha sido guardado correctamente",
    whatsappBenefitsTitle: "¿Desea enviar su pedido por WhatsApp?",
    whatsappBenefitsDesc: "Al enviar su pedido por WhatsApp recibirá:",
    whatsappBenefit1: "Confirmación inmediata del restaurante",
    whatsappBenefit2: "Actualizaciones en tiempo real del estado de su pedido",
    whatsappBenefit3: "Comunicación directa con el restaurante",
    sendViaWhatsApp: "Enviar por WhatsApp",
    noThanks: "No, gracias",
    continueWithoutWhatsApp: "Continuar sin WhatsApp",

    noConnection: "Sin conexión a internet",
    noConnectionDesc: "Verifica tu conexión WiFi o datos móviles",
    connectionRestored: "Conexión restaurada",
    connectionRestoredDesc: "Ya puedes continuar usando la aplicación",
    networkError: "Error de conexión",
    networkErrorDesc: "No hay conexión a internet. Verifica tu WiFi o datos móviles.",
    serverError: "Error del servidor",
    serverErrorDesc: "Hubo un problema con el servidor. Inténtalo de nuevo.",
    callWaiterError: "No se pudo contactar al camarero",
    callWaiterErrorOffline: "Sin conexión. Verifica tu internet e inténtalo de nuevo.",
    requestBillError: "No se pudo solicitar la cuenta",
    requestBillErrorOffline: "Sin conexión. Verifica tu internet e inténtalo de nuevo.",
    rateServiceError: "No se pudo valorar el servicio",
    rateServiceErrorOffline: "Sin conexión. Verifica tu internet e inténtalo de nuevo.",

    allergenNames: {
      Mariscos: "Mariscos",
      Gluten: "Gluten",
      lactosa: "Lactosa",
      pescado: "Pescado",
      "frutos secos": "Frutos Secos",
      huevos: "Huevos",
      soja: "Soja",
      sesamo: "Sésamo",
    },

    categoryNames: {
      entrantes: "Entrantes",
      "primer plato": "Primer Plato",
      "segundo plato": "Segundo Plato",
      principal: "Principal",
      principales: "Principales",
      bebidas: "Bebidas",
      postres: "Postres",
      "menú del día": "Menú del Día",
      "menu del dia": "Menú del Día",
      pizzas: "Pizzas",
      pastas: "Pastas",
      pasta: "Pastas",
      vegano: "Vegano",
      vegetariano: "Vegetariano",
      "gluten free": "Sin Gluten",
      "sin gluten": "Sin Gluten",
      guarnición: "Guarnición",
      guarnicion: "Guarnición",
      hamburguesas: "Hamburguesas",
      sandwiches: "Sandwiches",
      batidos: "Batidos",
      zumos: "Zumos",
      cafés: "Cafés",
      cafes: "Cafés",
      ensaladas: "Ensaladas",
      ensalada: "Ensaladas",
      carnes: "Carnes",
    },

    noResultsFound: "No hay resultados",
    noResultsMessage: "No hay platos que coincidan con tu búsqueda",
    clearSearch: "Limpiar búsqueda",

    confirmCallWaiter: "¿Confirmar llamada al camarero?",
    confirmCallWaiterDesc: "Se notificará al camarero que necesita asistencia en su mesa.",
    confirmRequestBill: "¿Confirmar solicitud de cuenta?",
    confirmRequestBillDesc: "Se solicitará la cuenta para su mesa.",
    confirm: "Confirmar",

    tip: "Propina",
    noTip: "Sin propina",
    addTip: "Añadir propina",
    customTip: "Personalizada",
    enterCustomAmount: "Ingrese cantidad personalizada",
    customTipPlaceholder: "0.00",
    currency: "€",

    sessionTimer: "Tiempo de sesión",
    sessionExpiring: "Sesión por expirar",
    sessionExpired: "Sesión expirada",
    sessionExpiringWarning: "Su sesión expirará en 5 minutos",
    sessionExpiredMessage: "Su sesión ha expirado",
    sessionExpiredRestaurant: "Debe escanear nuevamente el código QR para continuar",
    sessionExpiredOnline: "Solicite otro enlace de pedido online para continuar",
    timeRemaining: "Tiempo restante",

    // Table validation error messages
    tableNotFoundError: "Mesa no encontrada",
    tableNotFoundDesc:
      "Estimado/a usuario, su solicitud no puede ser procesada. Por favor, consulte con el personal del restaurante.",
    tableRequiredError: "Mesa requerida",
    tableRequiredDesc:
      "No se puede procesar el pedido sin una mesa válida. Por favor, consulte con el personal del restaurante.",

    // Menu loading error messages
    menuLoadingError: "Error al cargar el menú",
    menuLoadingErrorDesc: "No se pudo cargar el menú. Verifica tu conexión a internet.",
    retryLoading: "Actualizar",
    checkingConnection: "Verificando conexión...",

    // Additional updates
    qrMissing: "Código QR Faltante",
    qrMissingDesc: "Falta el parámetro del código QR. Por favor, escanee un código QR válido.",
    qrInvalid: "Código QR Inválido",
    qrInvalidDesc: "El código QR no es válido o ha sido alterado. Por favor, consulte con el personal del restaurante.",
    tableNotFound: "Mesa No Encontrada",
    tableNotFoundDesc:
      "La mesa asociada con este código QR no fue encontrada en nuestro sistema. Por favor, consulte con el personal del restaurante.",
    tableNotAvailable: "Mesa No Disponible",
    tableNotAvailableDesc: "Esta mesa está actualmente {status}. Por favor, consulte con el personal del restaurante.",
    configError: "Error de Configuración",
    configErrorDesc:
      "Hay un problema de configuración del sistema. Por favor, consulte con el personal del restaurante.",
    systemError: "Error del Sistema",
    systemErrorDesc:
      "Ocurrió un error inesperado. Por favor, intente nuevamente o consulte con el personal del restaurante.",
    qrErrorInstructions: "Por favor",
    qrErrorScanAgain: "Escanee nuevamente el código QR de su mesa",
    qrErrorAskStaff: "Solicite ayuda al personal del restaurante",
    qrErrorCheckLink: "Verifique que el enlace no haya sido modificado",
    qrErrorRetry: "Reintentar",

    rateServiceOffline: "Sin conexión a Internet. Conecta para enviar tu valoración.",
    rateServiceCancel: "Cancelar",
    rateServiceThanks: "¡Gracias por tu valoración!",
    rateServiceImportant: "Tu opinión es muy importante para nosotros",
    rateServiceRedirect: "Te redirigiremos a Google Reviews para que puedas compartir tu experiencia públicamente",

    featuredDish: "Estrella",

    notificationsEnable: "Activar notificaciones",
    notificationsDisable: "Desactivar notificaciones",
    notificationsBlocked: "Notificaciones bloqueadas",
    notificationsBlockedDesc:
      "Las notificaciones están bloqueadas en tu navegador. Para activarlas, sigue estos pasos:",
    notificationsStep1: "Haz clic en el icono de candado 🔒 o información ℹ️ en la barra de direcciones",
    notificationsStep2: 'Busca la opción "Notificaciones" o "Permisos"',
    notificationsStep3: 'Cambia el permiso de "Bloqueado" a "Permitir"',
    notificationsStep4: "Recarga la página y vuelve a hacer clic en la campanita",
    notificationsUnderstood: "Entendido",
    notificationsActivated: "🔔 Notificaciones activadas",
    notificationsActivatedDesc: "Recibirás notificaciones sobre ofertas y novedades",
    notificationsDeactivated: "🔕 Notificaciones desactivadas",
    notificationsDeactivatedDesc: "Ya no recibirás notificaciones push",
    notificationsError: "❌ Error",
    notificationsErrorDesc: "No se pudieron activar las notificaciones. Inténtalo de nuevo.",
    notificationsErrorDeactivate: "No se pudieron desactivar las notificaciones. Inténtalo de nuevo.",

    save: "Guardar",

    payment: "Pago",
    paymentMethod: "Método de Pago",
    payNow: "Pagar Ahora",
    processingPayment: "Procesando Pago...",
    paymentError: "Error al procesar el pago. Por favor, inténtalo nuevamente.",
    paymentSuccess: "Pago Exitoso",
    paymentFailed: "Pago Fallido",
    securePayment: "🔒 Pago seguro procesado por Stripe",
    paymentMinimumAmount: "El monto mínimo para pagos online es €0.50. Por favor, agrega más artículos a tu pedido.",
    continue: "Continuar",

    paymentSuccessful: "¡Pago Exitoso!",
    paymentSuccessfulDesc: "Tu pago ha sido procesado correctamente. Tu pedido está confirmado.",
    paymentProcessing: "Pago en Proceso",
    paymentProcessingDesc:
      "Tu pago está siendo procesado. Esto puede tomar unos momentos. Te notificaremos cuando esté confirmado.",
    paymentRequiresNewMethod: "El pago falló. Por favor intenta con otro método de pago.",
    paymentFailedDesc: "No se pudo procesar tu pago. Por favor, intenta nuevamente o usa otro método de pago.",
    pleaseWait: "Por favor espera...",
    tryAgain: "Intentar de Nuevo",
    backToMenu: "Volver al Menú",

    browserOutdated: "Actualiza tu Navegador",
    browserOutdatedDesc: "Tu navegador está desactualizado y no puede mostrar esta aplicación correctamente.",
    browserOutdatedAction: "Por favor, actualiza a la última versión para continuar.",
    updateBrowser: "Actualizar Navegador",
    currentVersion: "Versión actual",
    requiredVersion: "Versión requerida",
    orHigher: "o superior",

    // PWA installer translations
    pwaInstallTitle: "Instalar App",
    pwaInstallTitleSecond: "Acceso Rápido a Nuestra App",
    pwaInstallTitleFinal: "Última Oportunidad para Instalar",
    pwaInstallDesc: "Instala nuestra app para una mejor experiencia con acceso offline y carga más rápida.",
    pwaInstallDescSecond: "Obtén acceso instantáneo, modo offline y rendimiento más rápido.",
    pwaInstallDescFinal: "Acceso con un toque para pedir tus platos favoritos en cualquier momento.",
    pwaInstallNow: "Instalar Ahora",
    pwaNeverShow: "No mostrar más",
    pwaInstallIOS: "Instala esta app en tu iPhone:",
    pwaInstallIOSSecond: "Obtén acceso más rápido con nuestra app:",
    pwaInstallIOSFinal: "Acceso con un toque a tu restaurante favorito:",
    pwaInstallIOSStep1: "Toca el botón Compartir",
    pwaInstallIOSStep2: 'Desplázate hacia abajo y toca "Añadir a pantalla de inicio"',
    pwaInstallIOSStep3: 'Toca "Añadir" en la esquina superior derecha',

    unavailableItemsTitle: "Algunos platos ya no están disponibles",
    unavailableItemsMessage: "Los siguientes platos de tu pedido ya no están disponibles:",
    removeUnavailableItems: "Eliminar platos no disponibles",
    unavailableItemsRemoved: "Platos no disponibles eliminados",
    unavailableItemsRemovedDesc: "Los platos que ya no están disponibles han sido eliminados de tu carrito",
    // </CHANGE>
  },

  en: {
    // Navigation & General
    restaurantName: "Premium Dominican Cuisine",
    welcome: "Welcome to",
    language: "Language",
    table: "Table",
    subtitle: "Authentic Caribbean cuisine",
    backToHome: "Back to Home",

    tableSelection: "Table Selection",
    tableNumber: "Table Number",
    tableNumberPlaceholder: "Enter table number",
    continueToMenu: "View Menu",
    selectTable: "Select your table to begin",

    search: "Search dishes...",
    categories: {
      all: "All",
      starters: "Starters",
      mains: "Main Courses",
      desserts: "Desserts",
      drinks: "Drinks",
      carnes: "Meats",
    },

    filters: "Filters",
    glutenFree: "Gluten Free",
    vegan: "Vegan",
    spicy: "Spicy",

    addToCart: "Add to Cart",
    choose: "Choose",
    quantity: "Quantity",
    variants: "Variants",
    personalizations: "Customize",
    notes: "Kitchen Notes",
    addNotes: "Add/Edit note",
    hideNotes: "Hide note",
    notesPlaceholder: "Special instructions...",
    allergens: "Allergens",
    price: "Price",
    free: "Free",
    editItem: "Edit Item",
    updateItem: "Update Item",
    addedToCart: "Added to cart",
    maxCharacters: "Max characters",
    readMore: "Read more",
    moreInfo: "More info",
    needMoreInfoAbout: "I need more information about:",
    callWaiter: "Call waiter",
    requestBill: "Request bill",
    rateService: "Rate service",
    rateServiceTitle: "Rate the service",
    rateServiceDesc: "Select the stars to rate your experience",
    rateServiceOffline: "No internet connection. Connect to send your rating.",
    rateServiceCancel: "Cancel",
    rateServiceThanks: "Thank you for your rating!",
    rateServiceImportant: "Your opinion is very important to us",
    rateServiceRedirect: "We will redirect you to Google Reviews so you can share your experience publicly",
    cancel: "Cancel",
    none: "None",
    notAvailableOnline: "Not available for online orders",

    cart: "Cart",
    viewCart: "View Cart",
    emptyCart: "Empty Cart",
    emptyCartMessage: "Add some delicious dishes",
    subtotal: "Subtotal",
    total: "Total",
    clearCart: "Clear Cart",
    confirmOrder: "Confirm Order",
    reviewOrder: "Review Order",

    orderSummary: "Order Summary",
    orderConfirmed: "Order Confirmed!",
    orderConfirmedDesc: "Your order has been sent successfully",
    orderId: "Order ID",
    whatsappOpened: "WhatsApp will open automatically",
    orderWillBeSent: "Your order will be sent to the restaurant",
    whatsappWillOpen: "WhatsApp will open to confirm the order",
    processing: "Processing...",
    confirmAndSend: "Confirm and Send",
    sending: "Sending...",
    orderError: "Error sending order. Please try again.",

    orderSuccessTitle: "Order Placed Successfully!",
    orderSuccessMessage: "Your order has been saved successfully",
    whatsappBenefitsTitle: "Would you like to send your order via WhatsApp?",
    whatsappBenefitsDesc: "By sending your order via WhatsApp you will receive:",
    whatsappBenefit1: "Immediate confirmation from the restaurant",
    whatsappBenefit2: "Real-time updates on your order status",
    whatsappBenefit3: "Direct communication with the restaurant",
    sendViaWhatsApp: "Send via WhatsApp",
    noThanks: "No, thanks",
    continueWithoutWhatsApp: "Continue without WhatsApp",

    noConnection: "No internet connection",
    noConnectionDesc: "Check your WiFi or mobile data",
    connectionRestored: "Connection restored",
    connectionRestoredDesc: "You can continue using the app",
    networkError: "Connection error",
    networkErrorDesc: "No internet connection. Check your WiFi or mobile data.",
    serverError: "Server error",
    serverErrorDesc: "There was a problem with the server. Please try again.",
    callWaiterError: "Could not contact waiter",
    callWaiterErrorOffline: "No connection. Check your internet and try again.",
    requestBillError: "Could not request bill",
    requestBillErrorOffline: "No connection. Check your internet and try again.",
    rateServiceError: "Could not rate service",
    rateServiceErrorOffline: "No connection. Check your internet and try again.",

    allergenNames: {
      Mariscos: "Seafood",
      Gluten: "Gluten",
      lactosa: "Lactose",
      pescado: "Fish",
      "frutos secos": "Nuts",
      huevos: "Eggs",
      soja: "Soy",
      sesamo: "Sesame",
    },

    categoryNames: {
      entrantes: "Starters",
      "primer plato": "First Course",
      "segundo plato": "Second Course",
      principal: "Main Course",
      principales: "Main Courses",
      bebidas: "Drinks",
      postres: "Desserts",
      "menú del día": "Daily Menu",
      "menu del dia": "Daily Menu",
      pizzas: "Pizzas",
      pastas: "Pastas",
      pasta: "Pastas",
      vegano: "Vegan",
      vegetariano: "Vegetarian",
      "gluten free": "Gluten Free",
      "sin gluten": "Gluten Free",
      guarnición: "Side Dish",
      guarnicion: "Side Dish",
      hamburguesas: "Burgers",
      sandwiches: "Sandwiches",
      batidos: "Smoothies",
      zumos: "Juices",
      cafés: "Coffees",
      cafes: "Coffees",
      ensaladas: "Salads",
      ensalada: "Salads",
      carnes: "Meats",
    },

    noResultsFound: "No results found",
    noResultsMessage: "No dishes match your search",
    clearSearch: "Clear search",

    confirmCallWaiter: "Confirm call waiter?",
    confirmCallWaiterDesc: "The waiter will be notified that you need assistance at your table.",
    confirmRequestBill: "Confirm request bill?",
    confirmRequestBillDesc: "The bill will be requested for your table.",
    confirm: "Confirm",

    tip: "Tip",
    noTip: "No tip",
    addTip: "Add tip",
    customTip: "Custom",
    enterCustomAmount: "Enter custom amount",
    customTipPlaceholder: "0.00",
    currency: "$",

    sessionTimer: "Session time",
    sessionExpiring: "Session expiring",
    sessionExpired: "Session expired",
    sessionExpiringWarning: "Your session will expire in 5 minutes",
    sessionExpiredMessage: "Your session has expired",
    sessionExpiredRestaurant: "Please scan the QR code again to continue",
    sessionExpiredOnline: "Request another online order link to continue",
    timeRemaining: "Time remaining",

    // Table validation error messages
    tableNotFoundError: "Table not found",
    tableNotFoundDesc: "Dear user, your request cannot be processed. Please consult with the restaurant staff.",
    tableRequiredError: "Table required",
    tableRequiredDesc: "Cannot process order without a valid table. Please consult with the restaurant staff.",

    // Menu loading error messages
    menuLoadingError: "Error loading menu",
    menuLoadingErrorDesc: "Could not load the menu. Check your internet connection.",
    retryLoading: "Refresh",
    checkingConnection: "Checking connection...",

    // Additional updates
    qrMissing: "QR Code Missing",
    qrMissingDesc: "The QR code parameter is missing. Please scan a valid QR code.",
    qrInvalid: "Invalid QR Code",
    qrInvalidDesc: "The QR code is not valid or has been tampered with. Please contact restaurant staff.",
    tableNotFound: "Table Not Found",
    tableNotFoundDesc:
      "The table associated with this QR code was not found in our system. Please contact restaurant staff.",
    tableNotAvailable: "Table Not Available",
    tableNotAvailableDesc: "This table is currently {status}. Please contact restaurant staff for assistance.",
    configError: "Configuration Error",
    configErrorDesc: "There is a system configuration issue. Please contact restaurant staff.",
    systemError: "System Error",
    systemErrorDesc: "An unexpected error occurred. Please try again or contact restaurant staff.",
    qrErrorInstructions: "Please",
    qrErrorScanAgain: "Scan the QR code from your table again",
    qrErrorAskStaff: "Ask restaurant staff for assistance",
    qrErrorCheckLink: "Verify that the link has not been modified",
    qrErrorRetry: "Retry",

    rateServiceOffline: "No internet connection. Connect to send your rating.",
    rateServiceCancel: "Cancel",
    rateServiceThanks: "Thank you for your rating!",
    rateServiceImportant: "Your opinion is very important to us",
    rateServiceRedirect: "We will redirect you to Google Reviews so you can share your experience publicly",

    featuredDish: "Featured",

    notificationsEnable: "Enable notifications",
    notificationsDisable: "Disable notifications",
    notificationsBlocked: "Notifications blocked",
    notificationsBlockedDesc: "Notifications are blocked in your browser. To enable them, follow these steps:",
    notificationsStep1: "Click on the lock 🔒 or info ℹ️ icon in the address bar",
    notificationsStep2: 'Look for the "Notifications" or "Permissions" option',
    notificationsStep3: 'Change the permission from "Blocked" to "Allow"',
    notificationsStep4: "Reload the page and click the bell icon again",
    notificationsUnderstood: "Understood",
    notificationsActivated: "🔔 Notifications activated",
    notificationsActivatedDesc: "You will receive notifications about offers and news",
    notificationsDeactivated: "🔕 Notifications deactivated",
    notificationsDeactivatedDesc: "You will no longer receive push notifications",
    notificationsError: "❌ Error",
    notificationsErrorDesc: "Could not activate notifications. Please try again.",
    notificationsErrorDeactivate: "Could not deactivate notifications. Please try again.",

    save: "Save",

    payment: "Payment",
    paymentMethod: "Payment Method",
    payNow: "Pay Now",
    processingPayment: "Processing Payment...",
    paymentError: "Error processing payment. Please try again.",
    paymentSuccess: "Payment Successful",
    paymentFailed: "Payment Failed",
    securePayment: "🔒 Secure payment processed by Stripe",
    paymentMinimumAmount: "The minimum amount for online payments is €0.50. Please add more items to your order.",
    continue: "Continue",

    paymentSuccessful: "Payment Successful!",
    paymentSuccessfulDesc: "Your payment has been processed successfully. Your order is confirmed.",
    paymentProcessing: "Payment Processing",
    paymentProcessingDesc:
      "Your payment is being processed. This may take a few moments. We'll notify you when it's confirmed.",
    paymentRequiresNewMethod: "Payment failed. Please try with another payment method.",
    paymentFailedDesc: "We couldn't process your payment. Please try again or use another payment method.",
    pleaseWait: "Please wait...",
    tryAgain: "Try Again",
    backToMenu: "Back to Menu",

    browserOutdated: "Update Your Browser",
    browserOutdatedDesc: "Your browser is outdated and cannot display this application correctly.",
    browserOutdatedAction: "Please update to the latest version to continue.",
    updateBrowser: "Update Browser",
    currentVersion: "Current version",
    requiredVersion: "Required version",
    orHigher: "or higher",

    // PWA installer translations
    pwaInstallTitle: "Install App",
    pwaInstallTitleSecond: "Quick Access to Our App",
    pwaInstallTitleFinal: "Last Chance to Install",
    pwaInstallDesc: "Install our app for a better experience with offline access and faster loading.",
    pwaInstallDescSecond: "Get instant access, offline mode, and faster performance.",
    pwaInstallDescFinal: "One-tap access to order your favorite dishes anytime.",
    pwaInstallNow: "Install Now",
    pwaNeverShow: "Don't show again",
    pwaInstallIOS: "Install this app on your iPhone:",
    pwaInstallIOSSecond: "Get faster access with our app:",
    pwaInstallIOSFinal: "One-tap access to your favorite restaurant:",
    pwaInstallIOSStep1: "Tap the Share button",
    pwaInstallIOSStep2: 'Scroll down and tap "Add to Home Screen"',
    pwaInstallIOSStep3: 'Tap "Add" in the top right',
  },

  de: {
    restaurantName: "Premium Dominikanische Küche",
    welcome: "Willkommen bei",
    language: "Sprache",
    table: "Tisch",
    subtitle: "Authentische karibische Küche",
    backToHome: "Zurück zur Startseite",

    tableSelection: "Tischauswahl",
    tableNumber: "Tischnummer",
    tableNumberPlaceholder: "Tischnummer eingeben",
    continueToMenu: "Menü anzeigen",
    selectTable: "Wählen Sie Ihren Tisch zum Beginnen",

    search: "Gerichte suchen...",
    categories: {
      all: "Alle",
      starters: "Vorspeisen",
      mains: "Hauptgerichte",
      desserts: "Desserts",
      drinks: "Getränke",
      carnes: "Fleischgerichte",
    },

    filters: "Filter",
    glutenFree: "Glutenfrei",
    vegan: "Vegan",
    spicy: "Scharf",

    addToCart: "In den Warenkorb",
    choose: "Wählen",
    quantity: "Menge",
    variants: "Varianten",
    personalizations: "Anpassen",
    notes: "Küchennotizen",
    addNotes: "Notiz hinzufügen/bearbeiten",
    hideNotes: "Notiz ausblenden",
    notesPlaceholder: "Spezielle Anweisungen...",
    allergens: "Allergene",
    price: "Preis",
    free: "Kostenlos",
    editItem: "Artikel bearbeiten",
    updateItem: "Artikel aktualisieren",
    addedToCart: "Zum Warenkorb hinzugefügt",
    maxCharacters: "Max. Zeichen",
    readMore: "Mehr lesen",
    moreInfo: "Mehr Infos",
    needMoreInfoAbout: "Ich benötige mehr Informationen über:",
    callWaiter: "Kellner rufen",
    requestBill: "Rechnung anfordern",
    rateService: "Service bewerten",
    rateServiceTitle: "Service bewerten",
    rateServiceDesc: "Wählen Sie die Sterne, um Ihre Erfahrung zu bewerten",
    rateServiceOffline: "Keine Internetverbindung. Verbinden Sie sich, um Ihre Bewertung zu senden.",
    rateServiceCancel: "Abbrechen",
    rateServiceThanks: "Vielen Dank für Ihre Bewertung!",
    rateServiceImportant: "Ihre Meinung ist uns sehr wichtig",
    rateServiceRedirect: "Wir leiten Sie zu Google Reviews weiter, damit Sie Ihre Erfahrung öffentlich teilen können",
    cancel: "Abbrechen",
    none: "Keine",
    notAvailableOnline: "Nicht verfügbar für Online-Bestellungen",

    cart: "Warenkorb",
    viewCart: "Warenkorb anzeigen",
    emptyCart: "Warenkorb leeren",
    emptyCartMessage: "Fügen Sie köstliche Gerichte hinzu",
    subtotal: "Zwischensumme",
    total: "Gesamt",
    clearCart: "Warenkorb leeren",
    confirmOrder: "Bestellung bestätigen",
    reviewOrder: "Bestellung überprüfen",

    orderSummary: "Bestellübersicht",
    orderConfirmed: "Bestellung bestätigt!",
    orderConfirmedDesc: "Ihre Bestellung wurde erfolgreich gesendet",
    orderId: "Bestell-ID",
    whatsappOpened: "WhatsApp öffnet sich automatisch",
    orderWillBeSent: "Ihre Bestellung wird an das Restaurant gesendet",
    whatsappWillOpen: "WhatsApp öffnet sich zur Bestätigung der Bestellung",
    processing: "Verarbeitung...",
    confirmAndSend: "Bestätigen und Senden",
    sending: "Senden...",
    orderError: "Fehler beim Senden der Bestellung. Bitte versuchen Sie es erneut.",

    orderSuccessTitle: "Bestellung erfolgreich aufgegeben!",
    orderSuccessMessage: "Ihre Bestellung wurde erfolgreich gespeichert",
    whatsappBenefitsTitle: "Möchten Sie Ihre Bestellung per WhatsApp senden?",
    whatsappBenefitsDesc: "Durch das Senden Ihrer Bestellung per WhatsApp erhalten Sie:",
    whatsappBenefit1: "Sofortige Bestätigung vom Restaurant",
    whatsappBenefit2: "Echtzeit-Updates zum Status Ihrer Bestellung",
    whatsappBenefit3: "Direkte Kommunikation mit dem Restaurant",
    sendViaWhatsApp: "Per WhatsApp senden",
    noThanks: "Nein, danke",
    continueWithoutWhatsApp: "Ohne WhatsApp fortfahren",

    noConnection: "Keine Internetverbindung",
    noConnectionDesc: "Überprüfen Sie Ihr WLAN oder mobile Daten",
    connectionRestored: "Verbindung wiederhergestellt",
    connectionRestoredDesc: "Sie können die App weiter verwenden",
    networkError: "Verbindungsfehler",
    networkErrorDesc: "Keine Internetverbindung. Überprüfen Sie Ihr WLAN oder mobile Daten.",
    serverError: "Serverfehler",
    serverErrorDesc: "Es gab ein Problem mit dem Server. Bitte versuchen Sie es erneut.",
    callWaiterError: "Kellner konnte nicht kontaktiert werden",
    callWaiterErrorOffline: "Keine Verbindung. Überprüfen Sie Ihr Internet und versuchen Sie es erneut.",
    requestBillError: "Rechnung konnte nicht angefordert werden",
    requestBillErrorOffline: "Keine Verbindung. Überprüfen Sie Ihr Internet und versuchen Sie es erneut.",
    rateServiceError: "Service konnte nicht bewertet werden",
    rateServiceErrorOffline: "Keine Verbindung. Überprüfen Sie Ihr Internet und versuchen Sie es erneut.",

    allergenNames: {
      Mariscos: "Meeresfrüchte",
      Gluten: "Gluten",
      lactosa: "Laktose",
      pescado: "Fisch",
      "frutos secos": "Nüsse",
      huevos: "Eier",
      soja: "Soja",
      sesamo: "Sesam",
    },

    categoryNames: {
      entrantes: "Vorspeisen",
      "primer plato": "Erster Gang",
      "segundo plato": "Zweiter Gang",
      principal: "Hauptgericht",
      principales: "Hauptgerichte",
      bebidas: "Getränke",
      postres: "Desserts",
      "menú del día": "Tagesmenü",
      "menu del dia": "Tagesmenü",
      pizzas: "Pizzas",
      pastas: "Pasta",
      pasta: "Pasta",
      vegano: "Vegan",
      vegetariano: "Vegetarisch",
      "gluten free": "Glutenfrei",
      "sin gluten": "Glutenfrei",
      guarnición: "Beilage",
      guarnicion: "Beilage",
      hamburguesas: "Burger",
      sandwiches: "Sandwiches",
      batidos: "Smoothies",
      zumos: "Säfte",
      cafés: "Kaffees",
      cafes: "Kaffees",
      ensaladas: "Salate",
      ensalada: "Salate",
      carnes: "Fleischgerichte",
    },

    noResultsFound: "Keine Ergebnisse gefunden",
    noResultsMessage: "Keine Gerichte entsprechen Ihrer Suche",
    clearSearch: "Suche löschen",

    confirmCallWaiter: "Kellner rufen bestätigen?",
    confirmCallWaiterDesc: "Der Kellner wird benachrichtigt, dass Sie Hilfe an Ihrem Tisch benötigen.",
    confirmRequestBill: "Rechnung anfordern bestätigen?",
    confirmRequestBillDesc: "Die Rechnung wird für Ihren Tisch angefordert.",
    confirm: "Bestätigen",

    tip: "Trinkgeld",
    noTip: "Kein Trinkgeld",
    addTip: "Trinkgeld hinzufügen",
    customTip: "Benutzerdefiniert",
    enterCustomAmount: "Benutzerdefinierten Betrag eingeben",
    customTipPlaceholder: "0,00",
    currency: "€",

    sessionTimer: "Sitzungszeit",
    sessionExpiring: "Sitzung läuft ab",
    sessionExpired: "Sitzung abgelaufen",
    sessionExpiringWarning: "Ihre Sitzung läuft in 5 Minuten ab",
    sessionExpiredMessage: "Ihre Sitzung ist abgelaufen",
    sessionExpiredRestaurant: "Bitte scannen Sie den QR-Code erneut, um fortzufahren",
    sessionExpiredOnline: "Fordern Sie einen neuen Online-Bestelllink an, um fortzufahren",
    timeRemaining: "Verbleibende Zeit",

    // Table validation error messages
    tableNotFoundError: "Tisch nicht gefunden",
    tableNotFoundDesc:
      "Sehr geehrter Benutzer, Ihre Anfrage kann nicht bearbeitet werden. Bitte wenden Sie sich an das Restaurantpersonal.",
    tableRequiredError: "Tisch erforderlich",
    tableRequiredDesc:
      "Bestellung kann ohne gültigen Tisch nicht bearbeitet werden. Bitte wenden Sie sich an das Restaurantpersonal.",

    // Menu loading error messages
    menuLoadingError: "Fehler beim Laden des Menüs",
    menuLoadingErrorDesc: "Menü konnte nicht geladen werden. Überprüfen Sie Ihre Internetverbindung.",
    retryLoading: "Aktualisieren",
    checkingConnection: "Verbindung wird überprüft...",

    // Additional updates
    qrMissing: "Code QR Manquant",
    qrMissingDesc: "Le paramètre du code QR est manquant. Veuillez scanner un code QR valide.",
    qrInvalid: "Code QR Invalide",
    qrInvalidDesc: "Le code QR n'est pas valide ou a été altéré. Veuillez contacter le personnel du restaurant.",
    tableNotFound: "Table Non Trouvée",
    tableNotFoundDesc:
      "La table associée à ce code QR n'a pas été trouvée dans notre système. Veuillez contacter le personnel du restaurant.",
    tableNotAvailable: "Table Non Disponible",
    tableNotAvailableDesc:
      "Cette table est actuellement {status}. Veuillez contacter le personnel du restaurant pour obtenir de l'aide.",
    configError: "Erreur de Configuration",
    configErrorDesc: "Il y a un problème de configuration du système. Veuillez contacter le personnel du restaurant.",
    systemError: "Erreur Système",
    systemErrorDesc:
      "Une erreur inattendue s'est produite. Veuillez réessayer ou contacter le personnel du restaurant.",
    qrErrorInstructions: "Bitte",
    qrErrorScanAgain: "Scannen Sie den QR-Code von Ihrem Tisch erneut",
    qrErrorAskStaff: "Fordern Sie bei der Restaurantmitarbeiterhilfe",
    qrErrorCheckLink: "Überprüfen Sie, ob der Link nicht verändert wurde",
    qrErrorRetry: "Wiederholen",

    rateServiceOffline: "Keine Internetverbindung. Verbinden Sie sich, um Ihre Bewertung zu senden.",
    rateServiceCancel: "Abbrechen",
    rateServiceThanks: "Vielen Dank für Ihre Bewertung!",
    rateServiceImportant: "Ihre Meinung ist uns sehr wichtig",
    rateServiceRedirect: "Wir leiten Sie zu Google Reviews weiter, damit Sie Ihre Erfahrung öffentlich teilen können",

    featuredDish: "Empfohlen",

    notificationsEnable: "Benachrichtigungen aktivieren",
    notificationsDisable: "Benachrichtigungen deaktivieren",
    notificationsBlocked: "Benachrichtigungen blockiert",
    notificationsBlockedDesc:
      "Benachrichtigungen sind in Ihrem Browser blockiert. Um sie zu aktivieren, folgen Sie diesen Schritten:",
    notificationsStep1: "Klicken Sie auf das Schloss 🔒 oder Info ℹ️ Symbol in der Adressleiste",
    notificationsStep2: 'Suchen Sie nach der Option "Benachrichtigungen" oder "Berechtigungen"',
    notificationsStep3: 'Ändern Sie die Berechtigung von "Blockiert" zu "Erlauben"',
    notificationsStep4: "Laden Sie die Seite neu und klicken Sie erneut auf das Glockensymbol",
    notificationsUnderstood: "Verstanden",
    notificationsActivated: "🔔 Benachrichtigungen aktiviert",
    notificationsActivatedDesc: "Sie erhalten Benachrichtigungen über Angebote und Neuigkeiten",
    notificationsDeactivated: "🔕 Benachrichtigungen deaktiviert",
    notificationsDeactivatedDesc: "Sie erhalten keine Push-Benachrichtigungen mehr",
    notificationsError: "❌ Fehler",
    notificationsErrorDesc: "Benachrichtigungen konnten nicht aktiviert werden. Bitte versuchen Sie es erneut.",
    notificationsErrorDeactivate: "Benachrichtigungen konnten nicht deaktiviert werden. Bitte versuchen Sie es erneut.",

    save: "Speichern",

    payment: "Zahlung",
    paymentMethod: "Zahlungsmethode",
    payNow: "Jetzt Bezahlen",
    processingPayment: "Zahlung wird verarbeitet...",
    paymentError: "Fehler bei der Zahlungsabwicklung. Bitte versuchen Sie es erneut.",
    paymentSuccess: "Zahlung Erfolgreich",
    paymentFailed: "Zahlung Fehlgeschlagen",
    securePayment: "🔒 Sichere Zahlung über Stripe",
    paymentMinimumAmount:
      "Der Mindestbetrag für Online-Zahlungen beträgt €0,50. Bitte fügen Sie weitere Artikel zu Ihrer Bestellung hinzu.",
    continue: "Fortfahren",

    paymentSuccessful: "Zahlung Erfolgreich!",
    paymentSuccessfulDesc: "Ihre Zahlung wurde erfolgreich verarbeitet. Ihre Bestellung ist bestätigt.",
    paymentProcessing: "Zahlung wird Verarbeitet",
    paymentProcessingDesc:
      "Ihre Zahlung wird verarbeitet. Dies kann einige Momente dauern. Wir benachrichtigen Sie, wenn sie bestätigt ist.",
    paymentRequiresNewMethod: "Zahlung fehlgeschlagen. Bitte versuchen Sie es mit einer anderen Zahlungsmethode.",
    paymentFailedDesc:
      "Wir konnten Ihre Zahlung nicht verarbeiten. Bitte versuchen Sie es erneut oder verwenden Sie eine andere Zahlungsmethode.",
    pleaseWait: "Bitte warten...",
    tryAgain: "Erneut Versuchen",
    backToMenu: "Zurück zum Menü",

    browserOutdated: "Browser Aktualisieren",
    browserOutdatedDesc: "Ihr Browser ist veraltet und kann diese Anwendung nicht korrekt anzeigen.",
    browserOutdatedAction: "Bitte aktualisieren Sie auf die neueste Version, um fortzufahren.",
    updateBrowser: "Browser Aktualisieren",
    currentVersion: "Aktuelle Version",
    requiredVersion: "Erforderliche Version",
    orHigher: "oder höher",

    // PWA installer translations
    pwaInstallTitle: "App installieren",
    pwaInstallTitleSecond: "Schneller Zugriff auf unsere App",
    pwaInstallTitleFinal: "Letzte Chance zur Installation",
    pwaInstallDesc:
      "Installieren Sie unsere App für eine bessere Erfahrung mit Offline-Zugriff und schnellerer Ladezeit.",
    pwaInstallDescSecond: "Erhalten Sie sofortigen Zugriff, Offline-Modus und schnellere Leistung.",
    pwaInstallDescFinal: "Ein Fingertipp, um Ihre Lieblingsgerichte jederzeit zu bestellen.",
    pwaInstallNow: "Jetzt installieren",
    pwaNeverShow: "Nicht mehr anzeigen",
    pwaInstallIOS: "Installieren Sie diese App auf Ihrem iPhone:",
    pwaInstallIOSSecond: "Erhalten Sie schnelleren Zugriff mit unserer App:",
    pwaInstallIOSFinal: "Ein Fingertipp zu Ihrem Lieblingsrestaurant:",
    pwaInstallIOSStep1: "Tippen Sie auf die Teilen-Schaltfläche",
    pwaInstallIOSStep2: "Scrollen Sie nach unten und tippen Sie auf 'Zum Startbildschirm hinzufügen'",
    pwaInstallIOSStep3: "Tippen Sie oben rechts auf 'Hinzufügen'",

    unavailableItemsTitle: "Einige Artikel sind nicht mehr verfügbar",
    unavailableItemsMessage: "Die folgenden Artikel in Ihrer Bestellung sind nicht mehr verfügbar:",
    removeUnavailableItems: "Nicht verfügbare Artikel entfernen",
    unavailableItemsRemoved: "Nicht verfügbare Artikel entfernt",
    unavailableItemsRemovedDesc: "Artikel, die nicht mehr verfügbar sind, wurden aus Ihrem Warenkorb entfernt",
    // </CHANGE>
  },

  fr: {
    // Navigation & General
    restaurantName: "Cuisine Dominicaine Premium",
    welcome: "Bienvenue chez",
    language: "Langue",
    table: "Table",
    subtitle: "Cuisine caribéenne authentique",
    backToHome: "Retour à l'accueil",

    tableSelection: "Sélection de Table",
    tableNumber: "Numéro de Table",
    tableNumberPlaceholder: "Entrez le numéro de table",
    continueToMenu: "Voir le Menu",
    selectTable: "Sélectionnez votre table pour commencer",

    search: "Rechercher des plats...",
    categories: {
      all: "Tout",
      starters: "Entrées",
      mains: "Plats Principaux",
      desserts: "Desserts",
      drinks: "Boissons",
      carnes: "Viandes",
    },

    filters: "Filtres",
    glutenFree: "Sans Gluten",
    vegan: "Végétalien",
    spicy: "Épicé",

    addToCart: "Ajouter au Panier",
    choose: "Choisir",
    quantity: "Quantité",
    variants: "Variantes",
    personalizations: "Personnaliser",
    notes: "Notes de Cuisine",
    addNotes: "Ajouter/Modifier note",
    hideNotes: "Masquer note",
    notesPlaceholder: "Instructions spéciales...",
    allergens: "Allergènes",
    price: "Prix",
    free: "Gratuit",
    editItem: "Modifier l'Article",
    updateItem: "Mettre à jour l'Article",
    addedToCart: "Ajouté au panier",
    maxCharacters: "Max. caractères",
    readMore: "Lire plus",
    moreInfo: "Plus d'infos",
    needMoreInfoAbout: "J'ai besoin de plus d'informations sur:",
    callWaiter: "Appeler le serveur",
    requestBill: "Demander l'addition",
    rateService: "Évaluer le service",
    rateServiceTitle: "Évaluer le service",
    rateServiceDesc: "Sélectionnez les étoiles pour évaluer votre expérience",
    rateServiceOffline: "Pas de connexion Internet. Connectez-vous pour envoyer votre évaluation.",
    rateServiceCancel: "Annuler",
    rateServiceThanks: "Merci pour votre évaluation!",
    rateServiceImportant: "Votre avis est très important pour nous",
    rateServiceRedirect:
      "Nous vous redirigerons vers Google Reviews pour que vous puissiez partager votre expérience publiquement",
    cancel: "Annuler",
    none: "Aucun",
    notAvailableOnline: "Non disponible pour les commandes en ligne",

    cart: "Panier",
    viewCart: "Voir le Panier",
    emptyCart: "Panier Vide",
    emptyCartMessage: "Ajoutez quelques plats délicieux",
    subtotal: "Sous-total",
    total: "Total",
    clearCart: "Vider le Panier",
    confirmOrder: "Confirmer la Commande",
    reviewOrder: "Réviser la Commande",

    orderSummary: "Résumé de la Commande",
    orderConfirmed: "Commande Confirmée!",
    orderConfirmedDesc: "Votre commande a été envoyée avec succès",
    orderId: "ID de Commande",
    whatsappOpened: "WhatsApp s'ouvrira automatiquement",
    orderWillBeSent: "Votre commande sera envoyée au restaurant",
    whatsappWillOpen: "WhatsApp s'ouvrira pour confirmer la commande",
    processing: "Traitement...",
    confirmAndSend: "Confirmer et Envoyer",
    sending: "Envoi...",
    orderError: "Erreur lors de l'envoi de la commande. Veuillez réessayer.",

    orderSuccessTitle: "Commande Passée avec Succès!",
    orderSuccessMessage: "Votre commande a été enregistrée avec succès",
    whatsappBenefitsTitle: "Souhaitez-vous envoyer votre commande via WhatsApp?",
    whatsappBenefitsDesc: "En envoyant votre commande via WhatsApp, vous recevrez:",
    whatsappBenefit1: "Confirmation immédiate du restaurant",
    whatsappBenefit2: "Mises à jour en temps réel sur l'état de votre commande",
    whatsappBenefit3: "Communication directe avec le restaurant",
    sendViaWhatsApp: "Envoyer via WhatsApp",
    noThanks: "Non, merci",
    continueWithoutWhatsApp: "Continuer sans WhatsApp",

    noConnection: "Pas de connexion Internet",
    noConnectionDesc: "Vérifiez votre WiFi ou données mobiles",
    connectionRestored: "Connexion rétablie",
    connectionRestoredDesc: "Vous pouvez continuer à utiliser l'application",
    networkError: "Erreur de connexion",
    networkErrorDesc: "Pas de connexion Internet. Vérifiez votre WiFi ou données mobiles.",
    serverError: "Erreur du serveur",
    serverErrorDesc: "Il y a eu un problème avec le serveur. Veuillez réessayer.",
    callWaiterError: "Impossible de contacter le serveur",
    callWaiterErrorOffline: "Pas de connexion. Vérifiez votre Internet et réessayez.",
    requestBillError: "Impossible de demander l'addition",
    requestBillErrorOffline: "Pas de connexion. Vérifiez votre Internet et réessayez.",
    rateServiceError: "Impossible d'évaluer le service",
    rateServiceErrorOffline: "Pas de connexion. Vérifiez votre Internet et réessayez.",

    allergenNames: {
      Mariscos: "Fruits de mer",
      Gluten: "Gluten",
      lactosa: "Lactose",
      pescado: "Poisson",
      "frutos secos": "Fruits à coque",
      huevos: "Œufs",
      soja: "Soja",
      sesamo: "Sésame",
    },

    categoryNames: {
      entrantes: "Entrées",
      "primer plato": "Premier Plat",
      "segundo plato": "Deuxième Plat",
      principal: "Plat Principal",
      principales: "Plats Principaux",
      bebidas: "Boissons",
      postres: "Desserts",
      "menú del día": "Menu du Jour",
      "menu del dia": "Menu du Jour",
      pizzas: "Pizzas",
      pastas: "Pâtes",
      pasta: "Pâtes",
      vegano: "Végétalien",
      vegetariano: "Végétarien",
      "gluten free": "Sans Gluten",
      "sin gluten": "Sans Gluten",
      guarnición: "Accompagnement",
      guarnicion: "Accompagnement",
      hamburguesas: "Burgers",
      sandwiches: "Sandwiches",
      batidos: "Smoothies",
      zumos: "Jus",
      cafés: "Cafés",
      cafes: "Cafés",
      ensaladas: "Salades",
      ensalada: "Salades",
      carnes: "Viandes",
    },

    noResultsFound: "Aucun résultat trouvé",
    noResultsMessage: "Aucun plat ne correspond à votre recherche",
    clearSearch: "Effacer la recherche",

    confirmCallWaiter: "Confirmer l'appel du serveur?",
    confirmCallWaiterDesc: "Le serveur sera notifié que vous avez besoin d'aide à votre table.",
    confirmRequestBill: "Confirmer la demande d'addition?",
    confirmRequestBillDesc: "L'addition sera demandée pour votre table.",
    confirm: "Confirmer",

    tip: "Pourboire",
    noTip: "Pas de pourboire",
    addTip: "Ajouter un pourboire",
    customTip: "Personnalisé",
    enterCustomAmount: "Entrez le montant personnalisé",
    customTipPlaceholder: "0,00",
    currency: "€",

    sessionTimer: "Temps de session",
    sessionExpiring: "Session expire bientôt",
    sessionExpired: "Session expirée",
    sessionExpiringWarning: "Votre session expirera dans 5 minutes",
    sessionExpiredMessage: "Votre session a expiré",
    sessionExpiredRestaurant: "Veuillez scanner à nouveau le code QR pour continuer",
    sessionExpiredOnline: "Demandez un autre lien de commande en ligne pour continuer",
    timeRemaining: "Temps restant",

    // Table validation error messages
    tableNotFoundError: "Table introuvable",
    tableNotFoundDesc:
      "Cher utilisateur, votre demande ne peut pas être traitée. Veuillez consulter le personnel du restaurant.",
    tableRequiredError: "Table requise",
    tableRequiredDesc:
      "Impossible de traiter la commande sans une table valide. Veuillez consulter le personnel du restaurant.",

    // Menu loading error messages
    menuLoadingError: "Erreur de chargement du menu",
    menuLoadingErrorDesc: "Impossible de charger le menu. Vérifiez votre connexion Internet.",
    retryLoading: "Actualiser",
    checkingConnection: "Vérification de la connexion...",

    // Additional updates
    qrMissing: "Code QR Manquant",
    qrMissingDesc: "Le paramètre du code QR est manquant. Veuillez scanner un code QR valide.",
    qrInvalid: "Code QR Invalide",
    qrInvalidDesc: "Le code QR n'est pas valide ou a été altéré. Veuillez contacter le personnel du restaurant.",
    tableNotFound: "Table Non Trouvée",
    tableNotFoundDesc:
      "La table associée à ce code QR n'a pas été trouvée dans notre système. Veuillez contacter le personnel du restaurant.",
    tableNotAvailable: "Table Non Disponible",
    tableNotAvailableDesc: "Cette table est actuellement {status}. Veuillez contacter le personnel du restaurant.",
    configError: "Erreur de Configuration",
    configErrorDesc: "Il y a un problème de configuration du système. Veuillez contacter le personnel du restaurant.",
    systemError: "Erreur Système",
    systemErrorDesc:
      "Une erreur inattendue s'est produite. Veuillez réessayer ou contacter le personnel du restaurant.",
    qrErrorInstructions: "Veuillez",
    qrErrorScanAgain: "Scanner à nouveau le code QR de votre table",
    qrErrorAskStaff: "Demander de l'aide au personnel du restaurant",
    qrErrorCheckLink: "Vérifier que le lien n'a pas été modifié",
    qrErrorRetry: "Réessayer",

    rateServiceOffline: "Pas de connexion Internet. Connectez-vous pour envoyer votre évaluation.",
    rateServiceCancel: "Annuler",
    rateServiceThanks: "Merci pour votre évaluation!",
    rateServiceImportant: "Votre avis est très important pour nous",
    rateServiceRedirect:
      "Nous vous redirigerons vers Google Reviews pour que vous puissiez partager votre expérience publiquement",

    featuredDish: "Vedette",

    notificationsEnable: "Activer les notifications",
    notificationsDisable: "Désactiver les notifications",
    notificationsBlocked: "Notifications bloquées",
    notificationsBlockedDesc:
      "Les notifications sont bloquées dans votre navigateur. Pour les activer, suivez ces étapes:",
    notificationsStep1: "Cliquez sur l'icône de cadenas 🔒 ou d'information ℹ️ dans la barre d'adresse",
    notificationsStep2: 'Recherchez l\'option "Notifications" ou "Autorisations"',
    notificationsStep3: 'Changez l\'autorisation de "Bloqué" à "Autoriser"',
    notificationsStep4: "Rechargez la page et cliquez à nouveau sur l'icône de cloche",
    notificationsUnderstood: "Compris",
    notificationsActivated: "🔔 Notifications activées",
    notificationsActivatedDesc: "Vous recevrez des notifications sur les offres et les nouveautés",
    notificationsDeactivated: "🔕 Notifications désactivées",
    notificationsDeactivatedDesc: "Vous ne recevrez plus de notifications push",
    notificationsError: "❌ Erreur",
    notificationsErrorDesc: "Impossible d'activer les notifications. Veuillez réessayer.",
    notificationsErrorDeactivate: "Impossible de désactiver les notifications. Veuillez réessayer.",

    save: "Enregistrer",

    payment: "Paiement",
    paymentMethod: "Méthode de Paiement",
    payNow: "Payer Maintenant",
    processingPayment: "Traitement du Paiement...",
    paymentError: "Erreur lors du traitement du paiement. Veuillez réessayer.",
    paymentSuccess: "Paiement Réussi",
    paymentFailed: "Paiement Échoué",
    securePayment: "🔒 Paiement sécurisé traité par Stripe",
    paymentMinimumAmount:
      "Le montant minimum pour les paiements en ligne est de €0,50. Veuillez ajouter plus d'articles à votre commande.",
    continue: "Continuer",

    paymentSuccessful: "Paiement Réussi!",
    paymentSuccessfulDesc: "Votre paiement a été traité avec succès. Votre commande est confirmée.",
    paymentProcessing: "Paiement en Cours",
    paymentProcessingDesc:
      "Votre paiement est en cours de traitement. Cela peut prendre quelques instants. Nous vous informerons lorsqu'il sera confirmé.",
    paymentRequiresNewMethod: "Le paiement a échoué. Veuillez essayer avec une autre méthode de paiement.",
    paymentFailedDesc:
      "Nous n'avons pas pu traiter votre paiement. Veuillez réessayer ou utiliser une autre méthode de paiement.",
    pleaseWait: "Veuillez patienter...",
    tryAgain: "Réessayer",
    backToMenu: "Retour au Menu",

    browserOutdated: "Mettez à Jour Votre Navigateur",
    browserOutdatedDesc: "Votre navigateur est obsolète et ne peut pas afficher cette application correctement.",
    browserOutdatedAction: "Veuillez mettre à jour vers la dernière version pour continuer.",
    updateBrowser: "Mettre à Jour le Navigateur",
    currentVersion: "Version actuelle",
    requiredVersion: "Version requise",
    orHigher: "ou supérieure",

    // PWA installer translations
    pwaInstallTitle: "Installer l'application",
    pwaInstallTitleSecond: "Accès rapide à notre application",
    pwaInstallTitleFinal: "Dernière chance d'installer",
    pwaInstallDesc:
      "Installez notre application pour une meilleure expérience avec accès hors ligne et chargement plus rapide.",
    pwaInstallDescSecond: "Obtenez un accès instantané, un mode hors ligne et des performances plus rapides.",
    pwaInstallDescFinal: "Accès en un clic pour commander vos plats préférés à tout moment.",
    pwaInstallNow: "Installer maintenant",
    pwaNeverShow: "Ne plus afficher",
    pwaInstallIOS: "Installez cette application sur votre iPhone :",
    pwaInstallIOSSecond: "Obtenez un accès plus rapide avec notre application :",
    pwaInstallIOSFinal: "Accès en un clic à votre restaurant préféré :",
    pwaInstallIOSStep1: "Appuyez sur le bouton Partager",
    pwaInstallIOSStep2: "Faites défiler vers le bas et appuyez sur \"Ajouter à l'écran d'accueil\"",
    pwaInstallIOSStep3: 'Appuyez sur "Ajouter" en haut à droite',

    unavailableItemsTitle: "Certains articles ne sont plus disponibles",
    unavailableItemsMessage: "Les articles suivants de votre commande ne sont plus disponibles :",
    removeUnavailableItems: "Supprimer les articles indisponibles",
    unavailableItemsRemoved: "Articles indisponibles supprimés",
    unavailableItemsRemovedDesc: "Les articles qui ne sont plus disponibles ont été supprimés de votre panier",
    // </CHANGE>
  },

  zh: {
    // Navigation & General
    restaurantName: "高级多米尼加料理",
    welcome: "欢迎来到",
    language: "语言",
    table: "桌子",
    subtitle: "正宗加勒比海料理",
    backToHome: "返回首页",

    tableSelection: "选择桌子",
    tableNumber: "桌号",
    tableNumberPlaceholder: "输入桌号",
    continueToMenu: "查看菜单",
    selectTable: "选择您的桌子开始",

    search: "搜索菜品...",
    categories: {
      all: "全部",
      starters: "开胃菜",
      mains: "主菜",
      desserts: "甜品",
      drinks: "饮品",
      carnes: "肉类",
    },

    filters: "筛选",
    glutenFree: "无麸质",
    vegan: "素食",
    spicy: "辣味",

    addToCart: "加入购物车",
    choose: "选择",
    quantity: "数量",
    variants: "变化",
    personalizations: "定制",
    notes: "厨房备注",
    addNotes: "添加/编辑备注",
    hideNotes: "隐藏备注",
    notesPlaceholder: "特殊说明...",
    allergens: "过敏原",
    price: "价格",
    free: "免费",
    editItem: "编辑项目",
    updateItem: "更新项目",
    addedToCart: "已加入购物车",
    maxCharacters: "最大字符数",
    readMore: "阅读更多",
    moreInfo: "更多信息",
    needMoreInfoAbout: "我需要更多关于以下信息：",
    callWaiter: "呼叫服务员",
    requestBill: "请求账单",
    rateService: "评价服务",
    rateServiceTitle: "评价服务",
    rateServiceDesc: "选择星星来评价您的体验",
    rateServiceOffline: "无网络连接。连接以发送您的评价。",
    rateServiceCancel: "取消",
    rateServiceThanks: "感谢您的评价！",
    rateServiceImportant: "您的意见对我们非常重要",
    rateServiceRedirect: "我们将重定向您到Google评论，以便您可以公开分享您的体验",
    cancel: "取消",
    none: "无",
    notAvailableOnline: "在线订单不可用",

    cart: "购物车",
    viewCart: "查看购物车",
    emptyCart: "清空购物车",
    emptyCartMessage: "添加一些美味菜品",
    subtotal: "小计",
    total: "总计",
    clearCart: "清空购物车",
    confirmOrder: "确认订单",
    reviewOrder: "查看订单",

    orderSummary: "订单摘要",
    orderConfirmed: "订单已确认！",
    orderConfirmedDesc: "您的订单已成功发送",
    orderId: "订单号",
    whatsappOpened: "WhatsApp将自动打开",
    orderWillBeSent: "您的订单将发送到餐厅",
    whatsappWillOpen: "WhatsApp将打开以确认订单",
    processing: "处理中...",
    confirmAndSend: "确认并发送",
    sending: "发送中...",
    orderError: "发送订单时出错。请重试。",

    orderSuccessTitle: "订单提交成功！",
    orderSuccessMessage: "您的订单已成功保存",
    whatsappBenefitsTitle: "您想通过WhatsApp发送订单吗？",
    whatsappBenefitsDesc: "通过WhatsApp发送订单，您将获得：",
    whatsappBenefit1: "餐厅的即时确认",
    whatsappBenefit2: "订单状态的实时更新",
    whatsappBenefit3: "与餐厅的直接沟通",
    sendViaWhatsApp: "通过WhatsApp发送",
    noThanks: "不用了，谢谢",
    continueWithoutWhatsApp: "不使用WhatsApp继续",

    noConnection: "无网络连接",
    noConnectionDesc: "检查您的WiFi或移动数据",
    connectionRestored: "连接已恢复",
    connectionRestoredDesc: "您可以继续使用应用程序",
    networkError: "连接错误",
    networkErrorDesc: "无网络连接。检查您的WiFi或移动数据。",
    serverError: "服务器错误",
    serverErrorDesc: "服务器出现问题。请重试。",
    callWaiterError: "无法联系服务员",
    callWaiterErrorOffline: "无连接。检查您的网络并重试。",
    requestBillError: "无法请求账单",
    requestBillErrorOffline: "无连接。检查您的网络并重试。",
    rateServiceError: "无法评价服务",
    rateServiceErrorOffline: "无连接。检查您的网络并重试。",

    allergenNames: {
      Mariscos: "海鲜",
      Gluten: "麸质",
      lactosa: "乳糖",
      pescado: "鱼类",
      "frutos secos": "坚果",
      huevos: "鸡蛋",
      soja: "大豆",
      sesamo: "芝麻",
    },

    categoryNames: {
      entrantes: "开胃菜",
      "primer plato": "第一道菜",
      "segundo plato": "第二道菜",
      principal: "主菜",
      principales: "主菜",
      bebidas: "饮品",
      postres: "甜品",
      "menú del día": "每日菜单",
      "menu del dia": "每日菜单",
      pizzas: "披萨",
      pastas: "意大利面",
      pasta: "意大利面",
      vegano: "纯素",
      vegetariano: "素食",
      "gluten free": "无麸质",
      "sin gluten": "无麸质",
      guarnición: "配菜",
      guarnicion: "配菜",
      hamburguesas: "汉堡",
      sandwiches: "三明治",
      batidos: "奶昔",
      zumos: "果汁",
      cafés: "咖啡",
      cafes: "咖啡",
      ensaladas: "沙拉",
      ensalada: "沙拉",
      carnes: "肉类",
    },

    noResultsFound: "未找到结果",
    noResultsMessage: "没有菜品符合您的搜索",
    clearSearch: "清除搜索",

    confirmCallWaiter: "¿Confirmar llamada al camarero?",
    confirmCallWaiterDesc: "Se notificará al camarero que necesita asistencia en su mesa.",
    confirmRequestBill: "¿Confirmar solicitud de cuenta?",
    confirmRequestBillDesc: "Se solicitará la cuenta para su mesa.",
    confirm: "Confirmar",

    tip: "Propina",
    noTip: "Sin propina",
    addTip: "Añadir propina",
    customTip: "Personalizada",
    enterCustomAmount: "Ingrese cantidad personalizada",
    customTipPlaceholder: "0.00",
    currency: "€",

    sessionTimer: "Tiempo de sesión",
    sessionExpiring: "Sesión por expirar",
    sessionExpired: "Sesión expirada",
    sessionExpiringWarning: "Su sesión expirará en 5 minutos",
    sessionExpiredMessage: "Su sesión ha expirado",
    sessionExpiredRestaurant: "Debe escanear nuevamente el código QR para continuar",
    sessionExpiredOnline: "Solicite otro enlace de pedido online para continuar",
    timeRemaining: "Tiempo restante",

    // Table validation error messages
    tableNotFoundError: "Mesa no encontrada",
    tableNotFoundDesc:
      "Estimado/a usuario, su solicitud no puede ser procesada. Por favor, consulte con el personal del restaurante.",
    tableRequiredError: "Mesa requerida",
    tableRequiredDesc:
      "No se puede procesar el pedido sin una mesa válida. Por favor, consulte con el personal del restaurante.",

    // Menu loading error messages
    menuLoadingError: "Error al cargar el menú",
    menuLoadingErrorDesc: "No se pudo cargar el menú. Verifica tu conexión a internet.",
    retryLoading: "Actualizar",
    checkingConnection: "Verificando conexión...",

    // Additional updates
    qrMissing: "Código QR Faltante",
    qrMissingDesc: "Falta el parámetro del código QR. Por favor, escanee un código QR válido.",
    qrInvalid: "Código QR Inválido",
    qrInvalidDesc: "El código QR no es válido o ha sido alterado. Por favor, consulte con el personal del restaurante.",
    tableNotFound: "Mesa No Encontrada",
    tableNotFoundDesc:
      "La mesa asociada con este código QR no fue encontrada en nuestro sistema. Por favor, consulte con el personal del restaurante.",
    tableNotAvailable: "Mesa No Disponible",
    tableNotAvailableDesc: "Esta mesa está actualmente {status}. Por favor, consulte con el personal del restaurante.",
    configError: "Error de Configuración",
    configErrorDesc:
      "Hay un problema de configuración del sistema. Por favor, consulte con el personal del restaurante.",
    systemError: "Error del Sistema",
    systemErrorDesc:
      "Ocurrió un error inesperado. Por favor, intente nuevamente o consulte con el personal del restaurante.",
    qrErrorInstructions: "Por favor",
    qrErrorScanAgain: "Escanee nuevamente el código QR de su mesa",
    qrErrorAskStaff: "Solicite ayuda al personal del restaurante",
    qrErrorCheckLink: "Verifique que el enlace no haya sido modificado",
    qrErrorRetry: "Reintentar",

    rateServiceOffline: "Sin conexión a Internet. Conecta para enviar tu valoración.",
    rateServiceCancel: "Cancelar",
    rateServiceThanks: "¡Gracias por tu valoración!",
    rateServiceImportant: "Tu opinión es muy importante para nosotros",
    rateServiceRedirect: "Te redirigiremos a Google Reviews para que puedas compartir tu experiencia públicamente",

    featuredDish: "Estrella",

    notificationsEnable: "Activar notificaciones",
    notificationsDisable: "Desactivar notificaciones",
    notificationsBlocked: "Notificaciones bloqueadas",
    notificationsBlockedDesc:
      "Las notificaciones están bloqueadas en tu navegador. Para activarlas, sigue estos pasos:",
    notificationsStep1: "Haz clic en el icono de candado 🔒 o información ℹ️ en la barra de direcciones",
    notificationsStep2: 'Busca la opción "Notificaciones" o "Permisos"',
    notificationsStep3: 'Cambia el permiso de "Bloqueado" a "Permitir"',
    notificationsStep4: "Recarga la página y vuelve a hacer clic en la campanita",
    notificationsUnderstood: "Entendido",
    notificationsActivated: "🔔 Notificaciones activadas",
    notificationsActivatedDesc: "Recibirás notificaciones sobre ofertas y novedades",
    notificationsDeactivated: "🔕 Notificaciones desactivadas",
    notificationsDeactivatedDesc: "Ya no recibirás notificaciones push",
    notificationsError: "❌ Error",
    notificationsErrorDesc: "No se pudieron activar las notificaciones. Inténtalo de nuevo.",
    notificationsErrorDeactivate: "No se pudieron desactivar las notificaciones. Inténtalo de nuevo.",

    save: "Guardar",

    payment: "Pago",
    paymentMethod: "Método de Pago",
    payNow: "Pagar Ahora",
    processingPayment: "Procesando Pago...",
    paymentError: "Error al procesar el pago. Por favor, inténtalo nuevamente.",
    paymentSuccess: "Pago Exitoso",
    paymentFailed: "Pago Fallido",
    securePayment: "🔒 Pago seguro procesado por Stripe",
    paymentMinimumAmount: "El monto mínimo para pagos online es €0.50. Por favor, agrega más artículos a tu pedido.",
    continue: "Continuar",

    paymentSuccessful: "¡Pago Exitoso!",
    paymentSuccessfulDesc: "Tu pago ha sido procesado correctamente. Tu pedido está confirmado.",
    paymentProcessing: "Pago en Proceso",
    paymentProcessingDesc:
      "Tu pago está siendo procesado. Esto puede tomar unos momentos. Te notificaremos cuando esté confirmado.",
    paymentRequiresNewMethod: "El pago falló. Por favor intenta con otro método de pago.",
    paymentFailedDesc: "No se pudo procesar tu pago. Por favor, intenta nuevamente o usa otro método de pago.",
    pleaseWait: "Por favor espera...",
    tryAgain: "Intentar de Nuevo",
    backToMenu: "Volver al Menú",

    browserOutdated: "Actualiza tu Navegador",
    browserOutdatedDesc: "Tu navegador está desactualizado y no puede mostrar esta aplicación correctamente.",
    browserOutdatedAction: "Por favor, actualiza a la última versión para continuar.",
    updateBrowser: "Actualizar Navegador",
    currentVersion: "Versión actual",
    requiredVersion: "Versión requerida",
    orHigher: "o superior",

    // PWA installer translations
    pwaInstallTitle: "Instalar App",
    pwaInstallTitleSecond: "Acceso Rápido a Nuestra App",
    pwaInstallTitleFinal: "Última Oportunidad para Instalar",
    pwaInstallDesc: "Instala nuestra app para una mejor experiencia con acceso offline y carga más rápida.",
    pwaInstallDescSecond: "Obtén acceso instantáneo, modo offline y rendimiento más rápido.",
    pwaInstallDescFinal: "Acceso con un toque para pedir tus platos favoritos en cualquier momento.",
    pwaInstallNow: "Instalar Ahora",
    pwaNeverShow: "No mostrar más",
    pwaInstallIOS: "Instala esta app en tu iPhone:",
    pwaInstallIOSSecond: "Obtén acceso más rápido con nuestra app:",
    pwaInstallIOSFinal: "Acceso con un toque a tu restaurante favorito:",
    pwaInstallIOSStep1: "Toca el botón Compartir",
    pwaInstallIOSStep2: 'Desplázate hacia abajo y toca "Añadir a pantalla de inicio"',
    pwaInstallIOSStep3: 'Toca "Añadir" en la esquina superior derecha',

    unavailableItemsTitle: "某些物品不再可用",
    unavailableItemsMessage: "您订单中的以下物品不再可用：",
    removeUnavailableItems: "删除不可用物品",
    unavailableItemsRemoved: "不可用物品已删除",
    unavailableItemsRemovedDesc: "不再可用的物品已从您的购物车中删除",
    // </CHANGE>
  },
} as const

export function useTranslation(locale: Locale) {
  return {
    t: translations[locale],
    formatPrice: (price: number) => {
      const currency = translations[locale].currency
      const formatted = price.toFixed(2)
      return locale === "es" || locale === "de" || locale === "fr"
        ? `${formatted}${currency}`
        : `${currency}${formatted}`
    },
  }
}

export function useI18n(locale: Locale) {
  const t = (key: string) => {
    const keys = key.split(".")
    let value: any = translations[locale]

    for (const k of keys) {
      value = value?.[k]
    }

    return value || key
  }

  return {
    t,
    formatPrice: (price: number) => {
      const currency = translations[locale].currency
      const formatted = price.toFixed(2)
      return locale === "es" || locale === "de" || locale === "fr"
        ? `${formatted}${currency}`
        : `${currency}${formatted}`
    },
  }
}

export function translateAllergen(allergen: string, locale: Locale): string {
  const allergenNames = translations[locale].allergenNames as Record<string, string>
  return allergenNames[allergen] || allergen
}

export function translateCategory(category: string, locale: Locale): string {
  console.log("[v0] translateCategory called:", { category, locale })

  const normalizedCategory = category.toLowerCase().trim()
  console.log("[v0] translateCategory normalized:", normalizedCategory)

  const categoryNames = translations[locale].categoryNames as Record<string, string>

  // Try exact match first
  if (categoryNames[normalizedCategory]) {
    console.log("[v0] translateCategory found exact match:", categoryNames[normalizedCategory])
    return categoryNames[normalizedCategory]
  }

  // Try removing trailing 's' for singular/plural variations
  const singularCategory = normalizedCategory.endsWith("s") ? normalizedCategory.slice(0, -1) : normalizedCategory

  if (categoryNames[singularCategory]) {
    console.log("[v0] translateCategory found singular match:", categoryNames[singularCategory])
    return categoryNames[singularCategory]
  }

  // Try adding 's' for plural variations
  const pluralCategory = normalizedCategory + "s"
  if (categoryNames[pluralCategory]) {
    console.log("[v0] translateCategory found plural match:", categoryNames[pluralCategory])
    return categoryNames[pluralCategory]
  }

  const categoryMap: Record<string, string> = {
    principal: "principales",
    entrante: "entrantes",
    postre: "postres",
    bebida: "bebidas",
    carne: "carnes",
    starter: "entrantes",
    starters: "entrantes",
    main: "principales",
    mains: "principales",
    dessert: "postres",
    desserts: "postres",
    drink: "bebidas",
    drinks: "bebidas",
    meat: "carnes",
    meats: "carnes",
  }

  const mappedCategory = categoryMap[normalizedCategory]
  if (mappedCategory && categoryNames[mappedCategory]) {
    console.log("[v0] translateCategory found mapped match:", categoryNames[mappedCategory])
    return categoryNames[mappedCategory]
  }

  // Return original category if no translation found
  console.log("[v0] translateCategory no match found, returning original:", category)
  return category
}

export function translateDishDescription(description: string, locale: Locale): string {
  // For now, return original description since dishes are only in Spanish
  // In the future, this could be expanded to support multi-language descriptions
  return description
}

export function t(locale: Locale, key: string): string {
  const keys = key.split(".")
  let value: any = translations[locale]

  for (const k of keys) {
    value = value?.[k]
  }

  return value || key
}

export function getTranslations(locale: "en" | "es" | "fr") {
  const messages = {
    en: {
      qrMissing: "QR Code Missing",
      qrMissingDesc: "The QR code parameter is missing. Please scan a valid QR code.",
      qrInvalid: "Invalid QR Code",
      qrInvalidDesc: "The QR code is not valid or has been tampered with. Please contact restaurant staff.",
      tableNotFound: "Table Not Found",
      tableNotFoundDesc:
        "The table associated with this QR code was not found in our system. Please contact restaurant staff.",
      tableNotAvailable: "Table Not Available",
      tableNotAvailableDesc: "This table is currently {status}. Please contact restaurant staff for assistance.",
      configError: "Configuration Error",
      configErrorDesc: "There is a system configuration issue. Please contact restaurant staff.",
      systemError: "System Error",
      systemErrorDesc: "An unexpected error occurred. Please try again or contact restaurant staff.",
      qrErrorInstructions: "Please",
      qrErrorScanAgain: "Scan the QR code from your table again",
      qrErrorAskStaff: "Ask restaurant staff for assistance",
      qrErrorCheckLink: "Verify that the link has not been modified",
      qrErrorRetry: "Retry",
    },
    es: {
      qrMissing: "Código QR Faltante",
      qrMissingDesc: "Falta el parámetro del código QR. Por favor, escanee un código QR válido.",
      qrInvalid: "Código QR Inválido",
      qrInvalidDesc:
        "El código QR no es válido o ha sido alterado. Por favor, consulte con el personal del restaurante.",
      tableNotFound: "Mesa No Encontrada",
      tableNotFoundDesc:
        "La mesa asociada con este código QR no fue encontrada en nuestro sistema. Por favor, consulte con el personal del restaurante.",
      tableNotAvailable: "Mesa No Disponible",
      tableNotAvailableDesc:
        "Esta mesa está actualmente {status}. Por favor, consulte con el personal del restaurante.",
      configError: "Error de Configuración",
      configErrorDesc:
        "Hay un problema de configuración del sistema. Por favor, consulte con el personal del restaurante.",
      systemError: "Error del Sistema",
      systemErrorDesc:
        "Ocurrió un error inesperado. Por favor, intente nuevamente o consulte con el personal del restaurante.",
      qrErrorInstructions: "Por favor",
      qrErrorScanAgain: "Escanee nuevamente el código QR de su mesa",
      qrErrorAskStaff: "Solicite ayuda al personal del restaurante",
      qrErrorCheckLink: "Verifique que el enlace no haya sido modificado",
      qrErrorRetry: "Reintentar",
    },
    fr: {
      qrMissing: "Code QR Manquant",
      qrMissingDesc: "Le paramètre du code QR est manquant. Veuillez scanner un code QR valide.",
      qrInvalid: "Code QR Invalide",
      qrInvalidDesc: "Le code QR n'est pas valide ou a été altéré. Veuillez contacter le personnel du restaurant.",
      tableNotFound: "Table Non Trouvée",
      tableNotFoundDesc:
        "La table associée à ce code QR n'a pas été trouvée dans notre système. Veuillez contacter le personnel du restaurant.",
      tableNotAvailable: "Table Non Disponible",
      tableNotAvailableDesc: "Cette table est actuellement {status}. Veuillez contacter le personnel du restaurant.",
      configError: "Erreur de Configuration",
      configErrorDesc: "Il y a un problème de configuration du système. Veuillez contacter le personnel du restaurant.",
      systemError: "Erreur Système",
      systemErrorDesc:
        "Une erreur inattendue s'est produite. Veuillez réessayer ou contacter le personnel du restaurant.",
      qrErrorInstructions: "Veuillez",
      qrErrorScanAgain: "Scanner à nouveau le code QR de votre table",
      qrErrorAskStaff: "Demander de l'aide au personnel du restaurant",
      qrErrorCheckLink: "Vérifier que le lien n'a pas été modifié",
      qrErrorRetry: "Réessayer",
    },
  }

  return messages[locale] || messages.en
}
