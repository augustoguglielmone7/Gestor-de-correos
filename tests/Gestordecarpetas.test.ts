import { describe, test, expect } from "vitest";
import { GestorCarpetas } from "../menu.ts/servicios/Gestordecarpetas";
import { Correo } from "../menu.ts/correos/Correos";
import { Contacto } from "../menu.ts/correos/Contacto";

describe("RF-06 gestión de carpetas", () => {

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


   