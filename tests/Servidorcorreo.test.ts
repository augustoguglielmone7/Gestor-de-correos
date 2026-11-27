import { describe, test, expect } from "vitest";
import { ServidorCorreo } from "../menu.ts/Usuarios/Servidorcorreo";
import { Usuario } from "../menu.ts/Usuarios/Usuario";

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

});