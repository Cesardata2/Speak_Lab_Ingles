/* Speak Lab — conversaciones guiadas (contenido propio). A = la app, B = tú */
(function () {
  var EP = (window.EP = window.EP || {});
  EP.dialogs = [
    { id: "saludo", title: "Conocer a alguien", emoji: "👋", desc: "Presentarte en una reunión.", lines: [
      ["A", "Hi! I'm Emma. What's your name?", "¡Hola! Soy Emma. ¿Cómo te llamas?"],
      ["B", "Hi, Emma. My name is Cesar.", "Hola, Emma. Me llamo Cesar."],
      ["A", "Nice to meet you, Cesar. Where are you from?", "Mucho gusto, Cesar. ¿De dónde eres?"],
      ["B", "Nice to meet you too. I am from Lima, Peru.", "Igualmente. Soy de Lima, Perú."],
      ["A", "Oh, cool! What do you do?", "¡Qué bien! ¿A qué te dedicas?"],
      ["B", "I am a student. I study business.", "Soy estudiante. Estudio administración."],
      ["A", "That's great. Your English is good!", "Genial. ¡Tu inglés es bueno!"],
      ["B", "Thank you. I am learning every day.", "Gracias. Estoy aprendiendo cada día."]] },
    { id: "cafe", title: "Pedir en una cafetería", emoji: "☕", desc: "Pedir, preguntar el precio y pagar.", lines: [
      ["A", "Good morning! What would you like?", "¡Buenos días! ¿Qué desea?"],
      ["B", "Good morning. I would like a coffee, please.", "Buenos días. Quisiera un café, por favor."],
      ["A", "Sure. Small or large?", "Claro. ¿Pequeño o grande?"],
      ["B", "Large, please. With milk.", "Grande, por favor. Con leche."],
      ["A", "Anything else?", "¿Algo más?"],
      ["B", "No, thank you. How much is it?", "No, gracias. ¿Cuánto es?"],
      ["A", "It's four dollars.", "Son cuatro dólares."],
      ["B", "Here you are. Can I pay by card?", "Aquí tiene. ¿Puedo pagar con tarjeta?"],
      ["A", "Of course. Have a nice day!", "Por supuesto. ¡Que tenga un buen día!"],
      ["B", "Thanks, you too.", "Gracias, igualmente."]] },
    { id: "calle", title: "Preguntar una dirección", emoji: "🧭", desc: "Encontrar un lugar en la ciudad.", lines: [
      ["B", "Excuse me. Where is the bank?", "Disculpe. ¿Dónde está el banco?"],
      ["A", "The bank? Go straight ahead and turn left.", "¿El banco? Siga derecho y gire a la izquierda."],
      ["B", "Is it far from here?", "¿Está lejos de aquí?"],
      ["A", "No, it's near. About five minutes walking.", "No, está cerca. Unos cinco minutos caminando."],
      ["B", "Thank you very much.", "Muchas gracias."],
      ["A", "You're welcome!", "¡De nada!"]] },
    { id: "hotel", title: "Llegar al hotel", emoji: "🏨", desc: "Hacer el check-in.", lines: [
      ["A", "Good evening. How can I help you?", "Buenas noches. ¿En qué puedo ayudarle?"],
      ["B", "Good evening. I have a reservation.", "Buenas noches. Tengo una reserva."],
      ["A", "What's your name, please?", "¿Su nombre, por favor?"],
      ["B", "Cesar Sanchez.", "Cesar Sánchez."],
      ["A", "Here it is. Can I see your passport?", "Aquí está. ¿Puedo ver su pasaporte?"],
      ["B", "Sure, here you are.", "Claro, aquí tiene."],
      ["A", "Your room is on the third floor. Here is your key.", "Su habitación está en el tercer piso. Aquí está su llave."],
      ["B", "Thank you. What time is breakfast?", "Gracias. ¿A qué hora es el desayuno?"],
      ["A", "From seven to ten.", "De siete a diez."]] },
    { id: "trabajo", title: "En el trabajo", emoji: "💼", desc: "Hablar con un compañero sobre una tarea.", lines: [
      ["A", "Hi! Are you busy?", "¡Hola! ¿Estás ocupado?"],
      ["B", "A little. I am working on a report.", "Un poco. Estoy trabajando en un informe."],
      ["A", "When is the deadline?", "¿Cuándo es la fecha límite?"],
      ["B", "It is on Friday.", "Es el viernes."],
      ["A", "Do you need help?", "¿Necesitas ayuda?"],
      ["B", "Yes, please. Can you send me the data?", "Sí, por favor. ¿Puedes enviarme los datos?"],
      ["A", "Sure, I'll send it now.", "Claro, te los envío ahora."],
      ["B", "Thank you for your help.", "Gracias por tu ayuda."]] },
    { id: "tienda", title: "Comprar ropa", emoji: "🛍️", desc: "Pedir una talla y probarte algo.", lines: [
      ["A", "Hello! Can I help you?", "¡Hola! ¿Le puedo ayudar?"],
      ["B", "Yes, I am looking for a jacket.", "Sí, estoy buscando una chaqueta."],
      ["A", "What size are you?", "¿Qué talla es usted?"],
      ["B", "Medium, I think. Can I try it on?", "Mediana, creo. ¿Me la puedo probar?"],
      ["A", "Of course. The fitting room is there.", "Claro. El probador está allí."],
      ["B", "It is a little big. Do you have a smaller size?", "Está un poco grande. ¿Tiene una talla más pequeña?"],
      ["A", "Yes, here you are.", "Sí, aquí tiene."],
      ["B", "Perfect. I will take it.", "Perfecto. Me la llevo."]] },
    { id: "doctor", title: "En el médico", emoji: "🩺", desc: "Explicar cómo te sientes.", lines: [
      ["A", "Hello. What's the problem?", "Hola. ¿Cuál es el problema?"],
      ["B", "I do not feel well. I have a headache.", "No me siento bien. Me duele la cabeza."],
      ["A", "Do you have a fever?", "¿Tiene fiebre?"],
      ["B", "Yes, a little. And I have a cough.", "Sí, un poco. Y tengo tos."],
      ["A", "It's the flu. Take this medicine and rest.", "Es gripe. Tome esta medicina y descanse."],
      ["B", "How many times a day?", "¿Cuántas veces al día?"],
      ["A", "Three times a day, after meals.", "Tres veces al día, después de las comidas."],
      ["B", "Thank you, doctor.", "Gracias, doctor."]] }
  ];
})();
