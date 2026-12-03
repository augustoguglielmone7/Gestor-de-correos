import { describe, test, expect } from "vitest";
import { ServidorCorreo } from "../menu.ts/Usuarios/Servidorcorreo";
import { Usuario } from "../menu.ts/Usuarios/Usuario";
import { Correo } from "../menu.ts/correos/Correos";
import { Contacto } from "../menu.ts/correos/Contacto";
import {
    combinarAND,
    combinarOR,
    combinarNOT,
    esFavorito,
    esNoLeido
} from "../menu.ts/servicios/Predicado";

describe("Servidor de correos", () => {

    test("permite registrar un usuario", () => {

        const servidor = new ServidorCorreo();
        const usuario = new Usuario("Facundo Silva", "facundo@gmail.com");

        servidor.registrarUsuario(usuario);

        expect(servidor.obtenerUsuarios()).toHaveLength(1);
        expect(servidor.obtenerUsuarios()).toContain(usuario);

    });

    test("permite buscar un usuario por email", () => {

        const servidor = new ServidorCorreo();
        const usuario = new Usuario("Luciana Molina", "luciana@gmail.com");

        servidor.registrarUsuario(usuario);

        expect(servidor.buscarUsuario("luciana@gmail.com")).toBe(usuario);

    });

    test("impide registrar usuarios con emails duplicados", () => {

        const servidor = new ServidorCorreo();

        const primero = new Usuario("Tomás Ruiz", "tomas@gmail.com");
        const segundo = new Usuario("Tomás García", "tomas@gmail.com");

        servidor.registrarUsuario(primero);

        expect(() => servidor.registrarUsuario(segundo))
            .toThrow("El usuario ya está registrado");

        expect(servidor.obtenerUsuarios()).toHaveLength(1);

    });

    test("devuelve undefined cuando el usuario no existe", () => {

        const servidor = new ServidorCorreo();

        expect(servidor.buscarUsuario("inexistente@gmail.com"))
            .toBeUndefined();

    });

    test("permite registrar varios usuarios", () => {

        const servidor = new ServidorCorreo();

        servidor.registrarUsuario(
            new Usuario("Martina Díaz", "martina@gmail.com")
        );

        servidor.registrarUsuario(
            new Usuario("Joaquín López", "joaquin@gmail.com")
        );

        servidor.registrarUsuario(
            new Usuario("Camila Ruiz", "camila@gmail.com")
        );

        expect(servidor.obtenerUsuarios()).toHaveLength(3);

    });
    test("envía un correo automáticamente a tres destinatarios", () => {

     const servidor = new ServidorCorreo();

     const remitente = new Usuario("Bautista", "bautista@gmail.com");
     const delfina = new Usuario("Delfina", "delfina@gmail.com");
     const ramiro = new Usuario("Ramiro", "ramiro@gmail.com");
     const victoria = new Usuario("Victoria", "victoria@gmail.com");

     servidor.registrarUsuario(remitente);
     servidor.registrarUsuario(delfina);
     servidor.registrarUsuario(ramiro);
     servidor.registrarUsuario(victoria);

     const correo = new Correo(
        "Mañana tenemos una reunión",
        "Reunión de equipo",
        1,
        [
            new Contacto("Delfina", "delfina@gmail.com"),
            new Contacto("Ramiro", "ramiro@gmail.com"),
            new Contacto("Victoria", "victoria@gmail.com")
        ],
        new Contacto("Bautista", "bautista@gmail.com")
     );

     servidor.enviarCorreo(correo);

     expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toEqual([correo]);

     expect(delfina.getBandejas().obtenerCarpeta("recibidos"))
        .toEqual([correo]);

     expect(ramiro.getBandejas().obtenerCarpeta("recibidos"))
        .toEqual([correo]);

     expect(victoria.getBandejas().obtenerCarpeta("recibidos"))
        .toEqual([correo]);

     expect(remitente.getBandejas().obtenerCarpeta("borradores"))
        .toHaveLength(0);

    });
    test("eliminar un correo no afecta a los demás destinatarios", () => {

     const servidor = new ServidorCorreo();

     const remitente = new Usuario("Franco", "franco@gmail.com");
     const lucas = new Usuario("Lucas", "lucas@gmail.com");
     const sofia = new Usuario("Sofía", "sofia@gmail.com");
     const clara = new Usuario("Clara", "clara@gmail.com");

     servidor.registrarUsuario(remitente);
     servidor.registrarUsuario(lucas);
     servidor.registrarUsuario(sofia);
     servidor.registrarUsuario(clara);

     const correo = new Correo(
        "Recuerden entregar el proyecto",
        "Entrega final",
        2,
        [
            new Contacto("Lucas", "lucas@gmail.com"),
            new Contacto("Sofía", "sofia@gmail.com"),
            new Contacto("Clara", "clara@gmail.com")
        ],
        new Contacto("Franco", "franco@gmail.com")
     );

     servidor.enviarCorreo(correo);

     // Lucas elimina su correo.
     lucas.getBandejas().eliminar(2);

     // Verificamos las bandejas de Lucas.
     expect(lucas.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

     expect(lucas.getBandejas().obtenerCarpeta("eliminados"))
        .toEqual([correo]);

     // Los demás destinatarios conservan el correo.
     expect(sofia.getBandejas().obtenerCarpeta("recibidos"))
        .toEqual([correo]);

     expect(clara.getBandejas().obtenerCarpeta("recibidos"))
        .toEqual([correo]);

     // El remitente conserva su correo enviado.
     expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toEqual([correo]);

     expect(sofia.getBandejas().obtenerCarpeta("eliminados"))
        .toHaveLength(0);

     expect(clara.getBandejas().obtenerCarpeta("eliminados"))
        .toHaveLength(0);

    });
    test("los estados de leído y favorito son independientes por usuario", () => {

     const servidor = new ServidorCorreo();

     const remitente = new Usuario("Gonzalo", "gonzalo@gmail.com");
     const agustina = new Usuario("Agustina", "agustina@gmail.com");
     const manuel = new Usuario("Manuel", "manuel@gmail.com");

     servidor.registrarUsuario(remitente);
     servidor.registrarUsuario(agustina);
     servidor.registrarUsuario(manuel);

     const correo = new Correo(
        "Información sobre el examen",
        "Examen final",
        3,
        [
            new Contacto("Agustina", "agustina@gmail.com"),
            new Contacto("Manuel", "manuel@gmail.com")
        ],
        new Contacto("Gonzalo", "gonzalo@gmail.com")
     );

     servidor.enviarCorreo(correo);

     const correoAgustina = agustina.getBandejas()
        .obtenerCarpeta("recibidos")[0];

     const correoManuel = manuel.getBandejas()
        .obtenerCarpeta("recibidos")[0];

     if (!correoAgustina || !correoManuel) {
        throw new Error("No se recibieron los correos.");
     }

     correoAgustina.setLeido(true);
     correoAgustina.setFavorito(true);

     expect(correoAgustina.getLeido()).toBe(true);
     expect(correoAgustina.getFavorito()).toBe(true);

     expect(correoManuel.getLeido()).toBe(false);
     expect(correoManuel.getFavorito()).toBe(false);

     expect(correo.getLeido()).toBe(false);
     expect(correo.getFavorito()).toBe(false);

     expect(correoAgustina).not.toBe(correoManuel);

     expect(agustina.getBandejas().obtenerFavoritos())
        .toContain(correoAgustina);

     expect(manuel.getBandejas().obtenerFavoritos())
        .toHaveLength(0);

    });
    test("permite enviar 100 correos, buscar por asunto y aplicar filtros compuestos", () => {

     const servidor = new ServidorCorreo();

     const remitente = new Usuario("Máximo", "maximo@gmail.com");
     const destinatario = new Usuario("Florencia", "florencia@gmail.com");

     servidor.registrarUsuario(remitente);
     servidor.registrarUsuario(destinatario);

     // Enviamos 100 correos.
     for (let i = 1; i <= 100; i++) {

        const correo = new Correo(
            `Contenido del mensaje ${i}`,
            `Asunto ${i}`,
            i,
            [new Contacto("Florencia", "florencia@gmail.com")],
            new Contacto("Máximo", "maximo@gmail.com")
        );

        servidor.enviarCorreo(correo);
     }

     const bandejas = destinatario.getBandejas();
     const recibidos = bandejas.obtenerCarpeta("recibidos");

     // Verificamos el envío y la recepción.
     expect(recibidos).toHaveLength(100);

     expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(100);

     // Búsqueda por asunto.
     const resultado = bandejas.buscarPorAsunto("Asunto 57");

     expect(resultado).toHaveLength(1);
     expect(resultado[0]?.getId()).toBe(57);
     expect(resultado[0]?.getAsunto()).toBe("Asunto 57");

     // Asignamos diferentes estados a los correos.
     for (const correo of recibidos) {

        if (correo.getId() % 2 === 0) {
            correo.setFavorito(true);
        }

        if (correo.getId() % 5 === 0) {
            correo.setLeido(true);
        }
     }

     // Creamos los filtros compuestos.
     const filtroAND = combinarAND(esFavorito, esNoLeido);
     const filtroOR = combinarOR(esFavorito, esNoLeido);
     const filtroNOT = combinarNOT(esFavorito);

     // Aplicamos los filtros.
     const resultadoAND = bandejas.filtrar("recibidos", filtroAND);
     const resultadoOR = bandejas.filtrar("recibidos", filtroOR);
     const resultadoNOT = bandejas.filtrar("recibidos", filtroNOT);

     // Verificamos las cantidades.
     expect(resultadoAND).toHaveLength(40);
     expect(resultadoOR).toHaveLength(90);
     expect(resultadoNOT).toHaveLength(50);

     // Verificamos que todos cumplan las condiciones.
     expect(resultadoAND.every(c =>
        c.getFavorito() && !c.getLeido()
     )).toBe(true);

     expect(resultadoOR.every(c =>
        c.getFavorito() || !c.getLeido()
     )).toBe(true);

     expect(resultadoNOT.every(c =>
        !c.getFavorito()
     )).toBe(true);

    });
    test("permite enviar un correo a 100 destinatarios diferentes", () => {

     const servidor = new ServidorCorreo();

     const remitente = new Usuario("Benjamín", "benjamin@gmail.com");

     servidor.registrarUsuario(remitente);

     const destinatarios: Contacto[] = [];
     const usuarios: Usuario[] = [];

     // Creamos y registramos 100 destinatarios.
     for (let i = 1; i <= 100; i++) {

        const usuario = new Usuario(
            `Persona ${i}`,
            `persona${i}@gmail.com`
        );

        servidor.registrarUsuario(usuario);

        usuarios.push(usuario);

        destinatarios.push(
            new Contacto(
                usuario.getNombreCompleto(),
                usuario.getEmail()
            )
        );
     }

     // Creamos un único correo para los 100 destinatarios.
     const correo = new Correo(
        "Información importante para todos",
        "Comunicado general",
        1,
        destinatarios,
        new Contacto("Benjamín", "benjamin@gmail.com")
     );

     servidor.enviarCorreo(correo);

     // Verificamos que el remitente tenga un solo correo enviado.
     expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(1);

     // Verificamos que existan 101 usuarios registrados.
     expect(servidor.obtenerUsuarios()).toHaveLength(101);

     // Verificamos que todos hayan recibido el correo.
     for (const usuario of usuarios) {

        const recibidos = usuario.getBandejas()
            .obtenerCarpeta("recibidos");

        expect(recibidos).toHaveLength(1);
        expect(recibidos[0]?.getId()).toBe(correo.getId());
        expect(recibidos[0]?.getAsunto()).toBe("Comunicado general");
        expect(recibidos[0]).not.toBe(correo);
     }

     // Buscamos un destinatario específico.
     const elegido = servidor.buscarUsuario("persona57@gmail.com");

     if (!elegido) {
        throw new Error("El destinatario no existe.");
     }

     expect(elegido.getBandejas().buscarPorAsunto("Comunicado general"))
        .toHaveLength(1);

     // El destinatario elimina su correo.
     elegido.getBandejas().eliminar(correo.getId());

     expect(elegido.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

     expect(elegido.getBandejas().obtenerCarpeta("eliminados"))
        .toHaveLength(1);

     // Verificamos que los otros 99 destinatarios conserven el correo.
     for (const usuario of usuarios) {

        if (usuario !== elegido) {

            expect(usuario.getBandejas().obtenerCarpeta("recibidos"))
                .toHaveLength(1);

            expect(usuario.getBandejas().obtenerCarpeta("eliminados"))
                .toHaveLength(0);
        }
     }

     // El remitente también conserva su correo.
     expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toEqual([correo]);

   });
   test("no permite enviar si el remitente no está registrado", () => {

    const servidor = new ServidorCorreo();

    const destinatario = new Usuario("Abril", "abril@gmail.com");

    servidor.registrarUsuario(destinatario);

    const correo = new Correo(
        "Información importante",
        "Aviso",
        1,
        [new Contacto("Abril", "abril@gmail.com")],
        new Contacto("Matías", "matias@gmail.com")
    );

    expect(() => servidor.enviarCorreo(correo))
        .toThrow("El remitente no está registrado.");

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

});

test("no permite enviar un correo con asunto vacío", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Simón", "simon@gmail.com");
    const destinatario = new Usuario("Emilia", "emilia@gmail.com");

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(destinatario);

    const correo = new Correo(
        "Contenido del mensaje",
        "   ",
        1,
        [new Contacto("Emilia", "emilia@gmail.com")],
        new Contacto("Simón", "simon@gmail.com")
    );

    expect(() => servidor.enviarCorreo(correo))
        .toThrow("El asunto es obligatorio.");

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(0);

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

});

test("no permite enviar un correo sin destinatarios", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Thiago", "thiago@gmail.com");

    servidor.registrarUsuario(remitente);

    const correo = new Correo(
        "Contenido",
        "Comunicado",
        1,
        [],
        new Contacto("Thiago", "thiago@gmail.com")
    );

    expect(() => servidor.enviarCorreo(correo))
        .toThrow("Debe existir al menos un destinatario.");

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(0);

});

test("no realiza envíos parciales si un destinatario no existe", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Bruno", "bruno@gmail.com");
    const destinatario = new Usuario("Josefina", "josefina@gmail.com");

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(destinatario);

    const correo = new Correo(
        "Información del proyecto",
        "Proyecto",
        1,
        [
            new Contacto("Josefina", "josefina@gmail.com"),
            new Contacto("Julian", "julian@gmail.com")
        ],
        new Contacto("Bruno", "bruno@gmail.com")
    );

    expect(() => servidor.enviarCorreo(correo))
        .toThrow("El destinatario no está registrado.");

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(0);

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

});

test("no permite que un usuario se envíe un correo a sí mismo", () => {

    const servidor = new ServidorCorreo();

    const usuario = new Usuario("Francesca", "francesca@gmail.com");

    servidor.registrarUsuario(usuario);

    const correo = new Correo(
        "Recordatorio personal",
        "Recordatorio",
        1,
        [new Contacto("Francesca", "francesca@gmail.com")],
        new Contacto("Francesca", "francesca@gmail.com")
    );

    expect(() => servidor.enviarCorreo(correo))
        .toThrow("No se permite el envío a uno mismo.");

    expect(usuario.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(0);

    expect(usuario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

});

test("no distribuye dos veces el correo a un destinatario repetido", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Lisandro", "lisandro@gmail.com");
    const destinatario = new Usuario("Isabella", "isabella@gmail.com");

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(destinatario);

    const correo = new Correo(
        "Información general",
        "Comunicado",
        1,
        [
            new Contacto("Isabella", "isabella@gmail.com"),
            new Contacto("Isabella", "isabella@gmail.com")
        ],
        new Contacto("Lisandro", "lisandro@gmail.com")
    );

    servidor.enviarCorreo(correo);

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(1);

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(1);

});

test("permite enviar un correo previamente guardado como borrador", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Lázaro", "lazaro@gmail.com");
    const destinatario = new Usuario("Martina", "martina@gmail.com");

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(destinatario);

    const correo = new Correo(
        "Entrega del informe",
        "Informe técnico",
        1,
        [new Contacto("Martina", "martina@gmail.com")],
        new Contacto("Lázaro", "lazaro@gmail.com")
    );

    remitente.getBandejas().agregarBorrador(correo);

    expect(remitente.getBandejas().obtenerCarpeta("borradores"))
        .toHaveLength(1);

    servidor.enviarCorreo(correo);

    expect(remitente.getBandejas().obtenerCarpeta("borradores"))
        .toHaveLength(0);

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toEqual([correo]);

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toEqual([correo]);

   });
   test("no permite enviar dos veces el mismo correo", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario(
        "Lautaro",
        "lautaro@gmail.com"
    );

    const destinatario = new Usuario(
        "Julieta",
        "julieta@gmail.com"
    );

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(destinatario);

    const correo = new Correo(
        "Información importante",
        "Comunicado",
        1,
        [new Contacto("Julieta", "julieta@gmail.com")],
        new Contacto("Lautaro", "lautaro@gmail.com")
    );

    servidor.enviarCorreo(correo);

    expect(() => servidor.enviarCorreo(correo))
        .toThrow("El correo ya está registrado.");

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(1);

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(1);

    expect(remitente.getBandejas().obtenerCarpeta("borradores"))
        .toHaveLength(0);

   });


   test("evita envíos parciales cuando un destinatario tiene un ID duplicado", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Pedro", "pedro@gmail.com");
    const primero = new Usuario("Luciana", "luciana@gmail.com");
    const segundo = new Usuario("Javier", "javier@gmail.com");
    const tercero = new Usuario("Emilia", "emilia@gmail.com");

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(primero);
    servidor.registrarUsuario(segundo);
    servidor.registrarUsuario(tercero);

    const correoExistente = new Correo(
        "Mensaje anterior",
        "Aviso anterior",
        1,
        [new Contacto("Emilia", "emilia@gmail.com")],
        new Contacto("Rodrigo", "rodrigo@gmail.com")
    );

    tercero.getBandejas().agregarRecibido(correoExistente);

    const correo = new Correo(
        "Información para todos",
        "Reunión",
        1,
        [
            new Contacto("Luciana", "luciana@gmail.com"),
            new Contacto("Javier", "javier@gmail.com"),
            new Contacto("Emilia", "emilia@gmail.com")
        ],
        new Contacto("Pedro", "pedro@gmail.com")
    );

    expect(() => servidor.enviarCorreo(correo))
        .toThrow("Un destinatario ya tiene un correo con ese ID.");

    expect(primero.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

    expect(segundo.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

    expect(tercero.getBandejas().obtenerCarpeta("recibidos"))
        .toEqual([correoExistente]);

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(0);

    expect(remitente.getBandejas().obtenerCarpeta("borradores"))
        .toHaveLength(0);

   });


   test("no permite enviar un correo diferente al borrador original", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Marcos", "marcos@gmail.com");
    const destinatario = new Usuario("Paula", "paula@gmail.com");

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(destinatario);

    const contactoRemitente = new Contacto(
        "Marcos",
        "marcos@gmail.com"
    );

    const contactoDestinatario = new Contacto(
        "Paula",
        "paula@gmail.com"
    );

    const borrador = new Correo(
        "Contenido original",
        "Asunto original",
        1,
        [contactoDestinatario],
        contactoRemitente
    );

    remitente.getBandejas().agregarBorrador(borrador);

    const correoDiferente = new Correo(
        "Otro contenido",
        "Otro asunto",
        1,
        [contactoDestinatario],
        contactoRemitente
    );

    expect(() => servidor.enviarCorreo(correoDiferente))
        .toThrow("El correo no coincide con el borrador original.");

    expect(remitente.getBandejas().obtenerCarpeta("borradores"))
        .toEqual([borrador]);

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(0);

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

   });


   test("conserva el borrador si falla la validación de un destinatario", () => {

    const servidor = new ServidorCorreo();

    const remitente = new Usuario("Santino", "santino@gmail.com");
    const destinatario = new Usuario("Josefina", "josefina@gmail.com");

    servidor.registrarUsuario(remitente);
    servidor.registrarUsuario(destinatario);

    const borrador = new Correo(
        "Contenido pendiente",
        "Proyecto",
        1,
        [new Contacto("Josefina", "josefina@gmail.com")],
        new Contacto("Santino", "santino@gmail.com")
    );

    const correoExistente = new Correo(
        "Mensaje anterior",
        "Aviso",
        1,
        [new Contacto("Josefina", "josefina@gmail.com")],
        new Contacto("Pablo", "pablo@gmail.com")
    );

    remitente.getBandejas().agregarBorrador(borrador);

    destinatario.getBandejas().agregarRecibido(correoExistente);
    destinatario.getBandejas().eliminar(1);

    expect(() => servidor.enviarCorreo(borrador))
        .toThrow("Un destinatario ya tiene un correo con ese ID.");

    expect(remitente.getBandejas().obtenerCarpeta("borradores"))
        .toEqual([borrador]);

    expect(remitente.getBandejas().obtenerCarpeta("enviados"))
        .toHaveLength(0);

    expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
        .toHaveLength(0);

    expect(destinatario.getBandejas().obtenerCarpeta("eliminados"))
        .toEqual([correoExistente]);

   });

});