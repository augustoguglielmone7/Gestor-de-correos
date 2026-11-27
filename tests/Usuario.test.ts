import { describe, test, expect } from "vitest";
import { Usuario } from "../menu.ts/Usuarios/Usuario";
import { GestorCarpetas } from "../menu.ts/servicios/Gestordecarpetas";

describe("Gestión de usuarios", () => {

    test("permite crear un usuario con nombre y email", () => {

        const usuario = new Usuario(
            "Mateo Fernández",
            "mateo@gmail.com"
        );

        expect(usuario.getNombreCompleto()).toBe("Mateo Fernández");
        expect(usuario.getEmail()).toBe("mateo@gmail.com");

    });

    test("cada usuario posee un gestor de carpetas", () => {

        const usuario = new Usuario(
            "Santiago Romero",
            "santiago@gmail.com"
        );

        expect(usuario.getBandejas()).toBeInstanceOf(GestorCarpetas);

    });

    test("dos usuarios poseen bandejas independientes", () => {

        const valentina = new Usuario(
            "Valentina Torres",
            "valentina@gmail.com"
        );

        const nicolas = new Usuario(
            "Nicolás Martínez",
            "nicolas@gmail.com"
        );

        expect(valentina.getBandejas()).not.toBe(nicolas.getBandejas());

    });

});