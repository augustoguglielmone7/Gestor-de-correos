import { GestorCarpetas } from "../servicios/Gestordecarpetas";

export interface IUsuario {

    getNombreCompleto(): string;

    getEmail(): string;

    getBandejas(): GestorCarpetas;

}