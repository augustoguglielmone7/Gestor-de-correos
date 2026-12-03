
import type { IGestorCarpetas } from "../interfaces/Igestorcarpetas";
import { Correo } from "../correos/Correos";
import { contieneTexto, esFavorito, esNoLeido } from "./Predicado";
import type { Contacto } from "../correos/Contacto";

export class GestorCarpetas implements IGestorCarpetas {

    private recibidos: Correo[] = [];
    private enviados: Correo[] = [];
    private borradores: Correo[] = [];
    private eliminados: Correo[] = [];
    private origenes: Record<number, string> = {};

    public agregarRecibido(correo: Correo): void {
        this.verificarDuplicado(correo);
        this.recibidos.push(correo);
    }

    public agregarBorrador(correo: Correo): void {
        this.verificarDuplicado(correo);
        this.borradores.push(correo);
    }

    private moverA(correoId: number, destino: string): void { 
        const carpetas = [
            this.recibidos,
            this.enviados,
            this.borradores,
            this.eliminados
        ];

        const origen = carpetas.find(carpeta =>
            carpeta.some(correo => correo.getId() === correoId)
        );

        if (!origen) {
            throw new Error("El correo no existe.");
        }

        const correo = origen.find(c => c.getId() === correoId)!;

        const destinos: Record<string, Correo[]> = {
            recibidos: this.recibidos,
            enviados: this.enviados,
            borradores: this.borradores,
            eliminados: this.eliminados
        };

        const carpetaDestino = destinos[destino];

        if (!carpetaDestino) {
            throw new Error("La carpeta de destino no existe.");
        }

        if (origen === carpetaDestino) {
            throw new Error("El correo ya está en esa carpeta.");
        }

        origen.splice(origen.indexOf(correo), 1);
        carpetaDestino.push(correo);
    }

    public obtenerCarpeta(nombre: string): Correo[] {
        const carpetas: Record<string, Correo[]> = {
            recibidos: this.recibidos,
            enviados: this.enviados,
            borradores: this.borradores,
            eliminados: this.eliminados
        };

        const carpeta = carpetas[nombre];

        if (!carpeta) {
            throw new Error("La carpeta no existe.");
        }

        return [...carpeta];
    }

    public buscar(texto: string): Correo[] {
        return this.recibidos.filter(contieneTexto(texto));
    }
    public buscarPorAsunto(asunto: string): Correo[] {
    return this.recibidos.filter(correo =>
        correo.getAsunto().toLowerCase()
            .includes(asunto.trim().toLowerCase())
    );
    }

    public filtrar(
         nombre: string,
         predicado: (correo: Correo) => boolean
    ): Correo[] {
         return this.obtenerCarpeta(nombre).filter(predicado);
    }

    public obtenerNoLeidos(nombre: string): Correo[] {
        return this.obtenerCarpeta(nombre).filter(esNoLeido);
    }

    public obtenerFavoritos(): Correo[] {
        return [
            ...this.recibidos,
            ...this.enviados,
            ...this.borradores
        ].filter(esFavorito);
    }

    public eliminar(correoId: number): void {
        const origen = this.buscarCarpetaDe(correoId);

        if (origen === "eliminados") {
            throw new Error("El correo ya esta eliminado.");
        }

        this.moverA(correoId, "eliminados");
        this.origenes[correoId] = origen;
    }

    public restaurar(correoId: number): void {
        const origen = this.origenes[correoId];

        if (this.buscarCarpetaDe(correoId) !== "eliminados" || !origen) {
            throw new Error("El correo no esta en eliminados.");
        }

        this.moverA(correoId, origen);
        delete this.origenes[correoId];
    }

    private verificarDuplicado(correo: Correo): void {
        const todas = [
            ...this.recibidos,
            ...this.enviados,
            ...this.borradores,
            ...this.eliminados
        ];

        if (todas.some(c => c.getId() === correo.getId())) {
            throw new Error("El correo ya está registrado.");
        }
    }

    private buscarCarpetaDe(correoId: number): string {
        const carpetas: Record<string, Correo[]> = {
            recibidos: this.recibidos,
            enviados: this.enviados,
            borradores: this.borradores,
            eliminados: this.eliminados
        };

        const nombre = Object.keys(carpetas).find(carpeta =>
            carpetas[carpeta]?.some(correo => correo.getId() === correoId)
        );

        if (!nombre) {
            throw new Error("El correo no existe.");
        }

        return nombre;
    }
    public moverAEnviados(correoId: number): void {

       if (this.buscarCarpetaDe(correoId) !== "borradores") {
           throw new Error("El correo debe estar en borradores.");
       }

       const borrador = this.borradores.find(
          correo => correo.getId() === correoId
       )!;

       if (!borrador.getAsunto().trim()) {
           throw new Error("El asunto es obligatorio.");
       }

       if (borrador.getDestinatarios().length === 0) {
          throw new Error("Debe existir al menos un destinatario.");
       }

       this.moverA(correoId, "enviados");
    }
    public editarBorrador(
     correoId: number,
     asunto: string,
     cuerpo: string,
     destinatarios: Contacto[]
    ): void {

         const borrador = this.borradores.find(
         correo => correo.getId() === correoId
        );

         if (!borrador) {
         throw new Error("El borrador no existe.");
        }

        borrador.setAsunto(asunto);
        borrador.setCuerpo(cuerpo);
        borrador.setDestinatarios(destinatarios);
  }
}

