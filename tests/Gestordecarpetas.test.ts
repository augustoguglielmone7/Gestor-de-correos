import { describe, test, expect } from "vitest";
import { GestorCarpetas } from "../menu.ts/servicios/Gestordecarpetas";
import { Correo } from "../menu.ts/correos/Correos";
import { Contacto } from "../menu.ts/correos/Contacto";
import { Usuario } from "../menu.ts/Usuarios/Usuario";
import { ServidorCorreo } from "../menu.ts/Usuarios/Servidorcorreo";

import {
    combinarAND,
    esFavorito,
    esNoLeido
} from "../menu.ts/servicios/Predicado";


// RF-06: GESTIÓN DE BANDEJAS

describe("RF-06: gestión de carpetas", () => {

    test("permite agregar un correo a recibidos", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Lucía", "lucia@gmail.com");

        const correo = new Correo(
            "Hola",
            "Saludo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);

        expect(gestor.obtenerCarpeta("recibidos")).toHaveLength(1);
        expect(gestor.obtenerCarpeta("recibidos")).toContain(correo);
    });

    test("no permite agregar el mismo correo dos veces", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Felipe", "felipe@gmail.com");

        const correo = new Correo(
            "Hola",
            "Saludo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);

        expect(() => gestor.agregarRecibido(correo))
            .toThrow("El correo ya está registrado.");

        expect(gestor.obtenerCarpeta("recibidos")).toHaveLength(1);
    });

    test("permite mover un correo a eliminados", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Renata", "renata@gmail.com");

        const correo = new Correo(
            "Hola",
            "Saludo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);
        gestor.eliminar(1);

        expect(gestor.obtenerCarpeta("recibidos")).toHaveLength(0);
        expect(gestor.obtenerCarpeta("eliminados")).toEqual([correo]);
    });

    test("no permite eliminar un correo inexistente", () => {

        const gestor = new GestorCarpetas();

        expect(() => gestor.eliminar(99))
            .toThrow("El correo no existe.");
    });

    test("permite restaurar un correo eliminado", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Ignacio", "ignacio@gmail.com");

        const correo = new Correo(
            "Hola",
            "Saludo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);
        gestor.eliminar(1);
        gestor.restaurar(1);

        expect(gestor.obtenerCarpeta("recibidos")).toEqual([correo]);
        expect(gestor.obtenerCarpeta("eliminados")).toHaveLength(0);
    });

    test("no permite consultar una carpeta inexistente", () => {

        const gestor = new GestorCarpetas();

        expect(() => gestor.obtenerCarpeta("inexistente"))
            .toThrow("La carpeta no existe.");
    });

    test("permite mover un borrador a enviados", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Pilar", "pilar@gmail.com");

        const correo = new Correo(
            "Información importante",
            "Aviso",
            1,
            [contacto],
            contacto
        );

        gestor.agregarBorrador(correo);
        gestor.moverAEnviados(1);

        expect(gestor.obtenerCarpeta("borradores")).toHaveLength(0);
        expect(gestor.obtenerCarpeta("enviados")).toEqual([correo]);
    });

    test("no permite mover a enviados un correo recibido", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Francisco", "francisco@gmail.com");

        const correo = new Correo(
            "Mensaje recibido",
            "Aviso",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);

        expect(() => gestor.moverAEnviados(1))
            .toThrow("El correo debe estar en borradores.");

        expect(gestor.obtenerCarpeta("recibidos")).toEqual([correo]);
        expect(gestor.obtenerCarpeta("enviados")).toHaveLength(0);
    });

    test("no permite eliminar dos veces el mismo correo", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Malena", "malena@gmail.com");

        const correo = new Correo(
            "Mensaje",
            "Saludo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);
        gestor.eliminar(1);

        expect(() => gestor.eliminar(1))
            .toThrow("El correo ya esta eliminado.");

        expect(gestor.obtenerCarpeta("eliminados")).toHaveLength(1);
    });

    test("no permite restaurar un correo que no está eliminado", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Sebastián", "sebastian@gmail.com");

        const correo = new Correo(
            "Mensaje",
            "Saludo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);

        expect(() => gestor.restaurar(1))
            .toThrow("El correo no esta en eliminados.");

        expect(gestor.obtenerCarpeta("recibidos")).toEqual([correo]);
    });

    test("restaura un correo enviado a su bandeja original", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Milagros", "milagros@gmail.com");

        const correo = new Correo(
            "Entrega del proyecto",
            "Trabajo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarBorrador(correo);
        gestor.moverAEnviados(1);
        gestor.eliminar(1);
        gestor.restaurar(1);

        expect(gestor.obtenerCarpeta("enviados")).toEqual([correo]);
        expect(gestor.obtenerCarpeta("eliminados")).toHaveLength(0);
        expect(gestor.obtenerCarpeta("recibidos")).toHaveLength(0);
    });

    test("consultar una carpeta no permite modificar su arreglo interno", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Federico", "federico@gmail.com");

        const correo = new Correo(
            "Mensaje",
            "Saludo",
            1,
            [contacto],
            contacto
        );

        gestor.agregarRecibido(correo);

        const carpeta = gestor.obtenerCarpeta("recibidos");

        carpeta.pop();

        expect(carpeta).toHaveLength(0);
        expect(gestor.obtenerCarpeta("recibidos")).toHaveLength(1);
    });

    test("impide que un correo pertenezca a dos bandejas", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Agustín", "agustin@gmail.com");

        const correo = new Correo(
            "Información",
            "Aviso",
            1,
            [],
            contacto
        );

        gestor.agregarRecibido(correo);

        expect(() => gestor.agregarBorrador(correo))
            .toThrow("El correo ya está registrado.");

        expect(gestor.obtenerCarpeta("recibidos")).toHaveLength(1);
        expect(gestor.obtenerCarpeta("borradores")).toHaveLength(0);
    });

    test("restaura un borrador a su bandeja original", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Bruno", "bruno@gmail.com");

        const correo = new Correo(
            "",
            "",
            1,
            [],
            contacto
        );

        gestor.agregarBorrador(correo);
        gestor.eliminar(1);
        gestor.restaurar(1);

        expect(gestor.obtenerCarpeta("borradores")).toEqual([correo]);
        expect(gestor.obtenerCarpeta("eliminados")).toHaveLength(0);
    });

});


// RF-04: BÚSQUEDA DE CORREOS

describe("RF-04: búsqueda de correos", () => {

    test("permite buscar por todos los campos de un correo", () => {

        const gestor = new GestorCarpetas();

        const remitente = new Contacto(
            "Lorenzo Fernández",
            "lorenzo@ucp.edu.ar"
        );

        const destinatario = new Contacto(
            "Valentina López",
            "valentina@gmail.com"
        );

        const correo = new Correo(
            "La entrega será el jueves",
            "Examen final",
            1,
            [destinatario],
            remitente
        );

        gestor.agregarRecibido(correo);

        expect(gestor.buscar("EXAMEN")).toEqual([correo]);
        expect(gestor.buscar("entrega")).toEqual([correo]);
        expect(gestor.buscar("Fernández")).toEqual([correo]);
        expect(gestor.buscar("lorenzo@ucp")).toEqual([correo]);
        expect(gestor.buscar("Valentina")).toEqual([correo]);
        expect(gestor.buscar("valentina@gmail")).toEqual([correo]);

        expect(gestor.buscar("  EXAMEN  ")).toEqual([correo]);

        expect(gestor.buscarPorAsunto("  EXAMEN  "))
            .toEqual([correo]);

        expect(correo.getAsunto()).toBe("Examen final");
        expect(correo.getCuerpo()).toBe("La entrega será el jueves");
        expect(correo.getLeido()).toBe(false);
        expect(correo.getFavorito()).toBe(false);

        expect(gestor.obtenerCarpeta("recibidos")).toEqual([correo]);
    });

    test("devuelve un arreglo vacío cuando no hay coincidencias", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Thiago", "thiago@gmail.com");

        expect(gestor.buscar("Proyecto")).toEqual([]);

        const correo = new Correo(
            "Información",
            "Examen",
            1,
            [],
            contacto
        );

        gestor.agregarRecibido(correo);

        expect(gestor.buscar("Vacaciones")).toEqual([]);
        expect(gestor.buscarPorAsunto("Vacaciones")).toEqual([]);
    });

    test("no duplica resultados y busca únicamente en recibidos", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Mateo", "mateo@gmail.com");

        const recibido = new Correo(
            "Información del proyecto",
            "Proyecto final",
            1,
            [],
            contacto
        );

        const borrador = new Correo(
            "Información del proyecto",
            "Proyecto pendiente",
            2,
            [],
            contacto
        );

        gestor.agregarRecibido(recibido);
        gestor.agregarBorrador(borrador);

        const resultado = gestor.buscar("Proyecto");

        expect(resultado).toHaveLength(1);
        expect(resultado).toEqual([recibido]);

        expect(gestor.obtenerCarpeta("borradores"))
            .toEqual([borrador]);
    });

});


// RF-07: GESTIÓN DE BORRADORES

describe("RF-07: gestión de borradores", () => {

    test("permite guardar, editar, recuperar y enviar un borrador", () => {

        const servidor = new ServidorCorreo();

        const remitente = new Usuario(
            "Ramiro",
            "ramiro@gmail.com"
        );

        const destinatario = new Usuario(
            "Catalina",
            "catalina@gmail.com"
        );

        servidor.registrarUsuario(remitente);
        servidor.registrarUsuario(destinatario);

        const bandejas = remitente.getBandejas();

        const borrador = new Correo(
            "",
            "",
            1,
            [],
            new Contacto("Ramiro", "ramiro@gmail.com")
        );

        bandejas.agregarBorrador(borrador);

        expect(bandejas.obtenerCarpeta("borradores"))
            .toHaveLength(1);

        bandejas.editarBorrador(
            1,
            "Entrega del proyecto",
            "Adjunto información importante",
            [new Contacto("Catalina", "catalina@gmail.com")]
        );

        const recuperado = bandejas.obtenerCarpeta("borradores")[0];

        if (!recuperado) {
            throw new Error("No se encontró el borrador.");
        }

        expect(recuperado.getId()).toBe(1);
        expect(recuperado.getAsunto()).toBe("Entrega del proyecto");

        expect(recuperado.getCuerpo())
            .toBe("Adjunto información importante");

        expect(recuperado.getDestinatarios()).toHaveLength(1);

        servidor.enviarCorreo(recuperado);

        expect(bandejas.obtenerCarpeta("borradores"))
            .toHaveLength(0);

        expect(bandejas.obtenerCarpeta("enviados"))
            .toEqual([recuperado]);

        expect(destinatario.getBandejas().obtenerCarpeta("recibidos"))
            .toEqual([recuperado]);
    });

    test("no permite editar un correo que no está en borradores", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Sofía", "sofia@gmail.com");

        const correo = new Correo(
            "Mensaje original",
            "Aviso",
            1,
            [],
            contacto
        );

        gestor.agregarRecibido(correo);

        expect(() => gestor.editarBorrador(
            1,
            "Nuevo asunto",
            "Nuevo contenido",
            []
        )).toThrow("El borrador no existe.");

        expect(correo.getAsunto()).toBe("Aviso");
        expect(correo.getCuerpo()).toBe("Mensaje original");
    });

    test("un borrador inválido permanece guardado cuando falla el envío", () => {

        const servidor = new ServidorCorreo();

        const usuario = new Usuario(
            "Benjamín",
            "benjamin@gmail.com"
        );

        servidor.registrarUsuario(usuario);

        const borrador = new Correo(
            "",
            "",
            1,
            [],
            new Contacto("Benjamín", "benjamin@gmail.com")
        );

        usuario.getBandejas().agregarBorrador(borrador);

        expect(() => servidor.enviarCorreo(borrador))
            .toThrow("El asunto es obligatorio.");

        expect(usuario.getBandejas().obtenerCarpeta("borradores"))
            .toEqual([borrador]);

        expect(usuario.getBandejas().obtenerCarpeta("enviados"))
            .toHaveLength(0);
    });

    test("impide mover directamente a enviados un borrador inválido", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Victoria", "victoria@gmail.com");

        const borrador = new Correo(
            "",
            "",
            1,
            [],
            contacto
        );

        gestor.agregarBorrador(borrador);

        expect(() => gestor.moverAEnviados(1))
            .toThrow("El asunto es obligatorio.");

        gestor.editarBorrador(
            1,
            "Comunicado",
            "Información importante",
            []
        );

        expect(() => gestor.moverAEnviados(1))
            .toThrow("Debe existir al menos un destinatario.");

        expect(gestor.obtenerCarpeta("borradores"))
            .toEqual([borrador]);

        expect(gestor.obtenerCarpeta("enviados"))
            .toHaveLength(0);
    });

});


// RF-08: ESTADO DE LECTURA

describe("RF-08: correos leídos y no leídos", () => {

    test("actualiza los correos no leídos de una bandeja", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Delfina", "delfina@gmail.com");

        const correo1 = new Correo(
            "Mensaje 1",
            "Aviso 1",
            1,
            [],
            contacto
        );

        const correo2 = new Correo(
            "Mensaje 2",
            "Aviso 2",
            2,
            [],
            contacto
        );

        gestor.agregarRecibido(correo1);
        gestor.agregarRecibido(correo2);

        expect(gestor.obtenerNoLeidos("recibidos"))
            .toHaveLength(2);

        correo1.setLeido(true);

        expect(gestor.obtenerNoLeidos("recibidos"))
            .toEqual([correo2]);

        correo1.setLeido(false);

        expect(gestor.obtenerNoLeidos("recibidos"))
            .toHaveLength(2);
    });

});


// RF-09: GESTIÓN DE FAVORITOS

describe("RF-09: gestión de favoritos", () => {

    test("permite consultar y filtrar favoritos de diferentes bandejas", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Máximo", "maximo@gmail.com");

        const recibido = new Correo(
            "Mensaje recibido",
            "Examen",
            1,
            [],
            contacto
        );

        const enviado = new Correo(
            "Mensaje enviado",
            "Proyecto",
            2,
            [new Contacto("Florencia", "florencia@gmail.com")],
            contacto
        );

        const borrador = new Correo(
            "Mensaje pendiente",
            "Reunión",
            3,
            [],
            contacto
        );

        gestor.agregarRecibido(recibido);

        gestor.agregarBorrador(enviado);
        gestor.moverAEnviados(2);

        gestor.agregarBorrador(borrador);

        recibido.setFavorito(true);
        enviado.setFavorito(true);
        borrador.setFavorito(true);

        enviado.setLeido(true);

        const favoritos = gestor.obtenerFavoritos();

        expect(favoritos).toHaveLength(3);

        expect(favoritos).toEqual([
            recibido,
            enviado,
            borrador
        ]);

        const filtro = combinarAND(
            esFavorito,
            esNoLeido
        );

        const resultado = favoritos.filter(filtro);

        expect(resultado).toEqual([recibido, borrador]);

        expect(gestor.obtenerCarpeta("recibidos")).toEqual([recibido]);
        expect(gestor.obtenerCarpeta("enviados")).toEqual([enviado]);
        expect(gestor.obtenerCarpeta("borradores")).toEqual([borrador]);

        borrador.setFavorito(false);

        expect(gestor.obtenerFavoritos())
            .toEqual([recibido, enviado]);
    });

    test("conserva el estado favorito al eliminar y restaurar un correo", () => {

        const gestor = new GestorCarpetas();
        const contacto = new Contacto("Manuel", "manuel@gmail.com");

        const correo = new Correo(
            "Información importante",
            "Examen",
            1,
            [],
            contacto
        );

        gestor.agregarRecibido(correo);

        correo.setFavorito(true);

        expect(gestor.obtenerFavoritos()).toEqual([correo]);

        gestor.eliminar(1);

        expect(gestor.obtenerFavoritos()).toEqual([]);
        expect(gestor.obtenerCarpeta("eliminados")).toEqual([correo]);
        expect(correo.getFavorito()).toBe(true);

        gestor.restaurar(1);

        expect(gestor.obtenerFavoritos()).toEqual([correo]);
        expect(gestor.obtenerCarpeta("recibidos")).toEqual([correo]);
        expect(gestor.obtenerCarpeta("eliminados")).toHaveLength(0);
        expect(correo.getFavorito()).toBe(true);
    });

});