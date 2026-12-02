import type { IGestorCarpetas } from "./Igestorcarpetas";
export interface IUsuario {

    getNombreCompleto(): string;

    getEmail(): string;

    getBandejas(): IGestorCarpetas;

}