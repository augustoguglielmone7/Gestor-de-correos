import type { Correo } from "../correos/Correos";
import type { IUsuario } from "../interfaces/Iusuario";

// Funciones de programación funcional

export const obtenerAsuntos = (correos: Correo[]): string[] => {
    return correos.map(correo => correo.getAsunto());
};

export const filtrarCorreos = (
    correos: Correo[],
    condicion: (correo: Correo) => boolean
): Correo[] => {
    return correos.filter(condicion);
};

export const contarNoLeidos = (correos: Correo[]): number => {
    return correos.reduce(
        (total, correo) => correo.getLeido() ? total : total + 1,
        0
    );
};

export const contarPorRemitente = (
    correos: Correo[]
): Record<string, number> => {

    return correos.reduce((conteo, correo) => {
        const email = correo.getRemitente().getEmail();
        conteo[email] = (conteo[email] ?? 0) + 1;
        return conteo;
    }, {} as Record<string, number>);
};

export const contarLeidos = (correos: Correo[]): number => {
    return correos.filter(correo => correo.getLeido()).length;
};

export const contarFavoritos = (correos: Correo[]): number => {
    return correos.filter(correo => correo.getFavorito()).length;
};

export const porcentajeLeidos = (correos: Correo[]): number => {

    if (correos.length === 0) {
        return 0;
    }

    return (contarLeidos(correos) / correos.length) * 100;
};


// Clase de estadísticas individuales por usuario

export class Estadisticas {

    private readonly usuario: IUsuario;

    constructor(usuario: IUsuario) {
        this.usuario = usuario;
    }

    public totalRecibidos(): number {
        return this.usuario.getBandejas()
            .obtenerCarpeta("recibidos").length;
    }

    public totalEnviados(): number {
        return this.usuario.getBandejas()
            .obtenerCarpeta("enviados").length;
    }

    public totalBorradores(): number {
        return this.usuario.getBandejas()
            .obtenerCarpeta("borradores").length;
    }

    public totalEliminados(): number {
        return this.usuario.getBandejas()
            .obtenerCarpeta("eliminados").length;
    }

    public totalFavoritos(): number {
        return contarFavoritos(
            this.usuario.getBandejas().obtenerFavoritos()
        );
    }

    public totalNoLeidos(): number {
        return contarNoLeidos(
            this.usuario.getBandejas().obtenerCarpeta("recibidos")
        );
    }

    public totalLeidos(): number {
        return contarLeidos(
            this.usuario.getBandejas().obtenerCarpeta("recibidos")
        );
    }

    public totalCorreos(): number {
        return this.totalRecibidos()
            + this.totalEnviados()
            + this.totalBorradores()
            + this.totalEliminados();
    }

    public porcentajeLeidos(): number {
        return porcentajeLeidos(
            this.usuario.getBandejas().obtenerCarpeta("recibidos")
        );
    }

    public correosPorRemitente(): Record<string, number> {
        return contarPorRemitente(
            this.usuario.getBandejas().obtenerCarpeta("recibidos")
        );
    }
}