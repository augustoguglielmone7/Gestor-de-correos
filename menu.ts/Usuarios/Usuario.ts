import { Contacto } from "../correos/Contacto";
import { GestorCarpetas } from "../servicios/Gestordecarpetas";
import type { IUsuario } from "../interfaces/Iusuario";

export class Usuario implements IUsuario {

    private readonly identidad: Contacto;
    private readonly bandejas: GestorCarpetas;

    constructor(nombreCompleto: string, email: string) {
        this.identidad = new Contacto(nombreCompleto, email);
        this.bandejas = new GestorCarpetas();
    }

    public getNombreCompleto(): string {
        return this.identidad.getNombreCompleto();
    }

    public getEmail(): string {
        return this.identidad.getEmail();
    }

    public getBandejas(): GestorCarpetas {
        return this.bandejas;
    }
}