import { describe, test, expect } from "vitest";
import { ServidorCorreo } from "../menu.ts/Usuarios/Servidorcorreo";
import { Usuario } from "../menu.ts/Usuarios/Usuario";
import { Correo } from "../menu.ts/correos/Correos";
import { Contacto } from "../menu.ts/correos/Contacto";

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

});