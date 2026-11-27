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

});