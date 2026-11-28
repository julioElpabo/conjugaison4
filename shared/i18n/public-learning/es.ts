import type { LessonTranslations } from './types'

export default {
  'indicatif:present': {
    uses: ['Una acción que sucede ahora', 'Un hábito o una repetición', 'Una verdad general'],
    contexts: ['La persona describe su gesto en el mismo momento en que habla.', '« Chaque matin » indica un hábito.', 'Se trata de un hecho científico general.'],
    reasons: ['El indicativo presenta el gesto como real; el presente lo hace simultáneo al momento de hablar.', 'El presente es adecuado para una acción que se repite regularmente.', 'El presente de verdad general no depende de un momento concreto.'],
  },
  'indicatif:imparfait': {
    uses: ['El escenario y las circunstancias de un relato', 'Un hábito pasado', 'Una acción en curso que se interrumpe'],
    contexts: ['El narrador presenta el escenario antes de los acontecimientos.', '« Tous les mercredis » indica una repetición en el pasado.', 'La preparación ya estaba en curso cuando llegó la llamada.'],
    reasons: ['El imparfait describe un estado duradero en el trasfondo del relato.', 'El imparfait expresa un hábito pasado sin límites precisos.', 'El imparfait describe la acción en curso; el passé composé señala el acontecimiento que la interrumpe.'],
  },
  'indicatif:passe-compose': {
    uses: ['Un acontecimiento terminado', 'Una secuencia de acciones en primer plano', 'Un resultado todavía visible ahora'],
    contexts: ['El envío está terminado y el momento está indicado.', 'Las acciones hacen avanzar el relato una tras otra.', 'La pérdida pasada tiene una consecuencia presente.'],
    reasons: ['El indicativo afirma el hecho; el passé composé presenta la acción como terminada.', 'El passé composé es adecuado para los acontecimientos sucesivos en primer plano.', 'El passé composé relaciona naturalmente el acontecimiento terminado con su resultado actual.'],
  },
  'indicatif:plus-que-parfait': {
    uses: ['Una acción anterior a otra acción pasada', 'Una causa ya realizada', 'Un retroceso temporal en un relato'],
    contexts: ['La compra precede a la llegada del tren.', 'La recepción de la respuesta explica un estado sentido después.', 'El relato vuelve a un periodo anterior.'],
    reasons: ['El plus-que-parfait indica claramente la anterioridad entre dos hechos pasados.', 'Este tiempo presenta la causa como terminada antes de su consecuencia pasada.', 'El plus-que-parfait introduce un retroceso respecto al momento narrado.'],
  },
  'indicatif:passe-simple': {
    uses: ['Las acciones principales de un relato escrito', 'Un acontecimiento breve y delimitado', 'Una sucesión de acciones terminadas'],
    contexts: ['Un relato escrito enlaza dos acciones breves.', '« Soudain » anuncia una ruptura puntual.', 'Varias etapas sucesivas estructuran el relato.'],
    reasons: ['El passé simple hace avanzar la historia con acontecimientos terminados.', 'El passé simple distingue este acontecimiento del escenario descrito en imparfait.', 'Cada verbo en passé simple presenta una etapa completa.'],
  },
  'indicatif:passe-anterieur': {
    uses: ['Una acción inmediatamente anterior a otra en passé simple', 'Una acción terminada antes de continuar el relato', 'Oraciones introducidas por quand, dès que o après que'],
    contexts: ['El cierre de la puerta ha terminado por completo antes de la salida.', 'El comienzo espera a que su llegada esté completada.', 'La relectura precede necesariamente a la firma.'],
    reasons: ['El passé antérieur ordena dos acciones próximas en un relato en passé simple.', 'Este tiempo subraya que la primera acción termina antes de la segunda.', 'En este registro escrito, el passé antérieur indica la anterioridad inmediata.'],
  },
  'indicatif:futur-simple': {
    uses: ['Una previsión', 'Una promesa o un compromiso', 'Un acontecimiento futuro con referencia temporal'],
    contexts: ['« Demain » sitúa claramente la salida después del momento presente.', 'La persona asume un compromiso para más tarde.', 'Se trata de una previsión basada en información.'],
    reasons: ['El indicativo anuncia la salida como prevista; el futur simple la sitúa en el futuro.', 'El futur simple da a la promesa un valor directo y seguro.', 'El futuro es adecuado para un hecho esperado que todavía no ha ocurrido.'],
  },
  'indicatif:futur-anterieur': {
    uses: ['Una acción terminada antes de otra acción futura', 'Un balance en una fecha límite', 'Una suposición sobre un hecho pasado'],
    contexts: ['El final de la preparación precederá a la llegada.', 'Se toma una fecha límite como referencia para hacer un balance.', 'Quien habla formula una explicación probable de una situación presente.'],
    reasons: ['El futur antérieur indica la finalización antes del segundo punto de referencia futuro.', 'Este tiempo presenta la distancia como completamente recorrida en ese momento futuro.', 'El futur antérieur puede expresar una suposición sobre lo que ha ocurrido.'],
  },
  'indicatif:futur-proche': {
    uses: ['Una acción inminente', 'Una intención ya decidida', 'Una consecuencia visible'],
    contexts: ['La situación muestra que la caída es inminente.', 'El proyecto está decidido y preparado.', 'Las nubes son una señal observable ahora.'],
    reasons: ['El futur proche relaciona directamente la predicción con los indicios presentes.', 'Esta forma es adecuada para una intención concreta cercana al presente.', 'La elección del futur proche destaca la consecuencia esperada de los indicios presentes.'],
  },
  'subjonctif:present': {
    uses: ['Una necesidad', 'Un deseo o una voluntad', 'Una duda o un sentimiento'],
    contexts: ['« Il faut que » expresa una necesidad.', 'El éxito es deseado, pero no se presenta como un hecho.', 'Quien habla no considera seguro su conocimiento.'],
    reasons: ['La necesidad exige el subjuntivo; el presente se refiere a una llegada todavía no realizada.', 'El deseo requiere el subjonctif présent.', 'La duda lleva a presentar la acción en subjuntivo en lugar de indicativo.'],
  },
  'subjonctif:passe': {
    uses: ['Un juicio sobre una acción terminada', 'Un arrepentimiento o una emoción ligados al pasado', 'Una duda sobre un hecho anterior'],
    contexts: ['El éxito ya ha ocurrido y provoca una emoción presente.', 'La salida está terminada antes de expresar el arrepentimiento.', 'La posible recepción precede a la duda actual.'],
    reasons: ['El sentimiento requiere el subjuntivo y la anterioridad exige su forma pasada.', 'El subjonctif passé combina el punto de vista subjetivo con la acción terminada.', 'La duda exige el subjuntivo; el pasado sitúa la recepción antes de esa duda.'],
  },
  'subjonctif:imparfait': {
    uses: ['La concordancia literaria después de un verbo en pasado', 'Un deseo o una necesidad en un relato formal', 'Una acción no terminada vista desde el pasado'],
    contexts: ['El relato está en pasado y adopta un registro literario.', 'Una necesidad pasada afecta a una salida todavía futura en aquel momento.', 'Se relata un temor en una narración en pasado.'],
    reasons: ['La voluntad exige el subjuntivo; el imparfait respeta la concordancia formal con « voulait ».', 'El subjonctif imparfait sitúa esta acción dependiente desde el punto de vista pasado.', 'El temor requiere el subjuntivo y el registro literario elige el imparfait.'],
  },
  'subjonctif:plus-que-parfait': {
    uses: ['Una acción anterior dependiente de un sentimiento pasado', 'Una duda o un arrepentimiento en un relato formal', 'La concordancia literaria de los tiempos'],
    contexts: ['La salida precede al arrepentimiento; ambos están en el pasado.', 'La duda pasada se refiere a una comprensión todavía anterior.', 'La aceptación ya había ocurrido cuando sintió esa alegría.'],
    reasons: ['El subjuntivo expresa el arrepentimiento y el plus-que-parfait indica la anterioridad.', 'La forma compuesta ordena los dos momentos en un registro literario.', 'La emoción exige el subjuntivo; la anterioridad requiere el plus-que-parfait.'],
  },
  'conditionnel:present': {
    uses: ['La consecuencia de una condición', 'Una petición cortés', 'Una información no confirmada'],
    contexts: ['La llegada depende de una condición que no se cumple.', 'La persona formula una petición sin dar una orden directa.', 'Se cita la fuente, pero la información no está confirmada.'],
    reasons: ['El condicional presenta la consecuencia como meramente posible.', 'El condicional suaviza la petición y la hace más cortés.', 'El condicional marca la distancia de quien habla respecto a la noticia.'],
  },
  'conditionnel:passe-premiere-forme': {
    uses: ['La consecuencia irreal de una condición pasada', 'Un arrepentimiento o un reproche', 'Una información pasada no confirmada'],
    contexts: ['La invitación no se recibió y, por tanto, la visita no ocurrió.', 'Quien habla reprocha una acción no realizada.', 'La información circula, pero aún debe comprobarse.'],
    reasons: ['El conditionnel passé expresa una consecuencia no realizada en el pasado.', 'Esta forma da un juicio retrospectivo sobre una posibilidad pasada.', 'El conditionnel passé señala una reserva sobre un acontecimiento supuestamente ocurrido.'],
  },
  'conditionnel:passe-deuxieme-forme': {
    uses: ['Una consecuencia pasada irreal en estilo literario', 'Un arrepentimiento en un relato formal', 'Una variante estilística del conditionnel passé'],
    contexts: ['La petición no se hizo; la aceptación sigue siendo imaginaria.', 'La tormenta impidió una salida prevista.', 'El deseo no se cumplió en el pasado.'],
    reasons: ['La segunda forma expresa la irrealidad del pasado con un tono literario.', 'El contexto irreal requiere el conditionnel passé; esta forma indica un registro formal.', 'La forma literaria destaca aquí el pesar por una posibilidad perdida.'],
  },
  'imperatif:present': {
    uses: ['Una orden o una prohibición', 'Un consejo', 'Una invitación o una instrucción'],
    contexts: ['Quien habla pide directamente a una persona que actúe.', 'Un docente aconseja a varios alumnos o trata de usted a una persona.', 'La persona se incluye en la propuesta.'],
    reasons: ['El imperativo es adecuado para la instrucción y el presente busca una ejecución inmediata.', 'El imperativo puede aconsejar sin expresar una orden autoritaria.', 'La forma con « nous » convierte el imperativo en una invitación colectiva.'],
  },
  'imperatif:passe': {
    uses: ['Una tarea que debe terminar antes de un momento dado', 'Una instrucción centrada en un resultado', 'Una orden de finalización previa'],
    contexts: ['Al mediodía, el resultado ya deberá haberse obtenido.', 'El regreso debe estar completado cuando empiece la noche.', 'Quien habla se incluye en una tarea colectiva que hay que terminar.'],
    reasons: ['El imperativo da la instrucción; su forma pasada insiste en terminar antes del plazo.', 'El impératif passé sitúa la acción antes de ese punto de referencia futuro.', 'La forma compuesta fija el resultado esperado antes de la llegada.'],
  },
  'participe:present': {
    uses: ['Caracterizar un nombre mediante una acción', 'Expresar dos acciones simultáneas', 'Acortar una oración de relativo'],
    contexts: ['El grupo se define por la acción de conocer.', 'La percepción de la lluvia acompaña y motiva el regreso.', 'La acción caracteriza directamente al nombre « eau ».'],
    reasons: ['El participe présent sustituye aquí a « qui connaissent » y permanece invariable.', 'La forma no personal relaciona las dos acciones sin otra oración completa.', 'El participe présent conserva un valor verbal y no concuerda como un adjetivo.'],
  },
  'participe:passe': {
    uses: ['Formar un tiempo compuesto', 'Caracterizar el resultado de una acción', 'Construir la voz pasiva'],
    contexts: ['« Terminé » completa el auxiliar avoir.', '« Ouvertes » describe el estado de las ventanas.', 'La frase destaca la carretera que recibe la acción.'],
    reasons: ['El participe passé permite formar aquí el passé composé.', 'Usado como adjetivo, el participio concuerda con el nombre femenino plural.', 'Être y el participe passé forman la voz pasiva; « bloquée » concuerda con « route ».'],
  },
  'participe:gerondif-present': {
    uses: ['Dos acciones simultáneas', 'La manera o el medio', 'Una condición'],
    contexts: ['La misma persona escucha y trabaja al mismo tiempo.', 'La práctica es el medio para progresar.', 'La salida inmediata es la condición para llegar a tiempo.'],
    reasons: ['El gérondif indica simultaneidad con un sujeto común.', 'El gérondif responde aquí a la pregunta « ¿cómo? ».', 'El gérondif expresa una condición sin una oración introducida por « si ».'],
  },
  'participe:gerondif-passe': {
    uses: ['Una acción terminada antes de la acción principal', 'La causa derivada de un hecho anterior', 'Una acción anterior que permite obtener un resultado'],
    contexts: ['Primero termina y después puede unirse al grupo.', 'La salida precede al trayecto sin atascos.', 'La comprobación termina antes de su efecto tranquilizador.'],
    reasons: ['El gérondif passé indica anterioridad y explica la posibilidad posterior.', 'La forma pasada presenta esa elección anterior como causa del resultado.', 'El gérondif passé relaciona la acción previa con el resultado, con el mismo sujeto « il ».'],
  },
} satisfies LessonTranslations
